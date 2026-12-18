/* gitsplain — dictionary/more.js
 * Every other command git ships: patches & email, servers, admin and plumbing.
 * Names and one-liners are from git's manual (git(1), 2.5x command list).
 */
(function (root) {
  'use strict';
  var D = root.DICT = root.DICT || {};

  /* ---------- patches & email ---------- */

  D.am = {
    say: "Applies patches from a mailbox — commits someone emailed you. Stops on conflict; `--abort` puts it all back.",
    args: ["the mailbox file (or folder) to apply — default is stdin"],
    flags: [
      { names: ["--continue"], say: "Resumes after you've fixed a conflict." },
      { names: ["--skip"], tone: "note", say: "Skips the current patch." },
      { names: ["--abort"], tone: "good", say: "Stops and puts the branch back where it was before the patches." },
      { names: ["-3", "--3way"], tone: "note", say: "Falls back to a 3-way merge when a patch doesn't apply cleanly." },
      { names: ["-p"], takesValue: true, valueName: "n", say: "Strips that many path components from the patch's filenames." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D["format-patch"] = {
    say: "Writes each commit as an email-ready patch file — for `git am` or emailing a review.",
    args: ["the commits or range to format — e.g. `origin/main` for everything you haven't pushed"],
    flags: [
      { names: ["--stdout"], say: "Prints the patches to standard output instead of files." },
      { names: ["-o", "--output-directory"], takesValue: true, valueName: "dir", say: "Writes the patch files into that folder." },
      { names: ["--cover-letter"], say: "Adds a cover letter describing the series." },
      { names: ["--thread"], say: "Makes the patches a thread (email replies) instead of standalone mails." },
      { names: ["--subject-prefix"], takesValue: true, valueName: "prefix", say: "Changes `[PATCH]` in the subject, e.g. `PATCH v2`." },
      { names: ["-n", "--numbered-files"], say: "Names the files 1, 2, 3… instead of numbered by commit." },
      { names: ["--start-number"], takesValue: true, valueName: "n", say: "Starts the file numbering at that number." }
    ]
  };

  D["send-email"] = {
    say: "Emails a batch of patch files.",
    args: ["the patch files to send — default is stdin"],
    flags: [
      { names: ["--annotate"], say: "Opens each message in your editor before sending." },
      { names: ["--dry-run"], tone: "good", say: "Shows what would be sent, without sending it." },
      { names: ["--confirm"], say: "Asks before each message is sent." },
      { names: ["--suppress-cc"], takesValue: true, valueName: "who", say: "Stops automatically adding that kind of person (e.g. `all`, `bodycc`, `misc-by`)." },
      { names: ["--to"], takesValue: true, valueName: "email", say: "Sends to this address as well." },
      { names: ["--cc"], takesValue: true, valueName: "email", say: "Copies this address." }
    ]
  };

  D["request-pull"] = {
    say: "Drafts an email asking someone to pull your branch — it shows what's in the range and where.",
    args: ["the commit or branch the other side already has", "the URL and branch to pull"],
    flags: [
      { names: ["-p"], say: "Includes the patch text in the message." }
    ]
  };

  D["imap-send"] = {
    say: "Sends the patches on stdin into an IMAP folder (a draft box)."
  };

  D.mailinfo = {
    say: "Reads one emailed patch and prints its message and patch — the helper `git am` uses."
  };

  D.mailsplit = {
    say: "Splits an mbox file into one file per message — the helper `git am` uses."
  };

  D.quiltimport = {
    say: "Applies a quilt patch set onto the current branch as commits.",
    args: ["the patch files or folders to import"]
  };

  D.cherry = {
    say: "Lists the commits on one branch not yet on another: `-` for the upstream side, `+` for yours.",
    args: ["the upstream branch or commit — default is the upstream"]
  };

  D["patch-id"] = {
    say: "Computes a stable ID for a patch (ignoring line numbers) so you can spot duplicates."
  };

  /* ---------- notes, bundles & helpers ---------- */

  D.notes = {
    say: "Adds, lists or reads notes attached to commits — a message that isn't part of history.",
    args: ["an action — `add`, `copy`, `append`, `edit`, `show`, `list`, `remove`, `prune`, `merge` — then the commit"],
    flags: [
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "The note's text." },
      { names: ["--append"], say: "Adds another note to a commit that already has one." },
      { names: ["-f", "--force"], say: "Replaces an existing note." },
      { names: ["--ref"], takesValue: true, valueName: "ref", say: "Uses a different notes ref (default `refs/notes/commits`)." }
    ]
  };

  D.bundle = {
    say: "Packs objects and refs into one .bundle file — a repo in a single file you can copy, and `git clone`/`git fetch` can read it.",
    args: ["an action — `create`, `verify`, `list-heads`, `unbundle` — then the bundle file"],
    flags: [
      { names: ["--all"], say: "Puts every ref in the bundle." },
      { names: ["--branches"], say: "Puts branches in the bundle (optionally a pattern)." },
      { names: ["--tags"], say: "Puts tags in the bundle." },
      { names: ["--stdin"], say: "Reads the refs to include from standard input." }
    ]
  };

  D.bugreport = {
    say: "Writes a detailed report of your git setup (version, config, system) to paste into a bug report."
  };

  D.diagnose = {
    say: "Writes a zip archive of diagnostic information about the repository, to help debug a problem."
  };

  D.version = {
    say: "Prints the git version."
  };

  D.var = {
    say: "Prints a git variable — e.g. `GIT_AUTHOR_IDENT`, `GIT_EDITOR`, `GIT_COMMITTER_IDENT`.",
    args: ["the variable to print — `-l` lists them"]
  };

  D["web--browse"] = {
    say: "Opens that URL or file in your browser — the helper `git help --web` uses."
  };

  D["fmt-merge-msg"] = {
    say: "Builds the default merge commit message from the branch names on stdin — the helper `git merge` uses."
  };

  D.column = {
    say: "Formats lines of text into columns (and fills the screen) — a display helper."
  };

  D.stripspace = {
    say: "Cleans up whitespace and blank lines in a message on stdin — the helper commit uses."
  };

  /* ---------- history admin & servers ---------- */

  D["filter-branch"] = {
    say: "Rewrites history by running a filter over every commit — powerful, slow, and easy to get wrong.",
    args: ["the commits to rewrite — default is `HEAD`"],
    flags: [
      { names: ["--tree-filter"], takesValue: true, valueName: "cmd", tone: "note", say: "Runs that command on the checked-out tree of every commit, then re-commits it." },
      { names: ["--index-filter"], takesValue: true, valueName: "cmd", tone: "note", say: "Like `--tree-filter` but only over the index — much faster." },
      { names: ["--msg-filter"], takesValue: true, valueName: "cmd", say: "Rewrites each commit message with that command." },
      { names: ["--subdirectory-filter"], takesValue: true, valueName: "dir", say: "Keeps only that folder, making it the new root." },
      { names: ["--all"], say: "Rewrites every branch and tag." },
      { names: ["-f", "--force"], tone: "note", say: "Starts over even if a backup refs/original/ already exists from a prior run." },
      { names: ["--prune-empty"], say: "Drops commits that end up changing nothing." },
      { names: ["--tag-name-filter"], takesValue: true, valueName: "cmd", say: "Rewrites tag names with that command." }
    ]
  };

  D["commit-graph"] = {
    say: "Writes or checks the commit-graph file — it makes walking history faster.",
    args: ["an action — `write` or `verify` — default writes the file"]
  };

  D["multi-pack-index"] = {
    say: "Writes or checks the multi-pack index — a speed-up when you have many pack files.",
    args: ["an action — `write`, `verify`, `expire` — default writes it"]
  };

  D.repack = {
    say: "Packs loose objects into pack files and removes the loose copies.",
    flags: [
      { names: ["-a", "--all"], say: "Packs every reachable object (and removes the loose copies)." },
      { names: ["-d"], say: "Removes redundant packs that are no longer needed." },
      { names: ["-f"], say: "Passes `--no-reuse-delta` to pack-objects — recomputes deltas." },
      { names: ["--cruft"], say: "Packs unreachable objects into a cruft pack." }
    ]
  };

  D.prune = {
    say: "Deletes unreachable objects from the object database — the objects are gone once pruned.",
    flags: [
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be pruned, without pruning." },
      { names: ["--expire"], takesValue: true, valueName: "date", tone: "note", say: "Only prunes objects older than that date — default is 2 weeks ago." },
      { names: ["-v", "--verbose"], say: "Lists each object it prunes." }
    ]
  };

  D["prune-packed"] = {
    say: "Removes loose objects that are already in a pack file.",
    flags: [
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be removed, without removing it." }
    ]
  };

  D["pack-refs"] = {
    say: "Packs branches and tags into one file so lookups are faster.",
    flags: [
      { names: ["--all"], say: "Also packs tags and other refs (not just branches)." },
      { names: ["--prune"], say: "Removes the loose ref files that were packed." }
    ]
  };

  D["pack-objects"] = {
    say: "Turns objects on stdin into a pack file and prints its name — the engine behind push and gc."
  };

  D["pack-redundant"] = {
    say: "Finds pack files whose objects are all in other packs, so they can be removed."
  };

  D["index-pack"] = {
    say: "Builds an `.idx` index file for a pack you already have."
  };

  D["unpack-objects"] = {
    say: "Unpacks the pack on stdin back into loose objects."
  };

  D["verify-pack"] = {
    say: "Checks a pack file and lists the objects in it.",
    flags: [
      { names: ["-v", "--verbose"], say: "Shows every object in the pack and its size." },
      { names: ["-s", "--stat-only"], say: "Shows only the histogram, not the list." }
    ]
  };

  D["count-objects"] = {
    say: "Counts loose objects and the space they take.",
    flags: [
      { names: ["-v", "--verbose"], say: "Also shows the size of the packs and more detail." }
    ]
  };

  D["update-server-info"] = {
    say: "Refreshes the extra files that dumb HTTP clients need to see the repository."
  };

  D["instaweb"] = {
    say: "Starts a temporary web server so you can browse the repo in gitweb."
  };

  D.gitweb = {
    say: "Serves a web view of the repository — usually run behind a web server."
  };

  D.gitk = {
    say: "Opens the Git history browser (a Tk window)."
  };

  D.gui = {
    say: "Opens the Git GUI — a window for staging, committing and resolving conflicts.",
    flags: [
      { names: ["-v", "--version"], say: "Prints the version and exits." }
    ]
  };

  D.citool = {
    say: "Opens the graphical commit dialog — a thin wrapper around `git gui`."
  };

  D.daemon = {
    say: "Serves repositories over the git protocol on port 9418 — a simple, unauthenticated server.",
    flags: [
      { names: ["--base-path"], takesValue: true, valueName: "path", say: "Serves repositories relative to that folder." },
      { names: ["--export-all"], say: "Serves every repository under the base path." },
      { names: ["--reuseaddr"], say: "Lets the port be reused right away after a restart." }
    ]
  };

  D.svn = {
    say: "Bridges git and Subversion: clone, fetch, commit, rebase or dcommit against an SVN repository.",
    args: ["a Subversion action — `clone`, `fetch`, `init`, `dcommit`, `rebase`, `log` — then the SVN URL or path"]
  };

  D.p4 = {
    say: "Imports from or submits to Perforce — the bridge to a Perforce depot."
  };

  D.archimport = {
    say: "Imports a GNU Arch repository into Git (an old bridge)."
  };

  D.cvsexportcommit = {
    say: "Exports a single git commit to a CVS checkout."
  };

  D.cvsimport = {
    say: "Imports a CVS repository into Git."
  };

  D.cvsserver = {
    say: "Runs a CVS server that stands in front of a git repository — old CVS clients can still connect."
  };

  /* ---------- syncing plumbing ---------- */

  D["fetch-pack"] = {
    say: "Downloads missing objects from another repository — the receiving half of fetch."
  };

  D["send-pack"] = {
    say: "Pushes objects to a server — the sending half of push."
  };

  D["receive-pack"] = {
    say: "Receives objects pushed into a repository — the other side of push."
  };

  D["upload-pack"] = {
    say: "Sends objects to a fetching client — the other side of fetch."
  };

  D["upload-archive"] = {
    say: "Sends an archive back to `git archive` — the other side of `git archive --remote`."
  };

  D["http-backend"] = {
    say: "The server side of smart HTTP — run by a web server to serve git repositories."
  };

  D["http-fetch"] = {
    say: "Downloads from a remote over HTTP (the old dumb HTTP way)."
  };

  D["http-push"] = {
    say: "Pushes over HTTP with WebDAV (the old dumb HTTP way)."
  };

  D.shell = {
    say: "The restricted login shell for SSH access — it allows only git commands."
  };

  D["sh-i18n"] = {
    say: "Git's internal shell setup for translated messages (used by git's shell scripts)."
  };

  D["sh-setup"] = {
    say: "Common shell setup code that git's shell scripts source (internal)."
  };

  /* ---------- plumbing: objects & trees ---------- */

  D["cat-file"] = {
    say: "Shows the type or contents of any object by name — plumbing for scripts.",
    args: ["the object name (SHA or ref), or a type with the object"],
    flags: [
      { names: ["-t"], say: "Prints only the object's type." },
      { names: ["-s"], say: "Prints only the object's size." },
      { names: ["-e"], say: "Fails unless the object exists (prints nothing)." },
      { names: ["-p"], say: "Pretty-prints the object's contents (the default for a single object)." },
      { names: ["--batch"], say: "Reads objects on stdin and prints their contents." },
      { names: ["--batch-check"], say: "Reads objects on stdin and prints type and size." }
    ]
  };

  D["commit-tree"] = {
    say: "Makes a commit object from a tree, a message and parent commits — plumbing for commit.",
    args: ["the tree to commit", "-p <parent> for each parent, then -m <message> on stdin"]
  };

  D["hash-object"] = {
    say: "Computes the object ID for a file's contents — plumbing.",
    args: ["the file to hash — default is stdin"],
    flags: [
      { names: ["-w"], tone: "note", say: "Also writes the object into the database." },
      { names: ["--stdin"], say: "Hashes standard input instead of a file." },
      { names: ["--path"], takesValue: true, valueName: "file", say: "Uses that file's name for the object (for filters)." },
      { names: ["-t"], takesValue: true, valueName: "type", say: "Hashes as that type (e.g. `commit`)." }
    ]
  };

  D.mktree = {
    say: "Builds a tree object from `ls-tree` text on stdin — plumbing."
  };

  D.mktag = {
    say: "Makes a tag object from text on stdin (with stricter checks than update-ref)."
  };

  D["read-tree"] = {
    say: "Reads a tree into the index — the plumbing step under checkout and reset.",
    flags: [
      { names: ["-m"], say: "Merges the tree into the index (keeps unstaged changes)." },
      { names: ["-u"], say: "Also updates the working tree files." },
      { names: ["--reset"], tone: "note", say: "Throws away the index's current entries instead of complaining." }
    ]
  };

  D["write-tree"] = {
    say: "Writes the current index as a tree object and prints its SHA — plumbing."
  };

  D["update-index"] = {
    say: "Updates the index directly — the plumbing behind add.",
    args: ["the paths to update"],
    flags: [
      { names: ["--add"], say: "Adds new paths to the index." },
      { names: ["--remove"], say: "Removes paths that aren't on disk." },
      { names: ["--chmod"], takesValue: true, valueName: "mode", say: "Sets the executable bit, e.g. `+x`." },
      { names: ["--cacheinfo"], takesValue: true, valueName: "info", say: "Puts a blob in the index at a path without a file on disk." },
      { names: ["--assume-unchanged"], say: "Tells git to ignore changes in the file." },
      { names: ["--skip-worktree"], say: "Hides local changes to the file from git." }
    ]
  };

  D["checkout-index"] = {
    say: "Copies files from the index into the working tree — the plumbing under checkout.",
    flags: [
      { names: ["-a", "--all"], say: "Checks out every file in the index." },
      { names: ["-f", "--force"], tone: "note", say: "Overwrites files that already exist." },
      { names: ["-u", "--index"], say: "Also updates the stat information in the index." }
    ]
  };

  D["update-ref"] = {
    say: "Sets or deletes a ref directly — plumbing.",
    args: ["the ref (e.g. `refs/heads/main`) and the commit it should point at"],
    flags: [
      { names: ["-d", "--delete"], say: "Deletes the ref." },
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "The reason recorded in the reflog." },
      { names: ["--no-deref"], say: "Updates the symbolic ref itself instead of what it points at." },
      { names: ["--stdin"], say: "Reads the updates from standard input." }
    ]
  };

  D["symbolic-ref"] = {
    say: "Reads or writes what a symbolic ref points at — e.g. HEAD → refs/heads/main.",
    args: ["the symbolic ref, and the ref it should point at"],
    flags: [
      { names: ["--short"], say: "Prints the short name (e.g. `main`, not `refs/heads/main`)." },
      { names: ["-d", "--delete"], say: "Deletes the symbolic ref." }
    ]
  };

  D["show-ref"] = {
    say: "Lists the refs with their SHAs — branches, tags and remote refs.",
    args: ["the refs to look for — default is all of them"],
    flags: [
      { names: ["--heads"], say: "Lists only branches (`refs/heads/`)." },
      { names: ["--tags"], say: "Lists only tags (`refs/tags/`)." },
      { names: ["--head"], say: "Also lists HEAD." },
      { names: ["-d", "--dereference"], say: "Also shows the commit a tag points at." },
      { names: ["-s", "--hash"], say: "Prints only the SHA, not the ref name." },
      { names: ["--verify"], say: "Fails unless the ref exists." },
      { names: ["--exists"], say: "Succeeds if the ref exists, without printing." },
      { names: ["--abbrev"], takesValue: true, valueName: "n", say: "Abbreviates the SHA to that many digits." }
    ]
  };

  D["for-each-ref"] = {
    say: "Runs a format over every ref — the way scripts list branches and tags.",
    flags: [
      { names: ["--format"], takesValue: true, valueName: "format", say: "The output for each ref, e.g. `%(refname:short) %(objectname:short)`." },
      { names: ["--count"], takesValue: true, valueName: "n", say: "Shows at most that many refs." },
      { names: ["--sort"], takesValue: true, valueName: "key", say: "Sorts the refs by that key, e.g. `-committerdate`." },
      { names: ["--contains"], takesValue: true, valueName: "commit", say: "Only refs that contain that commit." },
      { names: ["--merged"], takesValue: true, valueName: "commit", say: "Only refs that are merged into that commit." },
      { names: ["--no-merged"], takesValue: true, valueName: "commit", say: "Only refs not merged into that commit." },
      { names: ["--points-at"], takesValue: true, valueName: "object", say: "Only refs pointing at that object." },
      { names: ["--shell"], say: "Quotes the output for a shell." },
      { names: ["--perl"], say: "Quotes the output for Perl." },
      { names: ["--python"], say: "Quotes the output for Python." }
    ]
  };

  D["for-each-repo"] = {
    say: "Runs the given git command in every repository listed in a config value.",
    args: ["--config=<key> names the list", "the git command to run — after `--`"]
  };

  D["rev-list"] = {
    say: "Lists commit IDs by range, newest first — the plumbing behind log.",
    args: ["the commits or range to list"],
    flags: [
      { names: ["--count"], say: "Prints only how many commits there are." },
      { names: ["--objects"], say: "Also lists the objects each commit touches." },
      { names: ["--all"], say: "Lists commits from every ref." },
      { names: ["--reverse"], say: "Oldest first." },
      { names: ["--max-count"], takesValue: true, valueName: "n", say: "Shows at most that many commits." },
      { names: ["--no-merges"], say: "Hides merge commits." },
      { names: ["--merges"], say: "Shows only merge commits." },
      { names: ["--first-parent"], say: "Follows only the first parent." }
    ]
  };

  D["diff-tree"] = {
    say: "Compares the trees of two commits (or one commit with its parents) — plumbing.",
    args: ["the commits to compare"],
    flags: [
      { names: ["-r"], say: "Recurses into folders." },
      { names: ["-p"], say: "Shows the patch (the diff)." },
      { names: ["--stat"], say: "Shows a summary of the changed files." },
      { names: ["--name-only"], say: "Shows only the file names." }
    ]
  };

  D["diff-index"] = {
    say: "Compares a tree or commit with the index or working tree — plumbing."
  };

  D["diff-files"] = {
    say: "Compares the working tree with the index — the plumbing behind `git diff`."
  };

  D["diff-pairs"] = {
    say: "Compares pairs of blobs by content and mode — plumbing."
  };

  D["merge-base"] = {
    say: "Finds the best common ancestor of two commits.",
    args: ["the commits to compare"],
    flags: [
      { names: ["--all"], say: "Shows every common ancestor, not just the best one." },
      { names: ["--is-ancestor"], say: "Exits 0 if the first commit is an ancestor of the second." },
      { names: ["--fork-point"], say: "Uses the reflog to find where your branch left the upstream." }
    ]
  };

  D["merge-file"] = {
    say: "Three-way merges three files — the engine behind merge conflicts.",
    args: ["<current> <base> <other>"],
    flags: [
      { names: ["-p", "--stdout"], say: "Prints the merged result instead of writing the current file." },
      { names: ["--ours"], say: "Resolves conflicts by keeping your side." },
      { names: ["--theirs"], say: "Resolves conflicts by keeping the other side." },
      { names: ["--union"], say: "Resolves conflicts by keeping both sides' lines." },
      { names: ["-L"], takesValue: true, valueName: "label", say: "Names one of the three files in conflict markers." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D["merge-tree"] = {
    say: "Shows what a merge would produce without touching your index or files — a conflict preview."
  };

  D["merge-index"] = {
    say: "Runs a merge program for files that need merging — plumbing."
  };

  D["merge-one-file"] = {
    say: "The helper `git merge-index` uses to merge a single file."
  };

  /* ---------- looking around: helpers & plumbing ---------- */

  D["ls-files"] = {
    say: "Lists the files git tracks (the index) — plumbing, and handy for scripts.",
    args: ["the paths to list — default is the whole tree"],
    flags: [
      { names: ["-o", "--others"], say: "Also lists untracked files." },
      { names: ["-i", "--ignored"], say: "Also lists ignored files." },
      { names: ["-c", "--cached"], say: "Lists tracked files (the default)." },
      { names: ["-d", "--deleted"], say: "Lists files that are gone from disk." },
      { names: ["-m", "--modified"], say: "Lists files whose contents changed." },
      { names: ["-u", "--unmerged"], say: "Lists files with merge conflicts." },
      { names: ["-s", "--stage"], say: "Shows the mode and SHA for each file." },
      { names: ["--exclude-standard"], say: "Uses your usual ignore rules." }
    ]
  };

  D["ls-tree"] = {
    say: "Lists the contents of a tree (a commit's files and folders)",
    args: ["the commit or tree to read"],
    flags: [
      { names: ["-r"], say: "Recurses into folders." },
      { names: ["--name-only"], say: "Shows only the file names." },
      { names: ["-l", "--long"], say: "Shows the size of each file." },
      { names: ["-d"], say: "Shows only the folders." }
    ]
  };

  D["ls-remote"] = {
    say: "Lists the refs and SHAs on a remote — without fetching anything.",
    args: ["the remote (or URL)", "the refs to look for — default is all of them"],
    flags: [
      { names: ["--heads"], say: "Lists only branches." },
      { names: ["--tags"], say: "Lists only tags." },
      { names: ["-h"], say: "Shows the refs on the remote, heads and tags (with `--heads` only heads)." },
      { names: ["--exit-code"], say: "Exits 2 if no refs match." },
      { names: ["--sort"], takesValue: true, valueName: "key", say: "Sorts the listing, e.g. `-version:refname`." }
    ]
  };

  D["name-rev"] = {
    say: "Names a commit by the nearest branch or tag — e.g. `main~2`."
  };

  D["verify-commit"] = {
    say: "Checks the GPG signature on a commit.",
    args: ["the commit to check"]
  };

  D["verify-tag"] = {
    say: "Checks the GPG signature on a tag.",
    args: ["the tag to check"]
  };

  D["show-branch"] = {
    say: "Shows branches and their commits side by side — an old comparison view."
  };

  D["show-index"] = {
    say: "Reads a pack's `.idx` file and prints each object's SHA and position — plumbing."
  };

  D["get-tar-commit-id"] = {
    say: "Reads the commit ID that `git archive` wrote into a tar file (from stdin)."
  };

  D["unpack-file"] = {
    say: "Writes a blob to a temporary file and prints its name — plumbing."
  };

  D["check-attr"] = {
    say: "Prints which gitattributes apply to paths, and their values.",
    args: ["the attribute to look at", "the paths to check"]
  };

  D["check-ignore"] = {
    say: "Shows which .gitignore rule is hiding a path — why git ignores it.",
    args: ["the paths to check"],
    flags: [
      { names: ["-v", "--verbose"], say: "Also shows the matching pattern and which file it came from." }
    ]
  };

  D["check-mailmap"] = {
    say: "Shows the full name and email that a contact resolves to (from .mailmap)."
  };

  D["check-ref-format"] = {
    say: "Checks whether a name is a valid ref name (a branch, a tag).",
    args: ["the ref name to check"]
  };

  D["interpret-trailers"] = {
    say: "Adds or parses trailers like `Signed-off-by:` at the end of commit messages.",
    flags: [
      { names: ["--trailer"], takesValue: true, valueName: "key=value", say: "Adds that trailer, e.g. `Reviewed-by=Ada`." },
      { names: ["--in-place"], say: "Edits the file in place." },
      { names: ["--parse"], say: "Prints only the trailers it found." }
    ]
  };

  D.hook = {
    say: "Runs a git hook by name — e.g. `git hook run pre-commit`.",
    args: ["an action — `run` or `list` — then the hook's name"]
  };

  D["credential"] = {
    say: "Reads or writes a password in git's credential format — what credential helpers speak to."
  };

  D["credential-cache"] = {
    say: "Remembers passwords in memory for a while so you don't retype them. `git credential-cache exit` forgets them."
  };

  D["credential-store"] = {
    say: "Saves passwords in plain text in a file on disk — convenient, but readable by anyone who has your files."
  };

  D["remote-http"] = {
    say: "The remote helper git uses for http:// URLs — it spawns http-fetch and http-push."
  };

  D["remote-https"] = {
    say: "The remote helper git uses for https:// URLs."
  };

  D["remote-ftp"] = {
    say: "The remote helper git uses for ftp:// URLs (old dumb protocol)."
  };

  D["remote-ftps"] = {
    say: "The remote helper git uses for ftps:// URLs."
  };

  D["remote-ext"] = {
    say: "The remote helper git uses for ext:: URLs — it runs a command to move objects."
  };

  D["remote-fd"] = {
    say: "Reads a remote from a file descriptor — plumbing for scripts."
  };

  /* ---------- newer (2.4x–2.5x) ---------- */

  D.backfill = {
    say: "Downloads the missing objects of a partial clone, so it works offline.",
    flags: [
      { names: ["--sparse"], say: "Only downloads the objects for your sparse-checkout paths." }
    ]
  };

  D.history = {
    say: "Experimental: rewrites history with a command — a safer, faster replacement for filter-branch."
  };

  D.replay = {
    say: "Experimental: replays commits onto a new base — works with bare repositories too."
  };

  D.refs = {
    say: "Lets you list or examine refs through git's reference backend.",
    args: ["an action — `list` or `verify` — and the refs to look at"]
  };

  D.repo = {
    say: "Shows information about the repository: its root, object format and more."
  };

  D["format-rev"] = {
    say: "Experimental: formats a revision name on demand."
  };

  D["last-modified"] = {
    say: "Experimental: shows when files were last modified."
  };

  D.annotate = {
    say: "Shows what commit and author last changed each line of a file — an older spelling of `git blame`."
  };

  /* ---------- the rest of the manual's command list ---------- */

  D.mergetool = {
    say: "Opens your merge tool on each conflicted file — run after a merge stops on conflicts.",
    args: ["the files to resolve — default is every conflicted file"],
    flags: [
      { names: ["--tool"], takesValue: true, valueName: "tool", say: "Uses that merge tool, e.g. `vimdiff` or `meld`." },
      { names: ["--tool-help"], tone: "good", say: "Lists the merge tools available on this machine." },
      { names: ["--no-prompt"], say: "Don't ask before launching each tool." }
    ]
  };

  D.rerere = {
    say: "Reuses recorded conflict resolutions — so you don't resolve the same conflict twice.",
    args: ["an action — `status`, `diff`, `remaining`, `forget`, `gc` — default is `status`"],
    flags: [
      { names: ["--status"], say: "Shows the files with conflicts waiting." },
      { names: ["--diff"], say: "Shows the recorded resolutions that are still unresolved." },
      { names: ["--remaining"], say: "Shows the conflict hunks not resolved yet." }
    ]
  };

  D["range-diff"] = {
    say: "Compares two versions of a patch series — e.g. a branch before and after review.",
    args: ["the old range, then the new range — e.g. `git range-diff main..old main..new`"]
  };

  D["sparse-checkout"] = {
    say: "Limits your working tree to a set of folders — in a huge repo, you only see the parts you work on.",
    args: ["an action — `init`, `set`, `add`, `list`, `reapply`, `disable` — then the folders"],
    flags: [
      { names: ["--cone"], say: "Uses cone mode: you name folders, not file patterns (the default)." },
      { names: ["--no-cone"], say: "Uses the old pattern mode." },
      { names: ["--stdin"], say: "Reads the patterns from standard input." }
    ]
  };

  D.replace = {
    say: "Makes one object stand in for another without rewriting history — git says \"replaced\" when it swaps them in.",
    args: ["the object to change, then its replacement"],
    flags: [
      { names: ["--graft"], say: "Grafts new parent commits onto a commit (rewrites its history)." },
      { names: ["--list"], tone: "good", say: "Shows the replacements you've made." },
      { names: ["-d", "--delete"], say: "Removes a replacement." },
      { names: ["--edit"], say: "Edits a replacement (its parents, message or author)." },
      { names: ["--format"], takesValue: true, valueName: "format", say: "Shows replacements in that format." }
    ]
  };

  D.scalar = {
    say: "Manages huge repositories — sets up the caches and settings that make them usable.",
    args: ["an action — `clone`, `register`, `unregister`, `list`, `reconfigure`, `run` — then the repo"]
  };

  D.maintenance = {
    say: "Runs scheduled upkeep (gc, commit-graph, prefetch…) — `git maintenance run --task=gc` for one job.",
    args: ["an action — `start`, `run`, `register`, `stop`"],
    flags: [
      { names: ["--task"], takesValue: true, valueName: "task", say: "Runs that one job, e.g. `gc` or `commit-graph`." },
      { names: ["--auto"], say: "Only runs the jobs that look due." },
      { names: ["--quiet"], say: "Says less." }
    ]
  };

  D.difftool = {
    say: "Opens each changed file in your diff tool.",
    args: ["the commits to compare — default is working tree vs index"],
    flags: [
      { names: ["--tool"], takesValue: true, valueName: "tool", say: "Uses that diff tool." },
      { names: ["--tool-help"], tone: "good", say: "Lists the diff tools available on this machine." },
      { names: ["-y", "--no-prompt"], say: "Don't ask before launching each tool." },
      { names: ["--staged"], say: "Compares what's staged with HEAD." }
    ]
  };

  D["url-parse"] = {
    say: "Reads a git URL and prints its parts as a shell script (for scripts).",
    args: ["the URL to split"]
  };

  /* ---------- area groups for the index page ---------- */

  D._groups = {
    'Rewrite history': ['commit', 'reset', 'rebase', 'merge', 'cherry-pick', 'revert', 'branch', 'tag', 'stash'],
    'Talk to a remote': ['push', 'pull', 'fetch', 'clone', 'remote', 'submodule'],
    'Files & branches': ['checkout', 'restore', 'switch', 'add', 'rm', 'mv', 'clean', 'apply', 'worktree', 'init'],
    'Looking around': ['log', 'diff', 'show', 'status', 'blame', 'grep', 'reflog', 'bisect', 'config', 'gc', 'fsck', 'help', 'describe', 'shortlog', 'rev-parse', 'archive'],
    'Patches & email': ['am', 'format-patch', 'send-email', 'request-pull', 'imap-send', 'mailinfo', 'mailsplit', 'quiltimport', 'cherry', 'patch-id', 'notes'],
    'Admin, servers & plumbing': [
      'annotate', 'archimport', 'backfill', 'bugreport', 'bundle', 'cat-file', 'check-attr',
      'check-ignore', 'check-mailmap', 'check-ref-format', 'checkout-index', 'citool', 'column',
      'commit-graph', 'commit-tree', 'count-objects', 'credential', 'credential-cache',
      'credential-store', 'cvsexportcommit', 'cvsimport', 'cvsserver', 'daemon', 'diagnose',
      'diff-files', 'diff-index', 'diff-pairs', 'diff-tree', 'difftool', 'fast-export',
      'fast-import', 'fetch-pack', 'filter-branch', 'fmt-merge-msg', 'for-each-ref',
      'for-each-repo', 'format-rev', 'get-tar-commit-id', 'gitk', 'gitweb', 'gui',
      'hash-object', 'history', 'hook', 'http-backend', 'http-fetch', 'http-push',
      'index-pack', 'instaweb', 'interpret-trailers', 'last-modified', 'ls-files', 'ls-remote',
      'ls-tree', 'maintenance', 'merge-base', 'merge-file', 'merge-index', 'merge-one-file',
      'merge-tree', 'mergetool', 'mktag', 'mktree', 'multi-pack-index', 'name-rev',
      'pack-objects', 'pack-redundant', 'pack-refs', 'p4', 'prune', 'prune-packed',
      'range-diff', 'read-tree', 'receive-pack', 'refs', 'remote-ext', 'remote-fd',
      'remote-ftp', 'remote-ftps', 'remote-http', 'remote-https', 'replay', 'repo', 'repack',
      'replace', 'rerere', 'rev-list', 'scalar', 'send-pack', 'sh-i18n', 'sh-setup', 'shell',
      'show-branch', 'show-index', 'show-ref', 'sparse-checkout', 'stripspace', 'svn',
      'symbolic-ref', 'unpack-file', 'unpack-objects', 'update-index', 'update-ref',
      'update-server-info', 'upload-archive', 'upload-pack', 'url-parse', 'var',
      'verify-commit', 'verify-pack', 'verify-tag', 'version', 'web--browse', 'whatchanged',
      'write-tree'
    ]
  };

})(typeof window !== 'undefined' ? window : this);
