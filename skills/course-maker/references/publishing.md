# Publishing a course

`build.js` writes two things:

- **The out folder**: `index.html`, the scripts and `fonts/`. It is a complete static site with no server code.
- **The offline file**, `<course-id>-offline.html` beside the course folder: the same page in one file, for studying with no connection.

The page itself is the same wherever it runs. What changes is where the student's progress is kept:

| Where the page runs | Progress | Seeing another person's log |
|---|---|---|
| A Claude Artifact, opened by a person allowed to write to it | On the server, per person: the phone and the computer show the same | The owner's Log tab lists each student |
| A Claude Artifact, opened by a person who can only view it | In that browser only | By code |
| Any static host, or the offline file | In that browser only | By code |

"By code" means the student presses a button in the Log tab and sends the text it makes; the other person pastes it in the Log tab of their own page (see "The log" in `engine-rules.md`). Progress kept in a browser stays on that device and is lost if the browser's data for the page is cleared. Say this to the user when it applies.

Contents: as a Claude Artifact · as a static site · the offline file · several courses in one page · sharing.

## As a Claude Artifact

For Claude Code and the other Claude apps that have the Artifact tool.

- First load the `artifact-design` and `artifact-capabilities` skills as the Artifact tool asks.
- Publish `<out folder>/index.html` with `root` set to the out folder and `files` mapping every other file of the out folder (the scripts and `fonts/`) to itself. On the **first** publish pass `capabilities: { db: { rules: [{ path: "reports", read: "owner", write: "owner" }, { path: "reports/{self}", read: "interact", write: "interact" }] }, user: { scopes: ["profile"] } }`: the page keeps each student's progress in their private space of the artifact's database, writes each student's log where only they and the owner can read it, and shows the owner the students' names. Use a short generic `icon`.
- On every later publish use the same `file_path` (or pass the artifact's `url`) and leave `capabilities` out, so the link, the saved progress and the grants stay as they are.
- Read the artifact back and check that it holds the files you sent.

## As a static site

For every other tool, and for a user who wants the course on their own address.

- The out folder can be served as it is by any static host: GitHub Pages, Netlify, Cloudflare Pages, an S3 bucket, or `python3 -m http.server` in the folder for a look on the same computer. It makes no request to any other server.
- Ask the user where they host things before choosing, and do not put a course on a public address without their word: a deploy is public.
- Opening `index.html` straight from the disk works in most browsers too, but the offline file is the surer way to do that.

## The offline file

It is for studying with no connection, on an Android phone for example. Give the file to the user with whatever your tool has for handing over a file, or tell them its path. Its progress stays in the browser that opens it and is separate from any online page; say so.

## Several courses in one page

When the user wants the student to choose between courses under one link, `build-many.js` joins them: `node <skill>/scripts/build-many.js <out folder> <offline file | none> <course folder> <course folder> [...]`. The Home tab then shows a selector with the courses. The page runs one course per visit: the choice is kept in that browser, the first course of the list is the one a new visitor gets, and choosing another opens the page again with it.

- **Each course keeps its own progress**, under its own `id`, `storeKey` and `saveId`. A course that was already published alone keeps its students' progress when the combined page is published to the same address with that course **first**.
- **Check each course alone first** (`check-lessons.js`, `check-rules.js`, `build.js`, `check-sync.js`, `walk.sh`): `check-sync.js` reads a folder made by `build.js`, not the combined one. Then run `walk.sh` on the combined offline file: it walks the first course. All the courses must be in the same language.
- **The folder to publish** has one sub-folder per course (`<course id>/graph.js`, `<course id>/unit-<n>.js`). On a static host, upload it whole.

As a Claude Artifact, two more things:

- **Each course keeps its own log.** The first writes to `reports`, each later one to `reports-<course id>`. Publishing restates the whole `capabilities` object, with the two rules of `reports` repeated for every `reports-<course id>` (`{ path: "reports-<id>", read: "owner", write: "owner" }` and `{ path: "reports-<id>/{self}", read: "interact", write: "interact" }`), and `user` as before. A non-empty `capabilities` replaces what was stored, so leave nothing out.
- **Publish** `<out folder>/index.html` with every other file mapped to itself, the course folders included. If the address held one course before, remove its `graph.js` and `unit-<n>.js` from the root by mapping them to `null`.

## Sharing

Sharing is the user's to do. Tell them what the student gets:

- **A Claude Artifact** is shared from the page's Share menu. A student who may write to the artifact (Contributor or above; Editor where the menu offers only Viewer, Commenter and Editor) has progress saved on the server and a log the owner sees in the Log tab. A person who can only view or comment can study, with progress in that one browser and the log sent as a code.
- **A static site** is shared by its address. Everyone who opens it has their own progress in their own browser.
- **The offline file** is shared by sending the file.
