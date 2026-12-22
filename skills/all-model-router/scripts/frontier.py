#!/usr/bin/env python3
"""Price-against-benchmark frontiers across Claude, OpenAI and Gemini.

Reads the dated snapshot in ../references. Every row is a model and effort that at
least one of the three provider routers recommends, so nothing printed here falls
outside them.
"""
import argparse
import csv
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import NamedTuple, Optional

DATA = Path(__file__).resolve().parents[1] / "references"
PROVIDERS = ("claude", "openai", "gemini")
# metric -> (score column, cost column, minutes column or None when the source gives no timing)
PAIR_METRICS = {
    "general": ("general", "general_usd", "general_min"),
    "coding": ("coding", "coding_usd", None),
    "agent": ("agent", "agent_usd", "agent_min"),
    "frontiercode": ("frontiercode", "frontiercode_usd", None),
    "cursorbench": ("cursorbench", "cursorbench_usd", None),
    "automation": ("automation", "automation_usd", None),
    "briefcase_elo": ("briefcase_elo", "general_usd", "general_min"),
    "gdpval_elo": ("gdpval_elo", "general_usd", "general_min"),
    "science": ("science", "general_usd", "general_min"),
    "omniscience": ("omniscience", "general_usd", "general_min"),
    "gdp_pdf": ("gdp_pdf", "general_usd", "general_min"),
    "swe_atlas": ("swe_atlas", "agent_usd", "agent_min"),
}
MODEL_METRICS = ("eci", "rli")
NOTES = {
    "general": "Artificial Analysis Intelligence Index. Mean API USD and minutes per benchmark task.",
    "coding": "The coding quarter of the Artificial Analysis Intelligence Index. Mean USD per coding task.",
    "agent": "Artificial Analysis Coding Agent Index, each model in its maker's own agent. Mean USD and minutes per task.",
    "frontiercode": "Cognition's FrontierCode, each model in its maker's own agent: would the maintainer merge it? USD per run.",
    "cursorbench": "CursorBench, tasks from real Cursor sessions. USD per task.",
    "automation": "Zapier's AutomationBench, percent of office tasks passed five times out of five. USD per task.",
    "eci": "Epoch Capabilities Index, one score per model, measured mostly at the model's top effort.",
    "rli": "Remote Labor Index, percent of freelance projects delivered to client standard, one score per model.",
}


class Point(NamedTuple):
    provider: str
    model: str
    effort: str
    cost: Decimal
    score: Decimal
    minutes: Optional[Decimal]

    @property
    def pair(self):
        return f"{self.model}/{self.effort}"

    def dominates(self, other):
        return (self.cost <= other.cost and self.score >= other.score
                and (self.cost < other.cost or self.score > other.score))


def nonnegative(value):
    try:
        number = Decimal(value)
    except InvalidOperation:
        number = None
    if number is None or not number.is_finite() or number < 0:
        raise argparse.ArgumentTypeError("Expected a finite, nonnegative number")
    return number


def rows(name):
    with (DATA / name).open(encoding="utf-8", newline="") as source:
        yield from csv.DictReader(source)


def observations(metric, price):
    if metric in MODEL_METRICS:
        for row in rows("models.csv"):
            # The effort behind an RLI score is priced as run; Epoch's is the top effort.
            effort = (row["rli_effort"] if metric == "rli" else "") or row["top_effort"]
            measured = row["rli_usd"] if metric == "rli" else row["top_usd"]
            if price == "list":
                # Fixed volume of 10k fresh input and 2k output tokens: token prices only.
                measured = (10_000 * Decimal(row["input"]) + 2_000 * Decimal(row["output"])) / 1_000_000
            if not row[metric] or measured == "":
                continue  # Missing is different from zero.
            yield Point(row["provider"], row["model"], effort, Decimal(measured), Decimal(row[metric]), None)
        return
    score, usd, minutes = PAIR_METRICS[metric]
    for row in rows("pairs.csv"):
        if not row[score] or not row[usd]:
            continue
        timing = Decimal(row[minutes]) if minutes and row[minutes] else None
        yield Point(row["provider"], row["model"], row["effort"], Decimal(row[usd]), Decimal(row[score]), timing)


def frontier(points):
    """Lowest cost and highest score, keeping exact ties."""
    return sorted(
        (p for p in points if not any(q.dominates(p) for q in points)),
        key=lambda p: (p.cost, p.model, p.effort),
    )


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("metric", choices=[*PAIR_METRICS, *MODEL_METRICS], nargs="?", default="general")
    p.add_argument("--providers", default=",".join(PROVIDERS), metavar="LIST",
                   help="Comma-separated providers that can run the task (default: all three)")
    p.add_argument("--only", action="append", default=[], metavar="MODEL[/EFFORT]",
                   help="Limit to this model or pair. Repeat for the union.")
    p.add_argument("--max-usd", type=nonnegative, help="Cap on the benchmark cost proxy")
    p.add_argument("--max-minutes", type=nonnegative,
                   help="Cap on benchmark mean minutes. Pairs nobody has timed are left out and named.")
    p.add_argument("--within", type=nonnegative, metavar="POINTS",
                   help="Keep the cheapest frontier point(s) within POINTS of the best feasible score")
    p.add_argument("--price", choices=("task", "list"), default="task",
                   help="eci and rli only. task: measured cost per Artificial Analysis task at the effort "
                        "shown (default). list: token prices alone.")
    p.add_argument("--dominated", action="store_true",
                   help="Also list the points that lose, each with one point that beats it")
    args = p.parse_args()

    open_providers = [x.strip() for x in args.providers.split(",") if x.strip()]
    unknown = sorted(set(open_providers) - set(PROVIDERS))
    if unknown or not open_providers:
        p.error("Providers are " + ", ".join(PROVIDERS))
    per_model = args.metric in MODEL_METRICS
    if per_model and any("/" in x for x in args.only):
        p.error("eci and rli have one score per model: no effort sweep.")
    if args.max_minutes is not None and (per_model or PAIR_METRICS[args.metric][2] is None):
        p.error(f"{args.metric} has no timing.")

    if args.metric in NOTES:
        print(f"{args.metric} | {NOTES[args.metric]}")
    else:
        suite = "coding-agent" if PAIR_METRICS[args.metric][1] == "agent_usd" else "general"
        print(f"{args.metric} | Cost and minutes are those of the whole {suite} suite, used as a proxy.")
    if per_model:
        print("Price: " + ("token prices for 10k fresh input + 2k output." if args.price == "list"
                           else "measured cost per Artificial Analysis task at the effort shown."))
    print("Benchmark means only. No spending guarantee.")

    points = list(observations(args.metric, args.price))
    known = {r.model for r in points} | {r.pair for r in points}
    missing = sorted(set(args.only) - known)
    if missing:
        print("No measurements for " + ", ".join(missing))
    eligible = [
        r for r in points
        if r.provider in open_providers
        and (not args.only or r.model in args.only or r.pair in args.only)
        and (args.max_usd is None or r.cost <= args.max_usd)
    ]
    if args.max_minutes is not None:
        untimed = [r.pair for r in eligible if r.minutes is None]
        if untimed:
            print("Not timed, left out: " + ", ".join(untimed))
        eligible = [r for r in eligible if r.minutes is not None and r.minutes <= args.max_minutes]
    if not eligible:
        p.error("No measured candidates satisfy the requested filters.")
    selected = frontier(eligible)
    if len(eligible) == 1:
        print("One observation only. No comparative ranking.")
    if args.within is not None:
        target = max(r.score for r in selected) - args.within
        close = [r for r in selected if r.score >= target]
        selected = [r for r in close if r.cost == close[0].cost]

    def show(r, extra=""):
        timing = "-" if r.minutes is None else f"{r.minutes:.1f}"
        print(f"{r.provider:<8} {r.model:<22} {r.effort:<10} {r.cost:>10.4f} {r.score:>10.2f} {timing:>8}{extra}")

    print(f"{'provider':<8} {'model':<22} {'effort':<10} {'USD':>10} {args.metric[:10]:>10} {'minutes':>8}")
    for r in selected:
        show(r)
    if args.dominated:
        print("Dominated:")
        for r in sorted(set(eligible) - set(frontier(eligible)), key=lambda r: (r.cost, r.model, r.effort)):
            # Name the cheapest point that beats it.
            winner = min((q for q in eligible if q.dominates(r)), key=lambda q: (q.cost, -q.score))
            show(r, f"   beaten by {winner.pair}")


if __name__ == "__main__":
    main()
