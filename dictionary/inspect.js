/* gitsplain — dictionary/inspect.js
 * Words for looking around: log, diff, show, status, blame, grep, reflog,
 * bisect, config, gc, fsck, help, describe, shortlog, rev-parse, archive.
 */
(function (root) {
  'use strict';
  var D = root.DICT = root.DICT || {};

  D.log = {
    say: "Shows the commit history, newest first.",
    args: ["the branch, range or path to look at — e.g. `main..feature` or `-- file.txt`"],
    readOnly: true,
    flags: [
      { names: ["--oneline"], say: "One line per commit — pretty and compact." },
      { names: ["--graph"], say: "Draws the branch structure as text." },
      { names: ["--all"], say: "Shows every branch's commits, not just the current one." },
      { names: ["--stat"], say: "Shows a summary of the files each commit changed." },
      { names: ["-p", "--patch"], say: "Shows the full diff of each commit." },
      { names: ["-n", "--max-count"], takesValue: true, valueName: "n", say: "Shows at most that many commits. `-3` is the same thing." },
      { names: ["--follow"], say: "Follows a file across renames (give the file as an argument)." },
      { names: ["--grep"], takesValue: true, valueName: "pattern", say: "Shows only commits whose message matches." },
      { names: ["-S"], takesValue: true, valueName: "string", say: "Shows only commits where the number of occurrences of that string changed." },
      { names: ["--first-parent"], say: "Walks only the first parent — skips the merged-in branches." },
      { names: ["--merges"], say: "Shows only merge commits." },
      { names: ["--no-merges"], say: "Hides merge commits." },
      { names: ["--author"], takesValue: true, valueName: "pattern", say: "Shows only commits by that author." },
      { names: ["--since"], takesValue: true, valueName: "date", say: "Shows commits newer than that date." },
      { names: ["--until"], takesValue: true, valueName: "date", say: "Shows commits older than that date." },
      { names: ["--reverse"], say: "Oldest first." },
      { names: ["--name-only"], say: "Shows only the names of the changed files." },
      { names: ["--decorate"], say: "Shows branches and tags next to commits." },
      { names: ["--format", "--pretty"], takesValue: true, valueName: "format", say: "Formats each commit yourself — e.g. `--format=%h %s`." },
      { names: ["-s", "--no-patch"], say: "Doesn't show the diff (with `-p` or `--stat`)." }
    ]
  };

  D.diff = {
    say: "Shows changes: what isn't staged, what is, or between commits.",
    args: ["the commits or branches to compare — default is working tree vs index"],
    readOnly: true,
    flags: [
      { names: ["--staged", "--cached"], say: "Shows what's staged for the next commit (against HEAD)." },
      { names: ["--stat"], say: "Shows a summary instead of the full diff." },
      { names: ["--name-only"], say: "Shows only the names of the changed files." },
      { names: ["--word-diff"], say: "Highlights changed words instead of lines." },
      { names: ["--check"], say: "Reports whitespace errors and conflict markers instead of the diff." },
      { names: ["-w", "--ignore-all-space"], say: "Ignores whitespace changes when comparing." },
      { names: ["--no-index"], say: "Compares two files or folders even outside a repository." },
      { names: ["-U", "--unified"], takesValue: true, valueName: "n", say: "Shows that many lines of context around each change." }
    ]
  };

  D.show = {
    say: "Shows a commit, tag or tree: its message and its changes.",
    args: ["the commit to show — default is `HEAD`"],
    readOnly: true,
    flags: [
      { names: ["--stat"], say: "Shows a summary of the files changed." },
      { names: ["--name-only"], say: "Shows only the names of the changed files." },
      { names: ["-p", "--patch"], say: "Shows the diff (the default for commits)." },
      { names: ["-s", "--no-patch"], say: "Shows only the message, no diff." },
      { names: ["--format", "--pretty"], takesValue: true, valueName: "format", say: "Formats the output yourself." }
    ]
  };

  D.status = {
    say: "Shows what's changed, what's staged, and which branch you're on.",
    args: ["the paths to look at — default is the whole working tree"],
    readOnly: true,
    flags: [
      { names: ["-s", "--short"], say: "Short format: one line per file." },
      { names: ["-b", "--branch"], say: "Also shows the branch and tracking info." },
      { names: ["--porcelain"], say: "Script-friendly format (v1; `--porcelain=v2` for more)." },
      { names: ["--ignored"], say: "Also lists ignored files." },
      { names: ["-u", "--untracked-files"], say: "How much to show for untracked files: `all`, `normal` or `no`." }
    ]
  };

  D.blame = {
    say: "Shows who last changed each line of a file, and when.",
    args: ["the file to complain about"],
    readOnly: true,
    flags: [
      { names: ["-L"], takesValue: true, valueName: "start,end", say: "Only blames those lines (or a function name)." },
      { names: ["-C"], say: "Also looks for lines copied from other files (repeat to dig deeper)." },
      { names: ["-w"], say: "Ignores whitespace changes when blaming." },
      { names: ["--first-parent"], say: "Blames only along the first-parent history." },
      { names: ["-n"], say: "Shows the original line numbers." },
      { names: ["-s"], say: "Says less — no author names or timestamps." }
    ]
  };

  D.grep = {
    say: "Searches tracked files for a pattern, and shows the matching lines.",
    args: ["the pattern to search for", "the paths to search — default is the whole repo"],
    readOnly: true,
    flags: [
      { names: ["-n"], say: "Shows line numbers." },
      { names: ["-i"], say: "Ignores case." },
      { names: ["-l"], say: "Shows only the names of files that match." },
      { names: ["-e"], takesValue: true, valueName: "pattern", say: "The pattern — repeat for several." },
      { names: ["-w"], say: "Matches whole words only." },
      { names: ["-v"], say: "Shows lines that don't match." },
      { names: ["-E"], say: "Uses extended regular expressions." },
      { names: ["-F"], say: "Treats the pattern as fixed text, not a regex." },
      { names: ["-C"], takesValue: true, valueName: "n", say: "Shows that many lines of context around each match." },
      { names: ["-A"], takesValue: true, valueName: "n", say: "Shows that many lines after each match." },
      { names: ["-B"], takesValue: true, valueName: "n", say: "Shows that many lines before each match." }
    ]
  };

  D.reflog = {
    say: "Shows where HEAD (and other refs) have been — git's local undo history.",
    args: ["an action — `show` (default) or `expire` — then the ref"],
    flags: [
      { names: ["--all"], say: "Shows the reflogs of all refs." },
      { names: ["--date"], takesValue: true, valueName: "format", say: "Shows dates in that format, e.g. `relative`." },
      { names: ["--expire"], takesValue: true, valueName: "time", tone: "note", say: "With `expire`, entries older than that are removed — e.g. `now` or `90.days.ago`." },
      { names: ["--expire-unreachable"], takesValue: true, valueName: "time", say: "With `expire`, the same for entries not reachable from the current tip." },
      { names: ["--rewrite"], say: "With `expire`, adjusts entries that point to rewritten commits." },
      { names: ["-n", "--max-count"], takesValue: true, valueName: "n", say: "With `show`, shows at most that many entries." },
      { names: ["--dry-run"], tone: "good", say: "With `expire`, shows what would be expired, without expiring it." }
    ]
  };

  D.bisect = {
    say: "Finds the commit that introduced a bug by binary-searching between a good and a bad commit.",
    args: ["an action — `start`, `bad`, `good`, `run`, `reset`, `skip` — then a commit or command"],
    flags: [
      { names: ["--no-checkout"], say: "With `start`, doesn't check out commits as it searches." }
    ]
  };

  D.config = {
    say: "Reads and writes git's configuration — your name, remote URLs, editor, aliases and behaviour switches.",
    args: ["the setting's name, then its value (include `--` before the name when setting a value, if needed)"],
    flags: [
      { names: ["--global"], tone: "note", say: "Uses your user-wide config (`~/.gitconfig`), for every repo." },
      { names: ["--local"], say: "Uses this repository's config (the default when writing)." },
      { names: ["--system"], say: "Uses the machine-wide config." },
      { names: ["--worktree"], say: "Uses this working tree's config." },
      { names: ["-f", "--file"], takesValue: true, valueName: "file", say: "Uses that config file." },
      { names: ["-l", "--list"], tone: "good", say: "Lists every setting and its value." },
      { names: ["--show-origin"], say: "With `--list`, shows which file each setting came from." },
      { names: ["--get"], say: "Prints the setting's value." },
      { names: ["--get-regexp"], takesValue: true, valueName: "pattern", say: "Prints every setting whose name matches." },
      { names: ["--unset"], tone: "note", say: "Removes the setting (only one value if it appears several times)." },
      { names: ["--unset-all"], say: "Removes every value of the setting." },
      { names: ["--add"], say: "Adds another value to a setting that can have several." },
      { names: ["-e", "--edit"], say: "Opens the config file in your editor." },
      { names: ["--type"], takesValue: true, valueName: "type", say: "Reads the value as that type, e.g. `bool`." },
      { names: ["--default"], takesValue: true, valueName: "value", say: "Prints that when the setting isn't set." },
      { names: ["--name-only"], say: "With `--list`, prints only the setting names." }
    ]
  };

  D.gc = {
    say: "Tidies the repository: packs objects, forgets old reflogs, and cleans up what's unreachable.",
    flags: [
      { names: ["--prune"], takesValue: true, valueName: "date", tone: "note", say: "Deletes loose objects older than that — default is 2 weeks ago; `now` skips the grace period." },
      { names: ["--no-prune"], say: "Doesn't delete any loose objects." },
      { names: ["--aggressive"], say: "Recomputes all compression from scratch — much slower, usually little gain." },
      { names: ["--auto"], say: "Only runs if housekeeping looks due." },
      { names: ["--quiet"], say: "Says less." },
      { names: ["-f", "--force"], say: "Runs even if another gc is already running." },
      { names: ["--keep-largest-pack"], say: "Keeps the largest pack as it is and consolidates the rest." },
      { names: ["--cruft"], say: "Packs unreachable objects into a cruft pack instead of leaving them loose." },
      { names: ["--no-cruft"], say: "Leaves unreachable objects loose." }
    ]
  };

  D.fsck = {
    say: "Checks the repository's objects and reports anything missing or broken.",
    args: ["the commits or objects to check — default is everything reachable"],
    flags: [
      { names: ["--lost-found"], tone: "note", say: "Writes unreachable objects into `.git/lost-found/` so you can recover them." },
      { names: ["--unreachable"], say: "Lists the objects that no ref reaches." },
      { names: ["--dangling"], say: "Lists the dangling objects." },
      { names: ["--full"], say: "Checks every object, not only the reachable ones." },
      { names: ["--no-reflogs"], say: "Doesn't count reflog entries as references (older unreachable commits show up)." },
      { names: ["--connectivity-only"], tone: "good", say: "Fast check: only verifies the links, doesn't read the contents." },
      { names: ["-v", "--verbose"], say: "Says more." }
    ]
  };

  D.help = {
    say: "Shows git's help, or one command's manual page.",
    args: ["the command to read about"],
    readOnly: true,
    flags: [
      { names: ["-a", "--all"], say: "Lists every command available on this machine." },
      { names: ["-g", "--guides"], say: "Lists the guides." },
      { names: ["-w", "--web"], say: "Opens the manual page in your browser." },
      { names: ["-i", "--info"], say: "Reads the manual with `info`." },
      { names: ["-m", "--man"], say: "Reads the manual with `man`." }
    ]
  };

  D.describe = {
    say: "Names a commit by the nearest tag, e.g. `v1.2-3-g1a2b3c`.",
    args: ["the commit to describe — default is `HEAD`"],
    readOnly: true,
    flags: [
      { names: ["--tags"], say: "Also uses lightweight tags, not just annotated ones." },
      { names: ["--always"], say: "Falls back to the short commit hash when there's no tag." },
      { names: ["--long"], say: "Always uses the long format, even when the commit is the tag." },
      { names: ["--dirty"], say: "Appends `-dirty` when the working tree has uncommitted changes." },
      { names: ["--abbrev"], takesValue: true, valueName: "n", say: "Uses that many hex digits for the hash." }
    ]
  };

  D.shortlog = {
    say: "Summarises the history by author.",
    args: ["the commits or range to summarise — default is `HEAD`"],
    readOnly: true,
    flags: [
      { names: ["-s", "--summary"], say: "Shows only the count of commits per author." },
      { names: ["-n", "--numbered"], say: "Sorts by the number of commits." },
      { names: ["--no-merges"], say: "Hides merge commits." },
      { names: ["-e", "--email"], say: "Shows the author's email too." }
    ]
  };

  D["rev-parse"] = {
    say: "Prints the full SHA (or path, or setting) behind a name — for scripts.",
    args: ["the names to resolve, e.g. `HEAD` or `main`"],
    readOnly: true,
    flags: [
      { names: ["--show-toplevel"], tone: "good", say: "Prints the repository's top-level folder." },
      { names: ["--show-current"], tone: "good", say: "Prints the current branch's name." },
      { names: ["--abbrev-ref"], say: "Prints a short name for the ref instead of the SHA." },
      { names: ["--short"], say: "Prints an abbreviated SHA." },
      { names: ["--verify"], say: "Fails unless the argument is exactly one valid object name." },
      { names: ["--git-dir"], say: "Prints the `.git` folder's path." },
      { names: ["--is-inside-work-tree"], say: "Prints `true` if you're in a working tree." },
      { names: ["--quiet"], say: "Says nothing, only sets the exit status." }
    ]
  };

  D.archive = {
    say: "Creates a tar or zip archive of the files at a commit.",
    args: ["the commit or tree to archive — default is `HEAD`", "the paths to include"],
    flags: [
      { names: ["-o", "--output"], takesValue: true, valueName: "file", tone: "note", say: "Writes the archive to that file." },
      { names: ["--format"], takesValue: true, valueName: "format", say: "The archive format — e.g. `tar`, `zip`." },
      { names: ["--prefix"], takesValue: true, valueName: "folder", say: "Puts the files under that folder inside the archive." },
      { names: ["--list"], tone: "good", say: "Lists the archive formats available." }
    ]
  };

})(typeof window !== 'undefined' ? window : this);
