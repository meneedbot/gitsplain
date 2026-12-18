# gitsplain

**Paste a git command. Get plain English for every flag, the dangerous bits in red, and how to undo it.**

A single-page, zero-build web tool. No install, no backend, no API keys, no tracking.
Open `index.html` and it works — your command never leaves the tab (except in the link you choose to share).

```
$ git push --force origin main
```

tells you: what `git push` does, what `--force` risks (it overwrites commits that only exist on the remote), and how to get the remote branch's old tip back from `git reflog show refs/remotes/origin/main`.

## What it does

- **Every flag, in plain English** — long and short forms, values shown as `<placeholder>`.
- **The dangerous bits in red** — a red stamp on the card, a red rule beside destructive flags, and a "what could go wrong" list.
- **How to undo it** — always present. Honest when undo is impossible (untracked files deleted by `git clean` are gone; git never had them).
- **Try this instead** — the safer version where one exists: `--force` → `--force-with-lease`, `git clean -fdx` → `git clean -nd` first, `git checkout .` → `git restore .`.
- **Shareable links** — the command lives in the URL hash (`#git%20push%20--force`), so a link shows the same explanation.
- **Honest edges** — unknown commands, unknown flags, ambiguous prefixes (`git r` could be many things), aliases it can't see, and shell syntax (`$(…)`) it doesn't evaluate.

It's a curated dictionary, not magic: it's exactly as good as the flags written down.

## Using it

Open `index.html` in any browser, or run it as the repo's web app from FreeMilk's Run button.

- Type or paste a command in the box. It explains as you type.
- Tap a classic chip for a quick example.
- `Esc` clears the box. `Enter` re-reads it now.
- Tap **copy link** to share the command, **copy explanation** for a plain-text version, or **copy** on any code block.

Try these:

| Command | Why it's in the list |
| --- | --- |
| `git reset --hard HEAD~1` | wipes uncommitted changes; undo via `git reflog` / `HEAD@{1}` |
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
index.html            the page
style.css             the printed-manual look
explain.js            pure logic: splitting, parsing, rules     → window.GS
dictionary/rewrite.js  commit, reset, rebase, merge, cherry-pick, … → window.DICT
dictionary/remote.js   push, pull, fetch, clone, remote, submodule
dictionary/files.js    checkout, restore, switch, add, rm, clean, …
dictionary/inspect.js  log, diff, show, status, reflog, config, …
app.js                DOM wiring, clipboard, URL hash, examples
```

- `GS.analyze(input, dict)` takes a shell line, splits it on `&&`, `||`, `;`, `|`, `&` and newlines (quotes respected), finds the git commands, and returns a report: one view model per command.
- The dictionary (`window.DICT`) is **data only**: one entry per git command, each with `say` (what it does), `args` (what the positionals mean) and `flags` (names, `takesValue`, `say`, and an optional `tone`: `"bad"` or `"good"`).
- The **judgement** lives in `explain.js`'s `RULES`: for each command, functions that compute a `badge`, `risks`, `undo` and `instead` from the parsed flag set. That's where "red for `--force`" and "here's how to undo it" are decided, including the honesty about what can't be undone.
- The parser understands: `git -C <dir>` and other global options, unique subcommand prefixes (`git co` → `checkout`), ambiguous prefixes, combined short flags (`-am "msg"`), attached values (`-m"msg"`, `-Xours`), `--flag=value`, numeric `-3` for log, `--` as the end of flags, redirections (`2>&1`, `> out`) and quoted arguments.

## Accuracy & sources

Flag wording is paraphrased from git's manual pages (<https://git-scm.com/docs>), mostly git 2.5x.

- "How to undo it" uses only mechanisms documented by git: the reflog (`HEAD@{1}`, `ORIG_HEAD` — set by `am`, `merge`, `rebase`, `reset`), `git fsck --lost-found`, and the recovery recipe from `git-stash(1)` for dropped/cleared stashes.
- Missing something? Add it to a `dictionary/*.js` file (and a rule in `explain.js` if it's risky), or open an issue with the command and what it should say.
- Found something wrong? That matters more — git's danger is the whole point. Open an issue with the command, what it said and what it should say.

## Adding a command

1. Pick the dictionary file that fits (`rewrite`, `remote`, `files`, `inspect`, or a new `dictionary/<name>.js` loaded from `index.html`).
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
4. List it in `KNOWN_OTHER` in `explain.js` only if it belongs there and isn't in the dictionary (the list keeps prefix matching honest for commands that exist but aren't written up).

## Limits

- It explains one line at a time. Scripts, loops, `$(…)` and pipes are read as literal text — the git segments are explained, the shell plumbing is skipped.
- Git aliases live in your config; it can't see them, so `git st` works only because `st` is a prefix of `status` (and `stash` — `git st` is ambiguous, and it says so).
- `git help` says a command exists without writing up its flags.
- Some flags take optional values (`git tag -l <pattern>`, `git status -u[=all]`); the positional is described instead.

## License

MIT — see [LICENSE](LICENSE).
