#!/usr/bin/env python3
"""Refill the numbers in ../references/pairs.csv and models.csv from saved source pages.

The rows themselves (which models and efforts are compared) are edited by hand in the
two CSV files. This script only rewrites the measured columns. A row it cannot match is
blanked and reported, so an old number never passes for a new one.

Usage:
  python3 -I scripts/refresh.py --urls      print "file<TAB>address" for every page needed
  python3 -I scripts/refresh.py <folder>    rewrite both CSV files from those saved pages
"""
import csv
import html
import json
import re
import sys
from pathlib import Path

REFS = Path(__file__).resolve().parents[1] / "references"
AGENT = {"claude": "Claude Code", "openai": "Codex", "gemini": "Antigravity CLI"}
SHARED = {
    "coding-agents.html": "https://artificialanalysis.ai/agents/coding-agents",
    "frontiercode.html": "https://cognition.com/frontiercode",
    "cursorbench.html": "https://cursor.com/cursorbench",
    "automationbench.html": "https://zapier.com/benchmarks",
    "eci_scores.csv": "https://epoch.ai/data/eci_scores.csv",
    "rli.html": "https://labs.scale.com/leaderboard/rli",
}
# The coding quarter of the Intelligence Index: evaluation -> (score field, weight in the index).
CODING = {"frontiercode-2-0": ("frontiercode20", 0.15), "terminalbench-4-1": ("terminalBench41", 0.10)}
SCALE = "labs.scale.com"
DECODER = json.JSONDecoder()


def model_page(api_id):
    """Artificial Analysis has one page per model, holding every effort it tested."""
    slug = api_id.replace(".", "-")
    return f"model-{slug}.html", f"https://artificialanalysis.ai/models/{slug}"


def text(path):
    return path.read_text(encoding="utf-8", errors="replace")


def payload(path):
    """These sites carry their data as JSON inside script chunks."""
    chunks = re.findall(r'self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)', text(path))
    return "".join(json.loads(chunk) for chunk in chunks)


def objects(source, opening):
    for match in re.finditer(opening, source):
        try:
            found, _ = DECODER.raw_decode(source, match.start())
        except ValueError:
            continue
        if isinstance(found, dict):
            yield found


def model_rows(path):
    """Display name -> record. Records with a measured cost win over bare catalogue entries."""
    measured, listed = {}, {}
    for item in objects(payload(path), r'\{"id":"[0-9a-f-]{36}"'):
        if not item.get("name") or "price1mInputTokens" not in item:
            continue
        listed.setdefault(item["name"], item)
        cost = item.get("intelligenceIndexCostPerTask")
        if isinstance(cost, dict) and (cost.get("cost") or {}).get("total") is not None:
            measured.setdefault(item["name"], item)
    return measured, listed


def agent_rows(path):
    """(agent, display name) -> record, for the coding-agent rows."""
    out = {}
    for item in objects(payload(path), r'\{"id":"[0-9a-f]{32}","isDefault":'):
        if "agentName" in item and isinstance(item.get("model"), dict):
            out.setdefault((item["agentName"], item["model"].get("name")), item)
    return out


def pick(named, name, effort):
    """The row for this model at this effort. Speed tiers and other hosts add a suffix and do not match."""
    labelled = re.compile(rf"^{re.escape(name)} \({re.escape(effort)}(, [^)]*)?\)$", re.IGNORECASE)
    hits = [row for key, row in named.items() if key and labelled.match(key)]
    if not hits:
        # A model the source tests at a single unlabelled setting.
        bare = re.compile(rf"^{re.escape(name)}( \(AI Studio\)| AI Studio)?$")
        hits = [row for key, row in named.items() if key and bare.match(key)]
    return hits[0] if len(hits) == 1 else None


def coding_quarter(record):
    """Score and USD per task of the two coding tests, by their weights in the index."""
    costs = {e.get("slug"): e.get("weightedCostPerTask")
             for e in record["intelligenceIndexCostPerTask"].get("evaluations") or []}
    weight = sum(share for _, share in CODING.values())
    score = usd = 0.0
    for slug, (field, share) in CODING.items():
        cost = costs.get(slug)
        cost = cost.get("total") if isinstance(cost, dict) else cost
        if record.get(field) is None or cost is None:
            return None, None
        score += share * record[field]
        usd += cost
    return score / weight, usd / weight


def frontiercode_rows(path):
    """(display name, effort) -> (score, USD per rollout), Cognition's main set."""
    source = payload(path)
    out = {}
    for match in re.finditer(r'"data":(?=\{"[^"]+":\{"[^"]+":\{"main":)', source):
        data, _ = DECODER.raw_decode(source, match.end())
        for name, efforts in data.items():
            for effort, sets in efforts.items():
                run = sets.get("main") or {}
                if run.get("new_score") is not None and run.get("cost") is not None:
                    out.setdefault((name, effort), (run["new_score"] * 100, run["cost"]))
    return out


def cursor_rows(path):
    """(short name, effort) -> (score, USD per task). Cursor writes "Opus 5.6 Extra High"."""
    efforts = {"Minimal": "minimal", "Low": "low", "Medium": "medium", "Extra High": "xhigh",
               "High": "high", "Max": "max"}
    out = {}
    for row in re.findall(r"<tr[^>]*>(.*?)</tr>", text(path), flags=re.DOTALL):
        cells = [html.unescape(re.sub(r"<!-- -->|<[^>]+>", "", cell)).strip()
                 for cell in re.findall(r"<td[^>]*>(.*?)</td>", row, flags=re.DOTALL)]
        if len(cells) < 4 or not cells[2].endswith("%") or not cells[3].startswith("$"):
            continue
        for label, effort in efforts.items():
            if cells[1].endswith(" " + label):
                key = (cells[1][:-len(label) - 1], effort)
                out.setdefault(key, (float(cells[2][:-1]), float(cells[3][1:].replace(",", ""))))
                break
    return out


def automation_rows(path):
    """(display name, effort) -> (share of tasks passed five times out of five, USD per task)."""
    pattern = r'aria-label="([^"(]+?) \(([^)"]+)\): ([\d.]+)%, mastery [\d.]+% at \$([\d.]+) per task"'
    return {(name, effort.lower()): (float(score), float(usd))
            for name, effort, score, usd in re.findall(pattern, html.unescape(text(path)))}


def rli_scores(path):
    page = text(path)
    out = {}
    for match in re.finditer(r'data-model-name="true"[^>]*>([^<]+)<', page):
        value = re.search(r">\s*(\d+(?:\.\d+)?)\s*<", page[match.end():match.end() + 900])
        if value:
            out.setdefault(squash(html.unescape(match.group(1))), value.group(1))
    return out


def squash(name):
    return re.sub(r"[^a-z0-9.]", "", name.lower())


def fixed(value, places):
    return "" if value is None else f"{float(value):.{places}f}"


def percent(value, places):
    return "" if value is None else f"{float(value) * 100:.{places}f}"


def read(name):
    with (REFS / name).open(encoding="utf-8", newline="") as source:
        reader = csv.DictReader(source)
        return reader.fieldnames, list(reader)


def write(name, fields, rows):
    with (REFS / name).open("w", encoding="utf-8", newline="") as target:
        writer = csv.DictWriter(target, fieldnames=fields, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def task_usd(record):
    return record["intelligenceIndexCostPerTask"]["cost"]["total"] if record else None


def refresh_models(models, pages, folder, report):
    with (folder / "eci_scores.csv").open(encoding="utf-8", newline="") as source:
        eci = {row["Model"]: row for row in csv.DictReader(source)}
    rli = rli_scores(folder / "rli.html")
    for row in models:
        measured, listed = pages[row["model"]]
        entry = pick(listed, row["name"], row["top_effort"])
        if entry:
            row["input"] = f'{entry["price1mInputTokens"]:g}'
            row["cached"] = f'{entry["cacheHitPrice"]:g}'
            row["output"] = f'{entry["price1mOutputTokens"]:g}'
        else:
            report.append(f'MISSING models.csv: no price for {row["name"]}, the old one was kept')
        row["top_usd"] = fixed(task_usd(pick(measured, row["name"], row["top_effort"])), 4)
        if not row["top_usd"]:
            report.append(f'MISSING models.csv: no measured cost for {row["name"]} at {row["top_effort"]}')
        score = eci.get(row["name"])
        row["eci"], row["eci_low"], row["eci_high"] = (
            (score["eci"], score["eci_ci_low"], score["eci_ci_high"]) if score else ("", "", ""))
        listed_rli = rli.get(squash(row["name"]))
        if listed_rli:
            row["rli"], row["rli_source"] = listed_rli, SCALE
        elif row["rli"] and row["rli_source"] not in ("", SCALE):
            report.append(f'KEPT models.csv: {row["name"]} RLI {row["rli"]}, entered by hand from {row["rli_source"]}')
        else:
            row["rli"] = row["rli_source"] = ""
        # Scale rarely states the effort it ran. Unstated runs are priced at the top effort.
        ran = pick(measured, row["name"], row["rli_effort"] or row["top_effort"]) if row["rli"] else None
        row["rli_usd"] = fixed(task_usd(ran), 4)


def refresh_pairs(pairs, names, pages, folder, report):
    agents = agent_rows(folder / "coding-agents.html")
    boards = {
        "frontiercode": (frontiercode_rows(folder / "frontiercode.html"), lambda name: name),
        "cursorbench": (cursor_rows(folder / "cursorbench.html"),
                        lambda name: name.removeprefix("Claude ").replace("Gemini 4 ", "Gemini ")),
        "automation": (automation_rows(folder / "automationbench.html"), lambda name: name),
    }
    for column, (found, _) in boards.items():
        if not found:
            sys.exit(f"No rows read for {column}: the page layout changed. Nothing was written.")
    for row in pairs:
        name = names.get((row["provider"], row["model"]))
        label = f'{row["model"]}/{row["effort"]}'
        if name is None:
            sys.exit(f"pairs.csv: {label} has no row in models.csv. Nothing was written.")
        found = pick(pages[row["model"]][0], name, row["effort"]) or {}
        if not found:
            report.append(f"MISSING pairs.csv: no Intelligence Index result for {label}")
        minutes = found.get("intelligenceIndexTimePerTask")
        coding, coding_usd = coding_quarter(found) if found else (None, None)
        elo = ((found.get("briefcaseBreakdown") or {}).get("overall") or {}).get("elo")
        row["general"] = fixed(found.get("intelligenceIndex"), 2)
        row["general_usd"] = fixed(task_usd(found), 4)
        row["general_min"] = fixed(minutes / 60, 1) if minutes else ""
        row["coding"] = percent(coding, 1)
        row["coding_usd"] = fixed(coding_usd, 4)
        row["briefcase_elo"] = fixed(elo, 0)
        row["gdpval_elo"] = fixed(found.get("gdpval"), 0)
        row["science"] = percent(found.get("terminalBenchScience"), 1)
        row["omniscience"] = fixed(found.get("omniscience"), 1)
        row["gdp_pdf"] = percent(found.get("gdpPdfAllPass"), 1)

        run = pick({key[1]: value for key, value in agents.items() if key[0] == AGENT[row["provider"]]},
                   name, row["effort"]) or {}
        mean = run.get("mean") or {}
        parts = {part.get("datasetIndexName"): (part.get("mean") or {}).get("reward")
                 for part in run.get("evals") or []}
        row["agent"] = percent(run.get("indexScore"), 1)
        row["agent_usd"] = fixed(mean.get("costUsd"), 4)
        row["agent_min"] = fixed(mean["agentWallTimeSec"] / 60, 1) if mean.get("agentWallTimeSec") else ""
        row["swe_atlas"] = percent(parts.get("swe-atlas-qna"), 1)

        for column, (results, short) in boards.items():
            score, usd = results.get((short(name), row["effort"])) or (None, None)
            row[column], row[f"{column}_usd"] = fixed(score, 1), fixed(usd, 3)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    model_fields, models = read("models.csv")
    if sys.argv[1] == "--urls":
        for name, address in [*(model_page(row["api_id"]) for row in models), *SHARED.items()]:
            print(f"{name}\t{address}")
        return
    folder = Path(sys.argv[1])
    absent = [name for name in [*(model_page(row["api_id"])[0] for row in models), *SHARED]
              if not (folder / name).is_file()]
    if absent:
        sys.exit("Not in the folder: " + ", ".join(absent) + ". Nothing was written.")
    pair_fields, pairs = read("pairs.csv")
    pages = {row["model"]: model_rows(folder / model_page(row["api_id"])[0]) for row in models}
    names = {(row["provider"], row["model"]): row["name"] for row in models}
    report = []
    refresh_models(models, pages, folder, report)
    refresh_pairs(pairs, names, pages, folder, report)
    write("models.csv", model_fields, models)
    write("pairs.csv", pair_fields, pairs)

    print(f"Rewrote {len(pairs)} pairs and {len(models)} models.")
    for column in ("general", "general_min", "coding", "agent", "frontiercode", "cursorbench", "automation"):
        print(f"  {column}: {sum(1 for row in pairs if row[column])} of {len(pairs)} pairs")
    for column in ("eci", "rli"):
        print(f"  {column}: {sum(1 for row in models if row[column])} of {len(models)} models")
    print("\n".join(report))


if __name__ == "__main__":
    main()
