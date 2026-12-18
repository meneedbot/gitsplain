/* gitsplain — dictionary/files.js
 * Words for moving around your working tree and index: checkout, restore,
 * switch, add, rm, mv, clean, apply, worktree, init.
 */
(function (root) {
  'use strict';
  var D = root.DICT = root.DICT || {};

  D.checkout = {
    say: "Switches branches, or restores files from another commit — the same command does both, which is why it confuses people.",
    args: ["the branch (or commit) to switch to — or a file to restore", "the paths to restore (after `--`)"],
    flags: [
      { names: ["-b"], takesValue: true, valueName: "branch", tone: "good", say: "Creates a new branch and switches to it." },
      { names: ["-B"], takesValue: true, valueName: "branch", tone: "note", say: "Creates or resets that branch to where you are, then switches to it." },
      { names: ["--orphan"], takesValue: true, valueName: "branch", say: "Starts a new branch with no history — the next commit has no parent." },
      { names: ["-f", "--force"], tone: "bad", say: "Throws away local changes when switching branches." },
      { names: ["--ours"], say: "For a conflict, keeps your side of the file." },
      { names: ["--theirs"], say: "For a conflict, keeps the merged-in side of the file." },
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks to restore interactively." },
      { names: ["-t", "--track"], say: "Sets up tracking with a remote branch when creating." },
      { names: ["--detach"], say: "Switches to a commit without a branch (detached HEAD)." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.restore = {
    say: "Restores files in the working tree or the index — the clearer replacement for the file half of `git checkout`.",
    args: ["the paths to restore, or 'nothing' to restore the whole tree"],
    flags: [
      { names: ["-S", "--staged"], tone: "good", say: "Restores the index — unstages. The working-tree file keeps your changes." },
      { names: ["-W", "--worktree"], tone: "bad", say: "Restores working-tree files from the index or source — overwrites your edits." },
      { names: ["-s", "--source"], takesValue: true, valueName: "tree", say: "Takes the content from that commit or branch instead of the index." },
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks to restore interactively." },
      { names: ["--ours"], say: "For a conflict, restores your side of the file." },
      { names: ["--theirs"], say: "For a conflict, restores the merged-in side." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.switch = {
    say: "Switches branches — the narrower, safer replacement for the branch half of `git checkout`.",
    args: ["the branch to switch to — `-` goes back to the previous one"],
    flags: [
      { names: ["-c", "--create"], takesValue: true, valueName: "branch", tone: "good", say: "Creates a new branch and switches to it." },
      { names: ["-C", "--force-create"], takesValue: true, valueName: "branch", tone: "note", say: "Creates or resets that branch to where you are, then switches to it." },
      { names: ["--orphan"], takesValue: true, valueName: "branch", say: "Starts a new branch with no history." },
      { names: ["-d", "--detach"], say: "Switches to a commit without a branch (detached HEAD)." },
      { names: ["-f", "--force"], tone: "bad", say: "Throws away local changes when switching." },
      { names: ["--discard-changes"], tone: "bad", say: "Same as `--force`: throws away local changes." },
      { names: ["-t", "--track"], say: "Sets up tracking with a remote branch when creating." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.add = {
    say: "Stages changes — puts them in the index for the next commit.",
    args: ["the paths to stage — `.` is this folder and everything below it"],
    flags: [
      { names: ["-p", "--patch"], tone: "good", say: "Pick hunks interactively — commit only what you choose." },
      { names: ["-A", "--all"], say: "Stages everything, including deletions, across the whole repo (even from a subdirectory)." },
      { names: ["-u", "--update"], say: "Stages modified and deleted tracked files, but no new files." },
      { names: ["-i", "--interactive"], say: "Interactive mode: add, revert or stage hunks." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be staged, without staging it." },
      { names: ["-f", "--force"], say: "Adds ignored files too." },
      { names: ["-N", "--intent-to-add"], say: "Stages only the name — the file's contents can be added hunk by hunk later." },
      { names: ["-v", "--verbose"], say: "Shows the diff as it stages." },
      { names: ["--chmod"], takesValue: true, valueName: "mode", say: "Overrides the executable bit for the added files, e.g. `+x`." },
      { names: ["--ignore-removal"], say: "Stages only new and modified files, not deletions." }
    ]
  };

  D.rm = {
    say: "Deletes files and stages the deletion in one go.",
    args: ["the paths to remove"],
    flags: [
      { names: ["--cached"], tone: "note", say: "Stops tracking the file but keeps it on disk." },
      { names: ["-r"], say: "Removes directories recursively." },
      { names: ["-f", "--force"], tone: "bad", say: "Removes even files with local changes or staged content." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be removed, without removing it." },
      { names: ["--ignore-unmatch"], say: "Doesn't fail for paths that aren't tracked." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.mv = {
    say: "Moves or renames a file and stages the change.",
    args: ["the file to move", "the new name or place"],
    flags: [
      { names: ["-f", "--force"], say: "Overwrites the destination if it exists." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would happen, without moving anything." },
      { names: ["-k"], say: "Keeps going if the destination is a file that already exists." },
      { names: ["-v", "--verbose"], say: "Says more." }
    ]
  };

  D.clean = {
    say: "Deletes untracked files — things git has never known about.",
    args: ["the paths to clean — default is everywhere"],
    flags: [
      { names: ["-f", "--force"], tone: "bad", say: "Actually deletes (without it, or a dry run, git clean does nothing by default)." },
      { names: ["-d"], tone: "note", say: "Also removes untracked directories." },
      { names: ["-x"], tone: "bad", say: "Also deletes ignored files — build output, `node_modules`, your `.env` if it's ignored." },
      { names: ["-X"], say: "Deletes only ignored files, leaving other untracked files alone." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Lists what would be deleted, without deleting it." },
      { names: ["-i", "--interactive"], tone: "good", say: "Lets you pick item by item." },
      { names: ["-e", "--exclude"], takesValue: true, valueName: "pattern", say: "Adds an ignore pattern on top of your usual ignore rules." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.apply = {
    say: "Applies a patch file to your working tree.",
    args: ["the patch file to apply"],
    flags: [
      { names: ["--check"], tone: "good", say: "Checks whether the patch would apply, without changing anything." },
      { names: ["-R", "--reverse"], say: "Applies the patch backwards, undoing it." },
      { names: ["--3way"], tone: "note", say: "Falls back to a 3-way merge when the patch doesn't fit — may leave conflict markers." },
      { names: ["--index"], say: "Also applies the patch to the index, so the change is staged." },
      { names: ["--stat"], say: "Shows a diffstat instead of applying." },
      { names: ["-p"], takesValue: true, valueName: "n", say: "Strips that many leading path components." },
      { names: ["--directory"], takesValue: true, valueName: "root", say: "Prepends that root to all the paths." },
      { names: ["--exclude"], takesValue: true, valueName: "pattern", say: "Skips the files matching that pattern." },
      { names: ["-v", "--verbose"], say: "Says more." }
    ]
  };

  D.worktree = {
    say: "Manages extra working trees — separate folders checking out other branches of the same repo.",
    args: ["an action — `add`, `list`, `remove`, `prune`, `lock` — then a path and a commit or branch where needed"],
    flags: [
      { names: ["-f", "--force"], tone: "note", say: "Forces the action — e.g. remove a worktree that has local changes, or add a branch that's already checked out." },
      { names: ["-d", "--detach"], say: "With `add`, checks out a commit without a branch." },
      { names: ["-b"], takesValue: true, valueName: "branch", say: "With `add`, creates a new branch for the worktree." },
      { names: ["-B"], takesValue: true, valueName: "branch", say: "With `add`, creates or resets the branch for the worktree." },
      { names: ["--orphan"], takesValue: true, valueName: "branch", say: "With `add`, starts a new branch with no history." },
      { names: ["--locked"], say: "Locks the worktree so it can't be removed or pruned without reasons." },
      { names: ["--reason"], takesValue: true, valueName: "text", say: "Why the worktree is locked." },
      { names: ["-n", "--dry-run"], tone: "good", say: "With `prune` or `remove`, shows what would happen." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.init = {
    say: "Starts a new, empty repository — creates the `.git` folder in the current directory.",
    args: ["the folder to initialise — default is the current one"],
    flags: [
      { names: ["-b", "--initial-branch"], takesValue: true, valueName: "branch", say: "Names the first branch instead of defaulting to git's default." },
      { names: ["--bare"], say: "Makes a bare repository: no working tree, no files to edit." },
      { names: ["--template"], takesValue: true, valueName: "dir", say: "Uses that folder's templates for the new repo." },
      { names: ["--shared"], say: "Shares permissions with a group." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

})(typeof window !== 'undefined' ? window : this);
