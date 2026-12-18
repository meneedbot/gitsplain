# gitsplain

**Paste a git command. Get plain English for every flag, the dangerous bits in red, and how to undo it — for every git command.**

A single-page, zero-build web tool. No install, no backend, no API keys, no tracking.
Open `index.html` and it works — your command never leaves the tab (except in the link you choose to share).

**Live:** <https://htmlpreview.github.io/?https://github.com/meneedbot/gitsplain/blob/main/index.html>
(the public mirror <https://raw.githack.com/meneedbot/gitsplain/main/index.html> also serves this repo, but it keeps a cache for a while after a push — the htmlpreview link above is always the latest commit. The FreeMilk preview link in this repo's description opens inside the FreeMilk app; both links here work for anyone.)

```
$ git push --force origin main
```

tells you: what `git push` does, what `--force` risks (it overwrites commits that only exist on the remote), an example, and how to get the remote branch's old tip back from `git reflog show refs/remotes/origin/main`.

## What it does

- **Every git command** — the dictionary follows git's own command list (`git(1)`): all porcelain commands, plus patches & email, servers, admin and the plumbing commands. Unknown commands and unknown flags are still handled honestly.
- **Every flag, in plain English** — long and short forms, values shown as `<placeholder>`.
- **Examples for flags** — one short real command per covered flag, shown under it; tap to put it in the box and see it in context.
- **The dangerous bits in red** — a red stamp on the card, a red rule beside destructive flags, and a "what could go wrong" list.
- **How to undo it** — always present. Honest when undo is impossible (untracked files deleted by `git clean` are gone; git never had them; `git fsck --lost-found` covers what was staged).
- **Try this instead** — the safer version where one exists: `--force` → `--force-with-lease`, `git clean -fdx` → `git clean -nd` first, `git checkout .` → `git restore .`.
- **Your aliases** — paste the lines from your gitconfig `[alias]` section (e.g. `co checkout` or `st = status -sb`) in the aliases box, and `git co` resolves to checkout and explains the flags after it. Shell aliases (starting with `!`) are left out. Alias lines are kept in the shared link.
- **All commands index** — "All commands" in the masthead lists everything covered, grouped by area (rewrite history, remotes, files & branches, looking around, patches & email, admin/servers/plumbing), with a count of commands and flags. Tap a command to explain it.
- **"I broke it"** — pick what happened (deleted a file, force-pushed over someone, amended a pushed commit, lost a stash, ran `reset --hard`, deleted a branch, committed on the wrong branch, cleaned ignored files) and get the exact recovery recipe, ready to copy.
- **Shareable links** — the command (and your aliases) live in the URL hash (`#cmd=…&aliases=…`), so a link shows the same explanation. Old `#git%20push…` links still work.
- **Honest edges** — unknown commands, unknown flags, ambiguous prefixes (`git ch` could be `checkout` or `cherry-pick`), real-but-not-written-up commands, and shell syntax (`$(…)`) it doesn't evaluate.

It's a curated dictionary, not magic: it's exactly as good as the flags written down.

## Using it

Open `index.html` in any browser, or open the site's link on this repo's page.

- Type or paste a command in the box. It explains as you type.
- Tap a classic chip for a quick example. Tap a flag's `e.g. …` line to try that command.
- `Esc` clears the box. `Enter` re-reads it now.
- Tap a recovery button in "I broke it" to get the recipe for a disaster.
- Tap **copy link** to share the command (and aliases), **copy explanation** for a plain-text version, or **copy** on any code block to grab just that command.

Try these:

| Command | Why it's in the list |
| --- | --- |
| `git reset --hard HEAD~1` | wipes uncommitted changes; undo via `git reflog` / `git reset --hard HEAD@{1}` |
| `git push --force` | overwrites the remote; safer with `--force-with-lease` |
| `git clean -fdx` | deletes untracked **and ignored** files — no undo |
| `git checkout .` | throws away edits; the modern spelling is `git restore .` |
| `git commit --amend` | rewrites the last commit's SHA; fine until it's pushed |
| `git rebase -i HEAD~3` | edits history; `git reset --hard ORIG_HEAD` puts it back |
| `git stash pop` | drops the stash if it applies cleanly — `git stash apply` keeps it |
| `git branch -D old-feature` | force-deletes; the printed SHA re-creates it |

## How it's built

No framework, no build step, no dependencies. Plain `<script>` files, loaded in order:

```
index.html                  the page
style.css                   the printed-manual look
explain.js                  pure logic: parsing, rules, undo      → window.GS
dictionary/rewrite.js       commit, reset, rebase, merge, cherry-pick, … → window.DICT
dictionary/remote.js        push, pull, fetch, clone, remote, submodule
dictionary/files.js         checkout, restore, switch, add, rm, clean, …
dictionary/inspect.js       log, diff, show, status, reflog, config, …
dictionary/more.js          every other git command (patches, email, servers, plumbing) + area groups
dictionary/examples.js      one example command per flag            → window.EG
app.js                      DOM wiring, clipboard, URL hash, aliases box, index, "I broke it"
```

- `GS.analyze(input, dict, aliases)` takes a shell line, splits it on `&&`, `||`, `;`, `|`, `&` and newlines (quotes respected), finds the git commands, and returns a report: one view model per command.
- `GS.parseAliases(text)` reads lines pasted from a gitconfig `[alias]` section (`name = expansion`, or bare `name expansion`). Shell aliases (`!…`) are skipped.
- The dictionary (`window.DICT`) is **data only**: one entry per git command, each with `say` (what it does), `args` (what the positionals mean), `flags` (names, `takesValue`, `say`, and an optional `tone`: `"bad"` or `"good"`), and `readOnly` for commands that only read. `DICT._groups` maps areas for the index page.
- `window.EG` holds **examples**: one short command per flag, keyed by a flag name.
- The **judgement** lives in `explain.js`'s `RULES`: for each command, functions that compute a `badge`, `risks`, `undo` and `instead` from the parsed flag set. That's where "red for `--force`" and "here's how to undo it" are decided, including the honesty about what can't be undone.
- The parser understands: `git -C <dir>` and other global options, unique subcommand prefixes (`git chec` → `checkout`), ambiguous prefixes, combined short flags (`-am "msg"`), attached values (`-m"msg"`, `-Xours`), `--flag=value`, numeric `-3` for log, `--` as the end of flags, redirections (`2>&1`, `> out`) and quoted arguments.

## Accuracy & sources

Names, one-liners and flag wording are paraphrased from git's manual pages (<https://git-scm.com/docs>), mostly git 2.56's command list.

- "How to undo it" uses only mechanisms documented by git: the reflog (`HEAD@{1}`, `ORIG_HEAD` — set by `am`, `merge`, `rebase`, `reset`), `git fsck --lost-found`, and the recovery recipe from `git-stash(1)` for dropped/cleared stashes.
- Missing something? Add it to a `dictionary/*.js` file (and a rule in `explain.js` if it's risky), add an example to `dictionary/examples.js`, or open an issue with the command and what it should say.
- Found something wrong? That matters more — git's danger is the whole point. Open an issue with the command, what it said and what it should say.

## Adding a command

1. Pick the dictionary file that fits (`rewrite`, `remote`, `files`, `inspect`, `more`, or a new `dictionary/<name>.js` loaded from `index.html` before `app.js`).
2. Add one entry:
   ```js
   D.frobnicate = {
     say: "Does the thing in one sentence.",
     args: ["what the first positional is"],
     flags: [
       { names: ["-x", "--exact"], say: "What it does." },
       { names: ["--nuke"], tone: "bad", say: "Why it's dangerous." },
       { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "What the value is." }
     ]
   };
   ```
3. If it can destroy work, add a `RULES` entry in `explain.js` with `badge`, `risks`, `undo` and `instead` — and be honest about what can't be undone.
4. Want an example for a flag? Add it under that command in `dictionary/examples.js`:
   ```js
   E.frobnicate = { '--nuke': 'git frobnicate --nuke main' };
   ```
5. Add the command name to a group in `DICT._groups` in `dictionary/more.js` so it shows up under its area in the index.

## Limits

- It explains one line at a time. Scripts, loops, `$(…)` and pipes are read as literal text — the git segments are explained, the shell plumbing is skipped.
- Git aliases live in your config; it can't see them unless you paste them in the aliases box (and shell aliases starting with `!` are left out).
- Ambiguous abbreviations (`git ch`) aren't resolved for you — it shows the candidates, because git itself errors on them.
- Some flags take optional values (`git tag -l <pattern>`, `git status -u[=all]`); the positional is described instead.
- A few very new commands (e.g. `git history`, `git backfill`, `git replay`) have one-liners without flag detail yet.

## License

MIT — see [LICENSE](LICENSE).
