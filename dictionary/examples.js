/* gitsplain — dictionary/examples.js
 * One short, real example command for flags — so you can see a flag in
 * context. Tapping the example fills the box with it.
 * Keys match a flag's name (long or short); a flag with no example is left out.
 */
(function (root) {
  'use strict';
  var E = root.EG = root.EG || {};

  E.push = {
    '-f': 'git push --force origin main',
    '--force-with-lease': 'git push --force-with-lease origin main',
    '-u': 'git push -u origin main',
    '--set-upstream': 'git push -u origin main',
    '--delete': 'git push origin --delete old-branch',
    '--tags': 'git push --tags',
    '--follow-tags': 'git push --follow-tags',
    '--all': 'git push --all origin',
    '--mirror': 'git push --mirror',
    '--prune': 'git push --prune origin',
    '--dry-run': 'git push --dry-run origin main',
    '--no-verify': 'git push --no-verify',
    '--atomic': 'git push --atomic origin main',
    '--force-if-includes': 'git push --force-with-lease --force-if-includes',
    '--recurse-submodules': 'git push --recurse-submodules=on-demand',
    '--push-option': 'git push -o ci.skip origin main'
  };

  E.pull = {
    '--rebase': 'git pull --rebase origin main',
    '--no-rebase': 'git pull --no-rebase origin main',
    '--ff-only': 'git pull --ff-only',
    '--autostash': 'git pull --rebase --autostash',
    '--no-commit': 'git pull --no-commit origin main',
    '--allow-unrelated-histories': 'git pull --allow-unrelated-histories other main',
    '--squash': 'git pull --squash origin feature',
    '--depth': 'git pull --depth 1 origin main'
  };

  E.fetch = {
    '--prune': 'git fetch --prune',
    '--prune-tags': 'git fetch --prune --prune-tags origin',
    '--tags': 'git fetch --tags origin',
    '--depth': 'git fetch --depth 1 origin main',
    '--unshallow': 'git fetch --unshallow',
    '--force': 'git fetch --force origin main',
    '--all': 'git fetch --all',
    '--dry-run': 'git fetch --dry-run origin',
    '--jobs': 'git fetch --recurse-submodules -j 4'
  };

  E.clone = {
    '--depth': 'git clone --depth 1 <url>',
    '--branch': 'git clone --branch main <url>',
    '--recurse-submodules': 'git clone --recurse-submodules <url>',
    '--mirror': 'git clone --mirror <url>',
    '--bare': 'git clone --bare <url>',
    '--filter': 'git clone --filter=blob:none <url>',
    '--single-branch': 'git clone --single-branch --branch main <url>',
    '--no-checkout': 'git clone --no-checkout <url>',
    '--origin': 'git clone --origin upstream <url>'
  };

  E.commit = {
    '-a': 'git commit -a -m "save work"',
    '--amend': 'git commit --amend --no-edit',
    '--no-verify': 'git commit --no-verify -m "wip"',
    '--allow-empty': 'git commit --allow-empty -m "trigger a build"',
    '--fixup': 'git commit --fixup HEAD~1',
    '--squash': 'git commit --squash HEAD~1',
    '--reset-author': 'git commit --amend --reset-author --no-edit',
    '--no-edit': 'git commit --amend --no-edit',
    '-F': 'git commit -F message.txt',
    '--file': 'git commit -F message.txt',
    '-C': 'git commit -C HEAD~1',
    '-c': 'git commit -c HEAD~1',
    '-p': 'git commit -p',
    '--patch': 'git commit -p',
    '-s': 'git commit -s -m "fix the bug"',
    '--signoff': 'git commit -s -m "fix the bug"',
    '--author': 'git commit --author="A U Thor <thor@example.com>" -m "feat: add it"',
    '--date': 'git commit --date="2025-01-01 12:00" -m "backdated commit"',
    '--dry-run': 'git commit --dry-run'
  };

  E.reset = {
    '--hard': 'git reset --hard HEAD~1',
    '--soft': 'git reset --soft HEAD~1',
    '--mixed': 'git reset --mixed HEAD~1',
    '--merge': 'git reset --merge',
    '--keep': 'git reset --keep HEAD~1',
    '--patch': 'git reset -p',
    '--pathspec-from-file': 'git reset --pathspec-from-file=paths.txt'
  };

  E.rebase = {
    '--interactive': 'git rebase -i HEAD~3',
    '--onto': 'git rebase --onto main feature~3 feature',
    '--continue': 'git rebase --continue',
    '--skip': 'git rebase --skip',
    '--abort': 'git rebase --abort',
    '--autosquash': 'git rebase -i --autosquash HEAD~5',
    '--exec': 'git rebase -i --exec "npm test" HEAD~3',
    '--autostash': 'git rebase --autostash main',
    '--strategy-option': 'git rebase -X theirs main',
    '--root': 'git rebase --root',
    '--rebase-merges': 'git rebase --rebase-merges main',
    '--update-refs': 'git rebase --update-refs main',
    '--empty': 'git rebase --empty=keep main'
  };

  E.merge = {
    '--no-ff': 'git merge --no-ff feature',
    '--ff-only': 'git merge --ff-only origin/main',
    '--squash': 'git merge --squash feature',
    '--no-commit': 'git merge --no-commit feature',
    '--abort': 'git merge --abort',
    '--continue': 'git merge --continue',
    '--strategy-option': 'git merge -X ours feature',
    '--allow-unrelated-histories': 'git merge --allow-unrelated-histories other/main',
    '--no-edit': 'git merge --no-ff --no-edit feature'
  };

  E['cherry-pick'] = {
    '--no-commit': 'git cherry-pick -n abc1234',
    '-x': 'git cherry-pick -x abc1234',
    '--mainline': 'git cherry-pick -m 1 abc1234',
    '--continue': 'git cherry-pick --continue',
    '--skip': 'git cherry-pick --skip',
    '--abort': 'git cherry-pick --abort',
    '--edit': 'git cherry-pick -e abc1234'
  };

  E.revert = {
    '--no-commit': 'git revert -n abc1234',
    '--mainline': 'git revert -m 1 abc1234',
    '--continue': 'git revert --continue',
    '--skip': 'git revert --skip',
    '--abort': 'git revert --abort',
    '--signoff': 'git revert --signoff abc1234'
  };

  E.branch = {
    '-D': 'git branch -D old-feature',
    '--delete': 'git branch --delete old-feature',
    '-d': 'git branch -d merged-feature',
    '--move': 'git branch -m old-name new-name',
    '--force': 'git branch -f feature HEAD~1',
    '--show-current': 'git branch --show-current',
    '--set-upstream-to': 'git branch -u origin/main',
    '--all': 'git branch --all',
    '--merged': 'git branch --merged main',
    '--no-merged': 'git branch --no-merged main',
    '--contains': 'git branch --contains abc1234',
    '--list': 'git branch --list "feat/*"',
    '--remotes': 'git branch --remotes'
  };

  E.tag = {
    '--annotate': 'git tag -a v1.0 -m "Release 1.0"',
    '--message': 'git tag -a v1.0 -m "Release 1.0"',
    '--delete': 'git tag -d v1.0',
    '--force': 'git tag -f v1.0 HEAD~1',
    '--list': 'git tag --list "v*"',
    '--sort': 'git tag --sort=-version:refname',
    '--contains': 'git tag --contains abc1234'
  };

  E.stash = {
    '--include-untracked': 'git stash -u',
    '--all': 'git stash --all',
    '--patch': 'git stash -p',
    '--keep-index': 'git stash --keep-index',
    '--staged': 'git stash --staged',
    '--message': 'git stash -m "wip: search"',
    '--index': 'git stash pop --index',
    '--only-untracked': 'git stash show -u'
  };

  E.checkout = {
    '-b': 'git checkout -b feature',
    '-B': 'git checkout -B feature HEAD~1',
    '--orphan': 'git checkout --orphan clean-start',
    '--force': 'git checkout --force main',
    '--ours': 'git checkout --ours conflicted.txt',
    '--theirs': 'git checkout --theirs conflicted.txt'
  };

  E.restore = {
    '--staged': 'git restore --staged README.md',
    '--worktree': 'git restore --worktree README.md',
    '--source': 'git restore --source=HEAD~1 README.md',
    '--patch': 'git restore -p',
    '--ours': 'git restore --ours conflicted.txt',
    '--theirs': 'git restore --theirs conflicted.txt'
  };

  E.switch = {
    '--create': 'git switch -c feature',
    '--force-create': 'git switch -C feature HEAD~1',
    '-C': 'git switch -C feature HEAD~1',
    '--detach': 'git switch --detach abc1234',
    '--orphan': 'git switch --orphan clean-start',
    '--force': 'git switch --force main',
    '--discard-changes': 'git switch --discard-changes main'
  };

  E.add = {
    '--patch': 'git add -p',
    '--all': 'git add --all',
    '--update': 'git add -u',
    '--intent-to-add': 'git add -N newfile.txt',
    '--dry-run': 'git add --dry-run .',
    '--chmod': 'git add --chmod=+x run.sh',
    '--interactive': 'git add -i'
  };

  E.rm = {
    '--cached': 'git rm --cached secrets.txt',
    '-r': 'git rm -r old-folder',
    '--force': 'git rm --force modified.txt',
    '--dry-run': 'git rm --dry-run "*.log"'
  };

  E.mv = {
    '--force': 'git mv -f a.txt b.txt',
    '--dry-run': 'git mv --dry-run a.txt b.txt'
  };

  E.clean = {
    '--dry-run': 'git clean -nd',
    '--force': 'git clean -f',
    '-x': 'git clean -fdx',
    '-X': 'git clean -fdX',
    '-d': 'git clean -fd',
    '--interactive': 'git clean -i',
    '--exclude': 'git clean -fd -e "*.log"'
  };

  E.apply = {
    '--check': 'git apply --check fix.patch',
    '--reverse': 'git apply -R fix.patch',
    '--3way': 'git apply --3way fix.patch',
    '--index': 'git apply --index fix.patch',
    '--stat': 'git apply --stat fix.patch'
  };

  E.worktree = {
    '--force': 'git worktree remove --force ../wt',
    '--detach': 'git worktree add --detach ../wt abc1234',
    '-b': 'git worktree add -b hotfix ../wt main',
    '--orphan': 'git worktree add --orphan ../wt'
  };

  E.init = {
    '--initial-branch': 'git init -b main',
    '--bare': 'git init --bare repo.git',
    '--template': 'git init --template=~/git-templates'
  };

  E.remote = {
    '--verbose': 'git remote -v',
    '--prune': 'git remote prune origin'
  };

  E.submodule = {
    '--init': 'git submodule update --init',
    '--recursive': 'git submodule update --init --recursive',
    '--remote': 'git submodule update --remote',
    '--force': 'git submodule deinit -f lib'
  };

  E.log = {
    '--oneline': 'git log --oneline -5',
    '--graph': 'git log --graph --oneline --all',
    '--all': 'git log --all --oneline',
    '--stat': 'git log --stat -3',
    '--patch': 'git log -p -1',
    '-p': 'git log -p -1',
    '--max-count': 'git log -n 5',
    '--follow': 'git log --follow README.md',
    '--grep': 'git log --grep="fix" --oneline',
    '--first-parent': 'git log --first-parent --oneline',
    '--author': 'git log --author="Ada" --oneline',
    '--since': 'git log --since="2 weeks ago" --oneline',
    '--reverse': 'git log --reverse --oneline',
    '--no-patch': 'git log -s -3',
    '--format': 'git log --format="%h %s" -5'
  };

  E.diff = {
    '--staged': 'git diff --staged',
    '--cached': 'git diff --cached',
    '--stat': 'git diff --stat',
    '--name-only': 'git diff --name-only HEAD~1',
    '--word-diff': 'git diff --word-diff',
    '--check': 'git diff --check',
    '--no-index': 'git diff --no-index old.txt new.txt',
    '--unified': 'git diff -U0'
  };

  E.show = {
    '--stat': 'git show --stat HEAD',
    '--name-only': 'git show --name-only HEAD',
    '--no-patch': 'git show -s HEAD',
    '--format': 'git show --format="%h %s" HEAD'
  };

  E.status = {
    '--short': 'git status -s',
    '--branch': 'git status -sb',
    '--porcelain': 'git status --porcelain',
    '--ignored': 'git status --ignored'
  };

  E.blame = {
    '-L': 'git blame -L 10,20 README.md',
    '-C': 'git blame -C README.md',
    '-w': 'git blame -w README.md'
  };

  E.grep = {
    '-n': 'git grep -n "TODO"',
    '-i': 'git grep -i "todo"',
    '-l': 'git grep -l "TODO"',
    '-e': 'git grep -e "TODO" -- "*.js"',
    '-C': 'git grep -C 2 "TODO"',
    '-A': 'git grep -A 2 "TODO"',
    '-B': 'git grep -B 2 "TODO"'
  };

  E.reflog = {
    '--all': 'git reflog --all',
    '--date': 'git reflog --date=relative -5',
    '--dry-run': 'git reflog expire --dry-run --all'
  };

  E.config = {
    '--global': 'git config --global user.name "Ada Lovelace"',
    '--local': 'git config --local core.autocrlf input',
    '--list': 'git config --list',
    '--show-origin': 'git config --list --show-origin',
    '--unset': 'git config --unset user.signingkey',
    '--get': 'git config --get user.email',
    '--edit': 'git config --edit'
  };

  E.gc = {
    '--prune': 'git gc --prune=now',
    '--aggressive': 'git gc --aggressive',
    '--auto': 'git gc --auto',
    '--keep-largest-pack': 'git gc --keep-largest-pack'
  };

  E.fsck = {
    '--lost-found': 'git fsck --lost-found',
    '--unreachable': 'git fsck --unreachable',
    '--dangling': 'git fsck --dangling'
  };

  E.help = {
    '--all': 'git help --all',
    '--web': 'git help --web commit',
    '--guides': 'git help --guides'
  };

  E.describe = {
    '--tags': 'git describe --tags',
    '--always': 'git describe --always',
    '--dirty': 'git describe --dirty'
  };

  E.shortlog = {
    '-s': 'git shortlog -sn',
    '--summary': 'git shortlog -sn',
    '--no-merges': 'git shortlog --no-merges HEAD'
  };

  E['rev-parse'] = {
    '--show-toplevel': 'git rev-parse --show-toplevel',
    '--show-current': 'git rev-parse --show-current',
    '--abbrev-ref': 'git rev-parse --abbrev-ref HEAD'
  };

  E.archive = {
    '--output': 'git archive -o release.tar HEAD',
    '--format': 'git archive --format=zip HEAD > release.zip',
    '--prefix': 'git archive --prefix=app-v1/ -o app.tar HEAD'
  };

  E.am = {
    '--continue': 'git am --continue',
    '--abort': 'git am --abort',
    '--skip': 'git am --skip',
    '--3way': 'git am -3 patches/*.patch'
  };

  E['format-patch'] = {
    '--stdout': 'git format-patch --stdout HEAD~3',
    '--cover-letter': 'git format-patch --cover-letter -o patches/ origin/main',
    '--output-directory': 'git format-patch -o patches/ HEAD~2',
    '--thread': 'git format-patch --thread -o patches/ HEAD~2',
    '--subject-prefix': 'git format-patch --subject-prefix="PATCH v2" -o patches/ HEAD~2'
  };

  E['send-email'] = {
    '--annotate': 'git send-email --annotate patches/*.patch',
    '--dry-run': 'git send-email --dry-run patches/*.patch',
    '--confirm': 'git send-email --confirm patches/*.patch'
  };

  E.notes = {
    '--message': 'git notes add -m "reviewed" HEAD',
    '--append': 'git notes append -m "one more thing" HEAD'
  };

  E['filter-branch'] = {
    '--tree-filter': 'git filter-branch --tree-filter "rm -f secrets.txt" HEAD',
    '--index-filter': 'git filter-branch --index-filter "git rm --cached --ignore-unmatch secrets.txt" HEAD',
    '--msg-filter': 'git filter-branch --msg-filter "sed s/WIP/fix/" HEAD~5..HEAD',
    '--all': 'git filter-branch --tree-filter "rm -f big.zip" -- --all',
    '--force': 'git filter-branch -f --tree-filter "rm -f big.zip" HEAD',
    '--prune-empty': 'git filter-branch --prune-empty --subdirectory-filter app HEAD'
  };

  E.repack = {
    '-a': 'git repack -a -d',
    '-d': 'git repack -a -d'
  };

  E.prune = {
    '--dry-run': 'git prune -n',
    '--expire': 'git prune --expire=now',
    '--verbose': 'git prune -v'
  };

  E['pack-refs'] = {
    '--all': 'git pack-refs --all',
    '--prune': 'git pack-refs --all --prune'
  };

  E['cat-file'] = {
    '-t': 'git cat-file -t HEAD',
    '-s': 'git cat-file -s HEAD',
    '-e': 'git cat-file -e HEAD',
    '-p': 'git cat-file -p HEAD'
  };

  E['ls-files'] = {
    '-o': 'git ls-files --others --exclude-standard',
    '--others': 'git ls-files --others --exclude-standard',
    '-i': 'git ls-files --ignored --exclude-standard',
    '-d': 'git ls-files --deleted',
    '-s': 'git ls-files --stage'
  };

  E['ls-tree'] = {
    '-r': 'git ls-tree -r HEAD',
    '--name-only': 'git ls-tree --name-only HEAD',
    '-d': 'git ls-tree -d HEAD'
  };

  E['ls-remote'] = {
    '--heads': 'git ls-remote --heads origin',
    '--tags': 'git ls-remote --tags origin',
    '--sort': 'git ls-remote --sort=-version:refname --tags origin'
  };

  E['show-ref'] = {
    '--heads': 'git show-ref --heads',
    '--tags': 'git show-ref --tags',
    '-d': 'git show-ref -d v1.0',
    '--verify': 'git show-ref --verify refs/heads/main'
  };

  E['for-each-ref'] = {
    '--format': 'git for-each-ref --format="%(refname:short) %(objectname:short)"',
    '--sort': 'git for-each-ref --sort=-committerdate refs/heads/',
    '--count': 'git for-each-ref --count=5 --sort=-committerdate refs/heads/'
  };

  E['rev-list'] = {
    '--count': 'git rev-list --count HEAD',
    '--all': 'git rev-list --all --oneline',
    '--max-count': 'git rev-list -n 5 HEAD'
  };

  E['merge-base'] = {
    '--all': 'git merge-base --all main feature',
    '--is-ancestor': 'git merge-base --is-ancestor main HEAD'
  };

  E['merge-file'] = {
    '--stdout': 'git merge-file -p mine.txt base.txt theirs.txt',
    '--ours': 'git merge-file --ours mine.txt base.txt theirs.txt',
    '--theirs': 'git merge-file --theirs mine.txt base.txt theirs.txt'
  };

  E['update-ref'] = {
    '-d': 'git update-ref -d refs/heads/old',
    '--stdin': 'git update-ref --stdin'
  };

  E['symbolic-ref'] = {
    '--short': 'git symbolic-ref --short HEAD'
  };

  E['update-index'] = {
    '--chmod': 'git update-index --chmod=+x run.sh',
    '--assume-unchanged': 'git update-index --assume-unchanged config.local',
    '--skip-worktree': 'git update-index --skip-worktree config.local'
  };

  E['checkout-index'] = {
    '-a': 'git checkout-index -a',
    '-f': 'git checkout-index -a -f'
  };

  E['hash-object'] = {
    '-w': 'git hash-object -w notes.txt',
    '--stdin': 'echo hello | git hash-object --stdin'
  };

  E['read-tree'] = {
    '-m': 'git read-tree -m HEAD',
    '-u': 'git read-tree -u -m HEAD'
  };

  E['check-ignore'] = {
    '-v': 'git check-ignore -v build/output.log'
  };

  E['interpret-trailers'] = {
    '--trailer': 'git interpret-trailers --trailer "Reviewed-by=Ada" --in-place msg.txt'
  };

  E['count-objects'] = {
    '-v': 'git count-objects -v'
  };

  E['verify-pack'] = {
    '-v': 'git verify-pack -v .git/objects/pack/*.idx'
  };

})(typeof window !== 'undefined' ? window : this);
