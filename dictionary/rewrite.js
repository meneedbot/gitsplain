/* gitsplain — dictionary/rewrite.js
 * Words for the commands that rewrite history or move branches around:
 * commit, reset, rebase, merge, cherry-pick, revert, branch, tag, stash.
 */
(function (root) {
  'use strict';
  var D = root.DICT = root.DICT || {};

  D.commit = {
    say: "Records what's staged in the index as a new commit.",
    args: ["a path to commit on its own — other staged changes wait for the next commit"],
    flags: [
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "The commit message. Without it, git opens your editor." },
      { names: ["-a", "--all"], say: "Stages every tracked file you've modified, then commits them. New files are not included." },
      { names: ["--amend"], tone: "bad", say: "Replaces the last commit instead of adding a new one, with a new SHA. Don't amend commits you've already pushed unless you plan to force-push." },
      { names: ["--no-verify", "-n"], say: "Skips the pre-commit and commit-msg hooks." },
      { names: ["--allow-empty"], say: "Creates a commit even if nothing changed." },
      { names: ["--allow-empty-message"], say: "Allows a commit with an empty message." },
      { names: ["--fixup"], takesValue: true, valueName: "commit", tone: "bad", say: "Makes a `fixup!` commit for that commit, for `git rebase -i --autosquash` to fold in later." },
      { names: ["--squash"], takesValue: true, valueName: "commit", tone: "bad", say: "Like `--fixup`, but keeps the message to combine it with the target's." },
      { names: ["--reset-author"], say: "With `--amend`, makes the commit yours now (author and date change)." },
      { names: ["--no-edit"], say: "Reuses the existing message instead of opening the editor. Usually with `--amend`." },
      { names: ["-F", "--file"], takesValue: true, valueName: "file", say: "Reads the message from a file." },
      { names: ["-C", "--reuse-message"], takesValue: true, valueName: "commit", say: "Reuses that commit's message and authorship, without opening the editor." },
      { names: ["-c", "--reedit-message"], takesValue: true, valueName: "commit", say: "Starts from that commit's message and authorship, but opens the editor." },
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks interactively — commit only what you choose." },
      { names: ["-s", "--signoff"], say: "Adds a Signed-off-by line at the end of the message." },
      { names: ["--author"], takesValue: true, valueName: "author", say: "Overrides the author (Name <email>)." },
      { names: ["--date"], takesValue: true, valueName: "date", say: "Overrides the author date." },
      { names: ["--dry-run"], tone: "good", say: "Shows what would be committed, without committing." },
      { names: ["-v", "--verbose"], say: "Shows the diff in the editor when writing the message." }
    ]
  };

  D.reset = {
    say: "Moves the current branch (and optionally the index and working tree) to another commit.",
    args: ["the commit or ref to move to — `HEAD~1` is the previous commit"],
    flags: [
      { names: ["--hard"], tone: "bad", say: "Moves the branch, empties the index to match, and overwrites the working tree. Uncommitted changes are gone." },
      { names: ["--soft"], tone: "good", say: "Moves only the branch. Every change stays staged — the gentle one." },
      { names: ["--mixed"], say: "The default: moves the branch and resets the index, but your changes stay in the working tree, unstaged." },
      { names: ["--merge"], say: "Like `--mixed`, but keeps uncommitted changes that don't overlap the paths being reset." },
      { names: ["--keep"], say: "Like `--hard`, but keeps uncommitted changes — aborts if they'd conflict." },
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks to reset interactively (unstaging part of a file)." },
      { names: ["-q", "--quiet"], say: "Says less." },
      { names: ["--pathspec-from-file"], takesValue: true, valueName: "file", say: "Reads the pathspec from a file." },
      { names: ["--"], say: "Everything after `--` is a path, not a ref." }
    ]
  };

  D.rebase = {
    say: "Replays your commits on top of another commit, rewriting them with new hashes.",
    args: ["the commit or branch to replay onto — default is the upstream branch"],
    flags: [
      { names: ["-i", "--interactive"], tone: "note", say: "Opens the todo list: reorder, reword, squash, drop or edit commits." },
      { names: ["--onto"], takesValue: true, valueName: "newbase", tone: "note", say: "Transplants only the commits after the upstream onto a new base." },
      { names: ["--continue"], say: "Resumes after you've resolved a conflict and staged the changes." },
      { names: ["--skip"], say: "Skips the current commit and carries on." },
      { names: ["--abort"], tone: "good", say: "Stops and puts everything back the way it was before the rebase started." },
      { names: ["--autosquash"], say: "With `-i`, folds `fixup!` and `squash!` commits into their targets automatically." },
      { names: ["-x", "--exec"], takesValue: true, valueName: "cmd", say: "Runs that shell command after every replayed commit — good for running tests on each." },
      { names: ["--autostash"], tone: "good", say: "Stashes uncommitted changes before starting and re-applies them after." },
      { names: ["-X", "--strategy-option"], takesValue: true, valueName: "option", say: "Passes an option to the merge machinery, e.g. `ours` or `theirs` to resolve conflicts silently." },
      { names: ["-s", "--strategy"], takesValue: true, valueName: "strategy", say: "Uses a different merge strategy." },
      { names: ["--root"], say: "Rebases from the very first commit instead of an upstream." },
      { names: ["--rebase-merges"], say: "Keeps the shape of merges among the rebased commits." },
      { names: ["--update-refs"], say: "Moves branches pointing into the rebased range along with it." },
      { names: ["--empty"], takesValue: true, valueName: "mode", say: "How to treat commits that become empty: `drop`, `keep` or `ask`." },
      { names: ["--no-verify"], say: "Skips the pre-rebase hook." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.merge = {
    say: "Joins another branch's history into the current one.",
    args: ["the branch or commit to merge in"],
    flags: [
      { names: ["--no-ff"], say: "Always creates a merge commit, even when a fast-forward would do." },
      { names: ["--ff-only"], tone: "good", say: "Merges only if it can fast-forward; refuses otherwise." },
      { names: ["--squash"], tone: "note", say: "Brings the changes without the merge relationship — you commit them yourself." },
      { names: ["--no-commit"], say: "Stages the merge and stops before committing it." },
      { names: ["--abort"], tone: "good", say: "Stops a conflicted merge and goes back to before it started." },
      { names: ["--continue"], say: "Resumes after you've resolved the conflicts." },
      { names: ["-X", "--strategy-option"], takesValue: true, valueName: "option", say: "Passes an option to the merge strategy, e.g. `ours` or `theirs` to resolve conflicts silently." },
      { names: ["-s", "--strategy"], takesValue: true, valueName: "strategy", say: "Uses a different merge strategy." },
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "Sets the merge commit message." },
      { names: ["-F", "--file"], takesValue: true, valueName: "file", say: "Reads the merge commit message from a file." },
      { names: ["--allow-unrelated-histories"], say: "Allows joining histories that share no common ancestor." },
      { names: ["--no-edit"], say: "Accepts the automatic merge message." },
      { names: ["--stat"], say: "Shows a diffstat when the merge completes." }
    ]
  };

  D["cherry-pick"] = {
    say: "Copies commits from elsewhere and applies them on top of your current branch, each as a new commit.",
    args: ["the commit or commits to copy"],
    flags: [
      { names: ["-n", "--no-commit"], say: "Applies the changes without committing — pick several, then make one commit." },
      { names: ["-x"], say: "Adds a line saying `(cherry picked from commit …)` to the message." },
      { names: ["-m", "--mainline"], takesValue: true, valueName: "parent", say: "For a merge commit, the parent number to treat as the mainline." },
      { names: ["--continue"], say: "Resumes after you've resolved a conflict." },
      { names: ["--skip"], say: "Skips the current commit and carries on." },
      { names: ["--abort"], tone: "good", say: "Stops and goes back to before the pick started." },
      { names: ["-e", "--edit"], say: "Opens the editor to change the commit message." },
      { names: ["-s", "--signoff"], say: "Adds a Signed-off-by line." },
      { names: ["--allow-empty"], say: "Keeps picks that end up changing nothing." }
    ]
  };

  D.revert = {
    say: "Creates a new commit that undoes the changes of another commit.",
    args: ["the commit (or commits) to undo"],
    flags: [
      { names: ["-m", "--mainline"], takesValue: true, valueName: "parent", say: "For a merge commit, the parent number to treat as the mainline." },
      { names: ["-n", "--no-commit"], say: "Applies the inverse without committing — review it first." },
      { names: ["--continue"], say: "Resumes after you've resolved a conflict." },
      { names: ["--skip"], say: "Skips the current commit and carries on." },
      { names: ["--abort"], tone: "good", say: "Stops and goes back to before the revert started." },
      { names: ["-e", "--edit"], say: "Opens the editor to change the revert message." },
      { names: ["--no-edit"], say: "Accepts the automatic message." },
      { names: ["-s", "--signoff"], say: "Adds a Signed-off-by line." }
    ]
  };

  D.branch = {
    say: "Lists, creates, renames or deletes branches.",
    args: ["the new branch's name, or 'nothing' to list branches"],
    flags: [
      { names: ["-a", "--all"], say: "Lists local and remote-tracking branches." },
      { names: ["-r", "--remotes"], say: "Lists remote-tracking branches only." },
      { names: ["-d", "--delete"], tone: "note", say: "Deletes the branch if it's merged." },
      { names: ["-D"], tone: "bad", say: "Force-deletes the branch even if it isn't merged." },
      { names: ["-f", "--force"], tone: "note", say: "Moves or creates the branch, resetting it to where you are." },
      { names: ["-m", "--move"], say: "Renames the branch." },
      { names: ["-M"], say: "Renames the branch and overwrites one that already has that name." },
      { names: ["-u", "--set-upstream-to"], takesValue: true, valueName: "upstream", say: "Sets the branch's upstream." },
      { names: ["--unset-upstream"], say: "Forgets the branch's upstream." },
      { names: ["--show-current"], tone: "good", say: "Prints the current branch's name." },
      { names: ["-l", "--list"], say: "Lists branches (optionally matching a pattern)." },
      { names: ["--contains"], takesValue: true, valueName: "commit", say: "Lists only the branches that contain that commit." },
      { names: ["--merged"], say: "Lists only the branches already merged into the current one." },
      { names: ["--no-merged"], say: "Lists only the branches not yet merged." },
      { names: ["-v", "--verbose"], say: "Lists branches with their last commit and tracking status." },
      { names: ["-t", "--track"], say: "Configures tracking with a remote branch when creating." }
    ]
  };

  D.tag = {
    say: "Lists, creates or deletes tags — friendly names for commits.",
    args: ["the tag's name (or a pattern), and the commit it points at"],
    flags: [
      { names: ["-a", "--annotate"], say: "Makes an annotated tag (a real object with a message) instead of a lightweight name." },
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "The tag's message — implies `-a`." },
      { names: ["-d", "--delete"], tone: "note", say: "Deletes the tag locally." },
      { names: ["-f", "--force"], tone: "bad", say: "Moves an existing tag to another commit." },
      { names: ["-l", "--list"], say: "Lists tags, optionally matching a pattern." },
      { names: ["-s", "--sign"], say: "Makes a GPG-signed tag." },
      { names: ["-u", "--local-user"], takesValue: true, valueName: "key", say: "The key to sign the tag with." },
      { names: ["--contains"], takesValue: true, valueName: "commit", say: "Lists only tags that contain that commit." },
      { names: ["--sort"], takesValue: true, valueName: "key", say: "Sorts the listing, e.g. `version:refname`." },
      { names: ["--verify"], say: "Checks that the tag exists, without printing its name." },
      { names: ["-n"], takesValue: true, valueName: "num", say: "In a listing, prints that many lines of the annotation." }
    ]
  };

  D.stash = {
    say: "Puts your uncommitted changes on a shelf, or takes them back off it.",
    args: ["a stash action — `push` (default), `list`, `show`, `pop`, `apply`, `drop`, `clear`, `branch` — then the stash entry like `stash@{1}`"],
    flags: [
      { names: ["-u", "--include-untracked"], say: "Also shelves untracked files (and cleans them from your tree)." },
      { names: ["-a", "--all"], say: "Also shelves ignored and untracked files." },
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks interactively to stash." },
      { names: ["-k", "--keep-index"], say: "Leaves changes you've already staged in place." },
      { names: ["--no-keep-index"], say: "Stashes everything, including staged changes." },
      { names: ["-S", "--staged"], say: "Stashes only what's staged." },
      { names: ["-m", "--message"], takesValue: true, valueName: "message", say: "Gives the stash entry a description." },
      { names: ["-q", "--quiet"], say: "Says less." },
      { names: ["--index"], say: "With `pop` or `apply`, also tries to restore the index." },
      { names: ["--only-untracked"], say: "With `show`, shows only the untracked files." },
      { names: ["--pathspec-from-file"], takesValue: true, valueName: "file", say: "With `push`, reads the paths from a file." },
      { names: ["--pathspec-file-nul"], say: "With `--pathspec-from-file`, separates paths with NUL." },
      { names: ["--"], say: "Everything after `--` is a path, not an action." }
    ]
  };

})(typeof window !== 'undefined' ? window : this);
