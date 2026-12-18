/* gitsplain — dictionary/remote.js
 * Words for talking to other copies of the repo: push, pull, fetch, clone,
 * remote, submodule.
 */
(function (root) {
  'use strict';
  var D = root.DICT = root.DICT || {};

  D.push = {
    say: "Uploads your commits to a remote branch and moves that branch to match.",
    args: ["the remote to push to — `origin` is usually your copy on the server", "the branch or refspec to update — default is the current branch"],
    flags: [
      { names: ["-u", "--set-upstream"], tone: "good", say: "Remembers the upstream branch, so later `git push` and `git pull` need no arguments." },
      { names: ["-f", "--force"], tone: "bad", say: "Overwrites the remote branch even if it has commits you don't have." },
      { names: ["--force-with-lease"], tone: "good", say: "Like `--force`, but refuses if the remote moved since you last fetched." },
      { names: ["--force-if-includes"], say: "With `--force-with-lease`, also checks that your branch includes what you last saw on the remote." },
      { names: ["-d", "--delete"], tone: "bad", say: "Deletes the branch from the remote." },
      { names: ["--tags"], say: "Pushes every tag, old ones included." },
      { names: ["--follow-tags"], tone: "good", say: "Pushes only the annotated tags on the commits you're sending." },
      { names: ["--all"], say: "Pushes every one of your local branches." },
      { names: ["--mirror"], tone: "bad", say: "Pushes every ref and deletes anything on the remote that isn't in your local repo." },
      { names: ["--prune"], tone: "note", say: "Deletes remote branches that have no matching local branch (with `--all` or `--mirror`)." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be pushed or deleted, without touching the remote." },
      { names: ["--no-verify"], say: "Skips the pre-push hook." },
      { names: ["--atomic"], tone: "good", say: "Updates all the refs, or none if any of them fails." },
      { names: ["-o", "--push-option"], takesValue: true, valueName: "option", say: "Sends an option to the server (e.g. skip CI on some hosts)." },
      { names: ["--recurse-submodules"], say: "Also pushes commits in submodules that are ready." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.pull = {
    say: "Fetches the remote branch, then brings its commits into your current branch.",
    args: ["the remote to pull from", "the branch to pull — default is the current branch"],
    flags: [
      { names: ["-r", "--rebase"], tone: "note", say: "Replays your local commits on top of the remote's instead of making a merge commit." },
      { names: ["--no-rebase"], say: "Merges instead of rebasing, whatever your config says." },
      { names: ["--ff-only"], tone: "good", say: "Only fast-forwards; refuses instead of creating a merge commit." },
      { names: ["--autostash"], tone: "good", say: "Stashes uncommitted changes before starting and re-applies them after." },
      { names: ["--no-commit"], say: "For a merging pull, stages the result and stops before committing." },
      { names: ["--allow-unrelated-histories"], say: "Allows merging two histories with no common ancestor." },
      { names: ["--squash"], say: "Brings the changes without recording a merge." },
      { names: ["-s", "--strategy"], takesValue: true, valueName: "strategy", say: "Uses a different merge strategy." },
      { names: ["-X", "--strategy-option"], takesValue: true, valueName: "option", say: "Passes an option to the merge strategy, e.g. `ours` or `theirs`." },
      { names: ["--all"], say: "Fetches every remote branch, then integrates them." },
      { names: ["--depth"], takesValue: true, valueName: "n", say: "Fetches a shallow history of that many commits." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.fetch = {
    say: "Downloads new commits and branches from a remote — it doesn't touch your branches.",
    args: ["the remote to fetch from", "the branch or refspec to fetch — default is the tracked branches"],
    flags: [
      { names: ["-p", "--prune"], tone: "note", say: "Deletes remote-tracking refs for branches the server no longer has." },
      { names: ["--prune-tags"], say: "With `--prune`, also deletes local tags that aren't on the remote." },
      { names: ["--tags"], say: "Fetches every tag too." },
      { names: ["--depth"], takesValue: true, valueName: "n", say: "Truncates history to that many commits — shallow." },
      { names: ["--unshallow"], tone: "good", say: "Fills in the history of a shallow clone." },
      { names: ["-f", "--force"], say: "Update the remote-tracking refs even if they aren't fast-forwards." },
      { names: ["--all"], say: "Fetches every remote you've configured." },
      { names: ["-n", "--dry-run"], tone: "good", say: "Shows what would be fetched, without fetching." },
      { names: ["--multiple"], say: "Allows fetching several remotes." },
      { names: ["-j", "--jobs"], takesValue: true, valueName: "n", say: "Fetches submodules in parallel." },
      { names: ["--recurse-submodules"], say: "Also fetches submodules that are ready." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.clone = {
    say: "Copies a repository into a new folder on your machine.",
    args: ["the repository to clone — a URL or a path", "the folder to put it in — default is named after the repo"],
    flags: [
      { names: ["--depth"], takesValue: true, valueName: "n", tone: "note", say: "Makes a shallow copy with only that many commits of history." },
      { names: ["-b", "--branch"], takesValue: true, valueName: "branch", say: "Checks out that branch (or tag) instead of the default one." },
      { names: ["--recurse-submodules"], say: "Also clones the submodules." },
      { names: ["--mirror"], tone: "note", say: "Makes a bare mirror of every ref — for a copy others clone from." },
      { names: ["--bare"], say: "Makes a bare repository: no working tree, no files to edit." },
      { names: ["--filter"], takesValue: true, valueName: "spec", say: "Partial clone: leaves out objects until you need them (e.g. `blob:none`), which needs the network later." },
      { names: ["--single-branch"], say: "Clones only one branch's history." },
      { names: ["--no-checkout"], say: "Clones without checking out any files." },
      { names: ["-o", "--origin"], takesValue: true, valueName: "name", say: "Names the remote something other than `origin`." },
      { names: ["--shallow-since"], takesValue: true, valueName: "date", say: "Shallow copy with history since that date." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.remote = {
    say: "Manages the named places this repo lives — the remotes you fetch from and push to.",
    args: ["an action — `add`, `rename`, `remove`, `set-url`, `show`, `prune`, `get-url` — then the remote's name, and a URL where needed"],
    flags: [
      { names: ["-v", "--verbose"], tone: "good", say: "Lists remotes with their fetch and push URLs." },
      { names: ["--prune"], say: "Deletes remote-tracking refs for branches the server no longer has." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

  D.submodule = {
    say: "Manages submodules — other repositories checked out inside this one.",
    args: ["an action — `update`, `add`, `init`, `deinit`, `status`, `sync` — then the submodule's path"],
    flags: [
      { names: ["--init"], say: "With `update`, initialises submodules that aren't initialized yet." },
      { names: ["--recursive"], say: "Also works on submodules inside submodules." },
      { names: ["--remote"], say: "With `update`, fetches the submodule's latest from its remote instead of the recorded commit." },
      { names: ["-f", "--force"], tone: "note", say: "Forces the action even when there are local changes." },
      { names: ["--checkout"], say: "With `update`, checks out the recorded commit (the default behaviour)." },
      { names: ["--merge"], say: "With `update`, merges the recorded commit into the submodule's current branch." },
      { names: ["--rebase"], say: "With `update`, rebases the submodule's current branch onto the recorded commit." },
      { names: ["--depth"], takesValue: true, valueName: "n", say: "With `update`, makes a shallow fetch of that many commits." },
      { names: ["-q", "--quiet"], say: "Says less." }
    ]
  };

})(typeof window !== 'undefined' ? window : this);
