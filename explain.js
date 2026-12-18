/* gitsplain — explain.js
 * Pure logic, no DOM, no network.
 *
 * Takes a shell line, finds the git commands in it, parses their flags against
 * the dictionary (window.DICT), and works out what could go wrong, how to undo
 * it, and what to try instead.
 *
 * Exposes window.GS. Loadable in a plain JS context for testing.
 */
(function (root) {
  'use strict';

  var GS = root.GS = root.GS || {};

  /* git commands we know exist but haven't written up. They count for prefix
     matching so `git ch` is honestly ambiguous and `git svn` isn't "unknown". */
  var KNOWN_OTHER = [
    'am', 'archive', 'bundle', 'cat-file', 'check-attr', 'check-ignore',
    'check-ref-format', 'cherry', 'column', 'commit-graph', 'commit-tree',
    'count-objects', 'credential', 'daemon', 'diff-files', 'diff-index',
    'diff-tree', 'difftool', 'fast-import', 'filter-branch', 'for-each-ref',
    'format-patch', 'gui', 'hash-object', 'hook', 'index-pack',
    'interpret-trailers', 'ls-files', 'ls-remote', 'ls-tree', 'maintenance',
    'merge-base', 'merge-tree', 'mergetool', 'mktag', 'mktree', 'name-rev',
    'notes', 'pack-refs', 'prune', 'range-diff', 'read-tree', 'repack',
    'replace', 'request-pull', 'rerere', 'rev-list', 'send-email',
    'sparse-checkout', 'stripspace', 'svn', 'symbolic-ref', 'update-index',
    'update-ref', 'update-server-info', 'var', 'verify-commit', 'verify-pack',
    'verify-tag', 'whatchanged', 'write-tree'
  ];

  /* ---------------------------------------------------------------- *
   *  shell line → segments → tokens
   * ---------------------------------------------------------------- */

  // Split on && || ; | & and newlines. Quotes and redirections respected.
  function splitSegments(text) {
    var segs = [];
    var cur = '';
    var quote = null;
    var s = String(text == null ? '' : text).replace(/\r\n/g, '\n').replace(/\\\n/g, ' ');
    var i = 0;

    function flush() {
      var t = cur.trim();
      if (t) segs.push(t);
      cur = '';
    }

    while (i < s.length) {
      var ch = s[i];
      if (quote) {
        if (ch === '\\' && quote === '"' && i + 1 < s.length) {
          cur += ch + s[i + 1];
          i += 2;
          continue;
        }
        cur += ch;
        if (ch === quote) quote = null;
        i++;
        continue;
      }
      if (ch === '#' && (cur === '' || /\s$/.test(cur))) {
        while (i < s.length && s[i] !== '\n') i++;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; cur += ch; i++; continue; }
      if (ch === '\\' && i + 1 < s.length) { cur += ch + s[i + 1]; i += 2; continue; }
      if (ch === '\n' || ch === ';') { flush(); i++; continue; }
      if ((ch === '&' && s[i + 1] === '&') || (ch === '|' && s[i + 1] === '|')) { flush(); i += 2; continue; }
      if (ch === '&' && s[i - 1] !== '>' && s[i + 1] !== '>') { flush(); i++; continue; }
      if (ch === '|') { flush(); i++; continue; }
      cur += ch;
      i++;
    }
    flush();
    return segs;
  }

  // One segment → words. Quotes and backslashes respected.
  function tokenize(s) {
    var out = [];
    var cur = '';
    var started = false;
    var quote = null;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (quote) {
        if (ch === quote) quote = null;
        else if (ch === '\\' && quote === '"' && i + 1 < s.length) cur += s[++i];
        else cur += ch;
        started = true;
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; started = true; continue; }
      if (ch === '\\' && i + 1 < s.length) { cur += s[++i]; started = true; continue; }
      if (/\s/.test(ch)) {
        if (started) { out.push(cur); cur = ''; started = false; }
        continue;
      }
      cur += ch;
      started = true;
    }
    if (started) out.push(cur);
    return out;
  }

  // Drop redirections (`2>file`, `> out`, `2>&1`) so they aren't read as args.
  function stripRedirects(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (/^(&|\d*)(>>?|<)$/.test(t)) { i++; continue; }
      if (/^(&|\d*)(>>?|<)\S+$/.test(t)) continue;
      out.push(t);
    }
    return out;
  }

  /* ---------------------------------------------------------------- *
   *  parsing one segment
   * ---------------------------------------------------------------- */

  var GLOBAL_FLAGS = {
    '-C': { value: true, say: 'Run as if git was started in this directory instead of the current one.' },
    '-c': { value: true, say: 'Set a config value for this one command only (name=value).' },
    '--git-dir': { value: true, say: 'Use this folder as the git directory (the .git folder).' },
    '--work-tree': { value: true, say: 'Use this folder as the working tree.' },
    '--no-pager': { say: "Don't run the output through a pager." },
    '-p': { say: 'Force the output through a pager.' },
    '--paginate': { say: 'Force the output through a pager.' },
    '--bare': { say: 'Treat the repository as bare (no working tree).' },
    '--version': { say: 'Print the git version and exit.' },
    '-v': { say: 'Print the git version and exit.' },
    '--help': { say: 'Show git help and exit.' },
    '-h': { say: 'Show git help and exit.' },
    '--no-replace-objects': { say: "Don't use replacement refs." },
    '--literal-pathspecs': { say: "Don't expand pathspec magic." },
    '--no-optional-locks': { say: "Don't take optional locks for reading." },
    '--namespace': { value: true, say: 'Use this git namespace.' },
    '--config-env': { value: true, say: 'Set a config value from an environment variable.' },
    '--exec-path': { value: true, say: "Where git's own subcommands live." }
  };

  function resolveSub(typed, dict) {
    var names = Object.keys(dict).filter(function (n) { return n.charAt(0) !== '_'; });
    if (names.indexOf(typed) !== -1) {
      return { sub: typed, how: 'exact', candidates: [], entry: dict[typed] };
    }
    var others = KNOWN_OTHER.filter(function (n) { return names.indexOf(n) === -1; });
    var all = names.concat(others);
    var cands = all.filter(function (n) { return n.slice(0, typed.length) === typed; });
    if (cands.length === 1) {
      var one = cands[0];
      if (names.indexOf(one) !== -1) {
        return { sub: one, how: 'prefix', candidates: cands, entry: dict[one] };
      }
      return { sub: null, how: 'other', candidates: cands, entry: null };
    }
    if (cands.length > 1) {
      return { sub: null, how: 'ambiguous', candidates: cands, entry: null };
    }
    return { sub: null, how: 'unknown', candidates: [], entry: null };
  }

  function flagMap(entry) {
    if (!entry) return {};
    if (entry._map) return entry._map;
    var map = {};
    (entry.flags || []).forEach(function (f) {
      (f.names || []).forEach(function (n) { map[n] = f; });
    });
    entry._map = map;
    return map;
  }

  function parseFlags(tokens, p) {
    var map = flagMap(p.entry);
    var dashdash = false;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (dashdash) { p.paths.push(t); continue; }
      if (t === '--') { dashdash = true; p.hadDashDash = true; continue; }
      if (t.slice(0, 2) === '--') {
        var eq = t.indexOf('=');
        var name = eq === -1 ? t : t.slice(0, eq);
        var val = eq === -1 ? null : t.slice(eq + 1);
        var f = map[name];
        if (!f) { p.unknownFlags.push(t); continue; }
        if (f.takesValue && val === null && i + 1 < tokens.length) val = tokens[++i];
        p.flags.push({ entry: f, value: val, typed: t });
        continue;
      }
      if (t.charAt(0) === '-' && t.length > 1) {
        if (/^-\d+$/.test(t) && map['-n']) {
          p.flags.push({ entry: map['-n'], value: t.slice(1), typed: t });
          continue;
        }
        var cluster = t.slice(1);
        for (var k = 0; k < cluster.length; k++) {
          var nm = '-' + cluster[k];
          var f2 = map[nm];
          if (!f2) { p.unknownFlags.push(nm); continue; }
          if (f2.takesValue) {
            var v2 = cluster.slice(k + 1);
            if (v2 === '') v2 = i + 1 < tokens.length ? tokens[++i] : null;
            p.flags.push({ entry: f2, value: v2, typed: t });
            break;
          }
          p.flags.push({ entry: f2, value: null, typed: t });
        }
        continue;
      }
      p.positionals.push(t);
    }
  }

  function parseSegment(seg, dict, aliases) {
    var p = {
      kind: 'other', raw: seg, globals: [], subTyped: null, sub: null,
      how: null, candidates: [], entry: null, flags: [], unknownFlags: [],
      positionals: [], paths: [], hadDashDash: false, notes: []
    };
    var tokens = stripRedirects(tokenize(seg));
    var i = 0;
    // Skip env assignments (FOO=bar) and harmless wrappers.
    while (i < tokens.length) {
      var t = tokens[i];
      if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(t)) { i++; continue; }
      if (t === 'sudo' || t === 'env' || t === 'command' || t === 'time' || t === 'exec' || t === '!') { i++; continue; }
      break;
    }
    if (i >= tokens.length) return p;
    var g = tokens[i];
    if (!(g === 'git' || /[\\/]git(\.exe)?$/.test(g))) return p;
    p.kind = 'git';
    i++;

    // Global options before the subcommand.
    while (i < tokens.length && tokens[i].charAt(0) === '-' && tokens[i] !== '-') {
      var tok = tokens[i];
      if (tok.slice(0, 2) === '--') {
        var eq = tok.indexOf('=');
        var name = eq === -1 ? tok : tok.slice(0, eq);
        var val = eq === -1 ? null : tok.slice(eq + 1);
        var def = GLOBAL_FLAGS[name];
        if (def && def.value && val === null && i + 1 < tokens.length) val = tokens[++i];
        p.globals.push({ typed: tok, name: name, value: val, def: def || null });
        i++;
        continue;
      }
      var rest = tok.slice(1);
      for (var k = 0; k < rest.length; k++) {
        var nm = '-' + rest[k];
        var d2 = GLOBAL_FLAGS[nm];
        if (!d2) {
          p.globals.push({ typed: nm, name: nm, value: null, def: null });
          continue;
        }
        if (d2.value) {
          var v2 = rest.slice(k + 1);
          if (v2 === '') v2 = i + 1 < tokens.length ? tokens[++i] : null;
          p.globals.push({ typed: tok, name: nm, value: v2, def: d2 });
          break;
        }
        p.globals.push({ typed: nm, name: nm, value: null, def: d2 });
      }
      i++;
    }

    if (i >= tokens.length) { p.how = 'bare'; return p; }

    var typed = tokens[i++];
    if (aliases && Object.prototype.hasOwnProperty.call(aliases, typed)) {
      var expToks = tokenize(String(aliases[typed] || ''));
      if (expToks.length) {
        p.alias = { name: typed, expansion: String(aliases[typed]) };
        tokens = tokens.slice(0, i - 1).concat(expToks).concat(tokens.slice(i));
        i = i - 1;
        typed = tokens[i++];
      }
    }
    p.subTyped = typed;
    var r = resolveSub(typed, dict);
    p.sub = r.sub;
    p.how = r.how;
    p.candidates = r.candidates;
    p.entry = r.entry;
    if (r.how === 'prefix') p.notes.push('`' + typed + '` is shorthand for `' + r.sub + '` (git accepts any unambiguous prefix).');
    if (r.how === 'unknown') {
      // "did you mean" — commands that contain the typed text
      p.suggest = Object.keys(dict).filter(function (n) { return n.charAt(0) !== '_' && n.indexOf(typed) !== -1 && n !== typed; }).slice(0, 5);
    }

    var remaining = tokens.slice(i);
    if (p.entry) parseFlags(remaining, p);
    else {
      for (var j = 0; j < remaining.length; j++) {
        var u = remaining[j];
        if (u === '--') continue;
        if (u.charAt(0) === '-') p.unknownFlags.push(u);
        else p.positionals.push(u);
      }
    }
    return p;
  }

  /* ---------------------------------------------------------------- *
   *  rule helpers
   * ---------------------------------------------------------------- */

  function has(c, name) {
    for (var i = 0; i < c.flags.length; i++) {
      if (c.flags[i].entry.names.indexOf(name) !== -1) return true;
    }
    return false;
  }

  function flagVal(c, name) {
    for (var i = 0; i < c.flags.length; i++) {
      if (c.flags[i].entry.names.indexOf(name) !== -1) return c.flags[i].value;
    }
    return null;
  }

  function risk(tone, text) { return { tone: tone, text: text }; }
  function step(say, code, tone) { return { say: say, code: code || null, tone: tone || null }; }

  function stashAction(c) {
    var a = c.positionals[0];
    if (!a) return 'push';
    if (/^(push|save|list|show|pop|apply|drop|clear|branch|create|store|export|import)$/.test(a)) return a;
    return 'push';
  }

  /* ---------------------------------------------------------------- *
   *  the rules: what could go wrong, how to undo it, what to try instead
   *  Every command gets a badge, a risks list, an undo list, an instead list.
   * ---------------------------------------------------------------- */

  var RULES = {

    commit: {
      badge: function (c) {
        if (has(c, '--amend')) return { label: 'rewrites the last commit', tone: 'bad' };
        return { label: 'adds a commit', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--amend')) r.push(risk('bad', "This replaces the last commit with a new one. The old commit gets a new SHA — if it was already pushed, your branch no longer matches the remote until you push with `--force-with-lease`."));
        if (has(c, '--all')) r.push(risk('note', "Every tracked file you've modified goes in, including ones you didn't mean to stage. Check `git diff` first."));
        if (has(c, '--no-verify')) r.push(risk('note', "The `pre-commit` and `commit-msg` hooks are skipped."));
        if (has(c, '--reset-author')) r.push(risk('note', "The commit becomes yours right now — author and date change."));
        if (has(c, '--fixup') || has(c, '--squash')) r.push(risk('note', "This makes a `fixup!` or `squash!` commit for `git rebase -i --autosquash` to fold into the target later."));
        if (!has(c, '--message') && !has(c, '--file') && !has(c, '--reuse-message') && !has(c, '--reedit-message') && !has(c, '--no-edit')) {
          r.push(risk('note', "No message given: git opens your editor."));
        }
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '--amend')) {
          u.push(step("Put the previous commit back as the tip — the amended content stays staged.", "git reset --soft HEAD@{1}"));
        } else {
          u.push(step("Undo the commit but keep everything staged, ready to commit again.", "git reset --soft HEAD~1"));
        }
        u.push(step("Check the reflog if you're not sure where you were.", "git reflog"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (has(c, '--amend')) s.push(step("Already pushed? Don't amend it — add a fixup commit and squash it later:", "git commit --fixup <commit>"));
        if (has(c, '--all')) s.push(step("Pick exactly what goes in, hunk by hunk:", "git add -p"));
        return s;
      }
    },

    reset: {
      badge: function (c) {
        if (has(c, '--hard')) return { label: 'wipes uncommitted work', tone: 'bad' };
        return { label: 'moves the branch', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--hard')) r.push(risk('bad', "Uncommitted changes to tracked files are gone for good — `--hard` doesn't keep a copy. Untracked files are left alone."));
        if (has(c, '--hard') && c.positionals.length) r.push(risk('bad', "The branch is moved to the commit you named. Its old tip survives only in the reflog — and if that commit was pushed, the remote no longer matches."));
        if (has(c, '--merge') || has(c, '--keep')) r.push(risk('note', "Keeps uncommitted changes that don't overlap the paths being reset; stops instead of overwriting them."));
        if (has(c, '--soft')) r.push(risk('good', "The gentle one: the branch moves and every change stays staged."));
        if (c.paths.length) r.push(risk('note', "With paths after `--`, the branch doesn't move — those paths are just unstaged. Nothing is deleted from disk."));
        return r;
      },
      undo: function (c) {
        var u = [];
        u.push(step("`HEAD@{1}` is where you were just before this reset — find it in the reflog:", "git reflog"));
        u.push(step("Put the branch back there (this restores committed history, not uncommitted edits):", "git reset --hard HEAD@{1}"));
        if (has(c, '--hard')) u.push(step("Uncommitted edits can't be recovered by the reflog. If they were ever staged, git wrote them as blobs — look for dangling ones:", "git fsck --lost-found"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (has(c, '--hard')) {
          s.push(step("Not sure you want them gone? Stash uncommitted changes first:", "git stash"));
          s.push(step("Or move the branch but keep the changes staged, then decide:", "git reset --soft HEAD~1"));
        }
        return s;
      }
    },

    rebase: {
      badge: function (c) {
        if (has(c, '--interactive')) return { label: 'edits your commits', tone: 'note' };
        return { label: 'rewrites your commits', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('note', "Every replayed commit gets a new hash. If they were already pushed, your branch diverged from the remote — updating it needs `git push --force-with-lease`."));
        if (has(c, '--interactive')) r.push(risk('note', "The todo list is a recipe: removing a line drops that commit, reordering rewrites history, and `edit` stops so you can change it. You can reword, squash, fixup or drop."));
        if (has(c, '--onto')) r.push(risk('bad', "If the upstream argument is wrong, commits you meant to keep can be dropped."));
        if (has(c, '--exec')) r.push(risk('note', "A shell command runs after every replayed commit; the first failure stops the rebase halfway."));
        if (has(c, '--strategy-option')) r.push(risk('bad', "Conflicting lines are resolved automatically without asking — one side is chosen for you."));
        if (has(c, '--autosquash')) r.push(risk('note', "With `--interactive`, `fixup!` and `squash!` commits are folded into their targets."));
        if (has(c, '--update-refs')) r.push(risk('note', "Branches pointing into the rebased range are moved too — convenient, but they change."));
        r.push(risk('note', "A conflict stops it halfway: resolve, `git add`, then `git rebase --continue` (or `--skip` / `--abort`)."));
        return r;
      },
      undo: function (c) {
        var u = [];
        u.push(step("Stopped on a conflict? Go back to where the rebase began:", "git rebase --abort"));
        u.push(step("Finished? Rebase records your old tip in `ORIG_HEAD`:", "git reset --hard ORIG_HEAD"));
        u.push(step("Or find any earlier position in the reflog:", "git reflog"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--autostash')) s.push(step("Rebasing with a dirty working tree? Let it stash and restore your changes for you:", "git rebase --autostash"));
        s.push(step("Not ready to rewrite? A merge keeps history and is easy to undo:", "git merge --no-ff"));
        return s;
      }
    },

    merge: {
      badge: function (c) {
        if (has(c, '--squash')) return { label: 'squashes the branch', tone: 'note' };
        if (has(c, '--no-commit')) return { label: 'stops before committing', tone: 'note' };
        return { label: 'joins history', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--strategy-option')) r.push(risk('bad', "Conflicting lines are resolved automatically without asking — one side is chosen for you."));
        if (has(c, '--squash')) r.push(risk('note', "Brings the changes but records no merge — git still treats the branch as unmerged, and a later merge will try to replay those commits."));
        if (has(c, '--no-commit')) r.push(risk('note', "Stops before committing: the merge sits half-done, staged, until you commit or abort."));
        if (has(c, '--allow-unrelated-histories')) r.push(risk('note', "Joins two histories with no common ancestor — usually what you want only when importing another repo."));
        if (has(c, '--ff-only')) r.push(risk('good', "Refuses to make a merge commit: only fast-forwards."));
        r.push(risk('note', "On a conflict it stops halfway until you resolve and commit, or `git merge --abort`."));
        return r;
      },
      undo: function (c) {
        var u = [];
        u.push(step("Conflicted or half-done? Put everything back:", "git merge --abort"));
        u.push(step("Already committed? Merge recorded the old tip in `ORIG_HEAD`:", "git reset --hard ORIG_HEAD"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--ff-only')) s.push(step("Want to know it's safe before it happens? Refuse rather than make a merge commit:", "git merge --ff-only"));
        if (has(c, '--strategy-option')) s.push(step("Want to see the conflicts yourself? Stop before committing:", "git merge --no-commit"));
        return s;
      }
    },

    'cherry-pick': {
      badge: function (c) {
        return { label: 'copies a commit', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('note', "Each pick is a new commit with a new SHA. The original stays where it was — so the same change exists twice. Reverting the original won't revert the pick."));
        if (has(c, '--no-commit')) r.push(risk('note', "Applies the changes without committing — stage and commit them yourself (or pick several, then one commit)."));
        if (has(c, '--mainline')) r.push(risk('note', "With `-m`, the commit is a merge and the number picks which parent counts as the mainline."));
        r.push(risk('note', "A conflict stops it halfway: resolve, `git add`, then `git cherry-pick --continue` (or `--skip` / `--abort`)."));
        return r;
      },
      undo: function (c) {
        var u = [];
        u.push(step("Stopped on a conflict? Abort it:", "git cherry-pick --abort"));
        u.push(step("Finished? One pick is one commit — move your branch back:", "git reset --hard HEAD~1"));
        u.push(step("Picked several? Go to where you were before, from the reflog:", "git reflog"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--no-commit')) s.push(step("Want to combine several picks into one commit? Apply them first:", "git cherry-pick -n <commits>"));
        return s;
      }
    },

    revert: {
      badge: function (c) {
        return { label: 'adds an undo commit', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('good', "Nothing is rewritten — a new commit undoes the change, so it's safe on shared history."));
        if (has(c, '--mainline')) r.push(risk('note', "Reverting a merge only reverses its diff — the merge itself stays in history. Re-merging that branch later won't bring the changes back."));
        if (has(c, '--no-commit')) r.push(risk('note', "Applies the inverse without committing — review it first."));
        r.push(risk('note', "A conflict stops it halfway: resolve, `git add`, then `git revert --continue` (or `--abort`)."));
        return r;
      },
      undo: function (c) {
        var u = [];
        u.push(step("It's itself a commit — revert the revert:", "git revert <the-revert>"));
        u.push(step("Stopped on a conflict? Abort it:", "git revert --abort"));
        return u;
      },
      instead: function () { return []; }
    },

    branch: {
      badge: function (c) {
        if (has(c, '-D')) return { label: 'force-deletes a branch', tone: 'bad' };
        if (has(c, '-d')) return { label: 'deletes a branch', tone: 'note' };
        return { label: 'organises branches', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '-D')) r.push(risk('bad', "Force-deletes even if the branch isn't merged. Its unmerged commits become unreachable — the delete output prints the branch's SHA, so keep it."));
        if (has(c, '-d')) r.push(risk('good', "The safe delete: refuses if the branch isn't merged."));
        if (has(c, '--force')) r.push(risk('note', "Moves the branch to another commit; its old tip stays in the reflog."));
        if (has(c, '-M')) r.push(risk('note', "Renames and overwrites an existing branch of that name."));
        if (has(c, '-m')) r.push(risk('note', "Renames the branch (and its reflog and config)."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '-D') || has(c, '-d')) {
          u.push(step("Deleted the wrong branch? Re-create it from the SHA the delete printed:", "git branch <name> <sha>"));
          u.push(step("Didn't keep the SHA? Look for unreachable commits:", "git fsck --lost-found"));
        } else if (has(c, '-m') || has(c, '-M')) {
          u.push(step("Rename it back:", "git branch -m <new> <old>"));
        } else if (has(c, '--force')) {
          u.push(step("The branch's old tip is in its reflog:", "git reflog show <branch>"));
        } else {
          u.push(step("Listing only — nothing to undo. `git branch` without a name just reads."));
        }
        return u;
      },
      instead: function (c) {
        var s = [];
        if (has(c, '-D')) s.push(step("Not sure it's merged? Ask git first:", "git branch --merged"));
        if (!has(c, '-D') && !has(c, '-d') && c.positionals.length === 1) s.push(step("Branch first, switch second — or do both:", "git switch -c <name>"));
        return s;
      }
    },

    tag: {
      badge: function (c) {
        if (has(c, '--force')) return { label: 'moves a tag', tone: 'bad' };
        if (has(c, '--delete')) return { label: 'deletes a tag', tone: 'note' };
        return { label: 'labels a commit', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--force')) r.push(risk('bad', "Moves an existing tag. Tags are meant to be permanent — if it was already pushed, you'd force-push it too, and anyone who fetched keeps the old one until they fetch with `--force`."));
        if (has(c, '--delete')) r.push(risk('note', "Deletes the tag locally only. The remote tag is still there until you delete it there too."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '--delete')) u.push(step("The delete output prints the old SHA — put the tag back:", "git tag <name> <sha>"));
        else u.push(step("Nothing to undo — tagging only adds a name for a commit."));
        return u;
      },
      instead: function () { return []; }
    },

    stash: {
      badge: function (c) {
        var a = stashAction(c);
        if (a === 'clear') return { label: 'deletes all stashes', tone: 'bad' };
        if (a === 'drop') return { label: 'deletes a stash entry', tone: 'bad' };
        if (a === 'pop' || a === 'apply') return { label: 'brings changes back', tone: 'note' };
        return { label: 'shelves your changes', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        var a = stashAction(c);
        if (a === 'pop') r.push(risk('note', "Applies the newest stash and drops it. If the apply conflicts, the stash is kept — resolve, then `git stash drop`."));
        if (a === 'drop') r.push(risk('bad', "Deletes that stash entry. It's a commit, so the drop output prints its SHA — keep it, or use the recovery recipe below."));
        if (a === 'clear') r.push(risk('bad', "Removes every stash entry. They become unreachable commits — only the recovery recipe below finds them again."));
        if (a === 'apply') r.push(risk('good', "Like `pop`, but keeps the stash in the list even if it applies cleanly."));
        if (has(c, '--all')) r.push(risk('note', "Ignored and untracked files are stashed too — and then cleaned up with `git clean`."));
        else if (has(c, '--include-untracked')) r.push(risk('note', "Untracked files are stashed too — and then cleaned up with `git clean`."));
        return r;
      },
      undo: function (c) {
        var u = [];
        var a = stashAction(c);
        if (a === 'pop' || a === 'apply') {
          u.push(step("The stash is still in the list — list it, then drop it once you're happy:", "git stash list\ngit stash drop"));
        } else if (a === 'drop' || a === 'clear') {
          u.push(step("Dropped a stash by mistake? The docs' recipe finds unreachable stash commits:", "git fsck --unreachable | grep commit | cut -d' ' -f3 | xargs git log --merges --no-walk --grep=WIP"));
          u.push(step("Then bring the one you want back by its SHA:", "git stash apply <sha>"));
        } else {
          u.push(step("Put the changes straight back:", "git stash pop"));
          u.push(step("See what's on the shelf:", "git stash list"));
        }
        return u;
      },
      instead: function (c) {
        var s = [];
        if (stashAction(c) === 'pop') s.push(step("Not sure? Apply without dropping the stash:", "git stash apply"));
        if (stashAction(c) === 'clear') s.push(step("Drop them one at a time instead:", "git stash drop"));
        return s;
      }
    },

    push: {
      badge: function (c) {
        if (has(c, '--mirror') || (has(c, '--prune') && has(c, '--all'))) return { label: 'may delete remote refs', tone: 'bad' };
        if (has(c, '--force')) return { label: 'overwrites the remote', tone: 'bad' };
        if (has(c, '--delete')) return { label: 'deletes a remote branch', tone: 'bad' };
        if (has(c, '--force-with-lease')) return { label: 'safer overwrite', tone: 'good' };
        if (has(c, '--dry-run')) return { label: 'dry run — changes nothing', tone: 'good' };
        return { label: 'updates the remote', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--force')) r.push(risk('bad', "Overwrites the remote branch even if it has commits you don't have. Commits that existed only on the remote are dropped, and anyone who already pulled them is now out of sync."));
        if (has(c, '--force-with-lease')) r.push(risk('good', "Like `--force`, but refuses if the remote moved since you last fetched — so you won't overwrite someone else's push."));
        if (has(c, '--mirror')) r.push(risk('bad', "Pushes every ref and deletes anything on the remote that isn't in your local repo. Don't run this against a repo other people push to."));
        if (has(c, '--prune') && (has(c, '--all') || has(c, '--mirror'))) r.push(risk('bad', "Deletes remote branches that have no local counterpart. Their commits stay on the server until it garbage-collects."));
        if (has(c, '--all')) r.push(risk('note', "Pushes every one of your local branches, not just the current one."));
        if (has(c, '--tags')) r.push(risk('note', "Pushes every tag, including old ones. Use `--follow-tags` when you only want the tags on commits you're sending."));
        if (has(c, '--delete')) r.push(risk('bad', "The branch disappears from the server. Commits stay reachable by SHA until the server garbage-collects, but anyone who doesn't have them loses easy access."));
        if (has(c, '--no-verify')) r.push(risk('note', "The `pre-push` hook is skipped."));
        if (!r.length && !c.positionals.length) r.push(risk('note', "No branch named: git pushes the current branch to its upstream — or errors if it has none."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '--delete')) {
          u.push(step("Push the branch back from a commit you still have (use the SHA the delete showed):", "git push origin <sha>:refs/heads/<branch>"));
        } else if (has(c, '--mirror') || has(c, '--prune')) {
          u.push(step("Deleted a remote branch? Push it back from a copy that still has it:", "git push origin <sha>:refs/heads/<branch>"));
        } else if (has(c, '--force')) {
          u.push(step("The remote branch's old tip is in its remote-tracking reflog:", "git reflog show refs/remotes/origin/<branch>"));
          u.push(step("Force the remote back to that SHA (overwrites again):", "git push --force-with-lease origin <old-sha>:<branch>"));
          u.push(step("Pushed by mistake? Move your branch back, then force the remote back:", "git reset --hard HEAD~1\ngit push --force-with-lease"));
        } else {
          u.push(step("A plain push only adds to the remote — nothing is lost. Pushed the wrong commits? Move your branch back and overwrite the remote:", "git reset --hard HEAD~1\ngit push --force-with-lease"));
        }
        return u;
      },
      instead: function (c) {
        var s = [];
        if (has(c, '--force')) s.push(step("Same job, but refuses to overwrite if someone pushed after your last fetch:", "git push --force-with-lease"));
        if (has(c, '--tags')) s.push(step("Push only the tags on the commits you're sending:", "git push --follow-tags"));
        if (has(c, '--mirror')) s.push(step("See what would happen before anything is deleted:", "git push --mirror --dry-run"));
        else if (has(c, '--all') || has(c, '--delete')) s.push(step("See what would happen first:", "git push --dry-run --prune"));
        return s;
      }
    },

    pull: {
      badge: function (c) {
        if (has(c, '--rebase')) return { label: 'rebases your work onto the remote', tone: 'note' };
        if (has(c, '--ff-only')) return { label: 'fast-forward only', tone: 'good' };
        return { label: 'brings commits in', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--rebase')) r.push(risk('note', "Your local commits are replayed on top of the remote's with new hashes. They aren't on the remote, so this only rewrites your side."));
        else r.push(risk('note', "If the histories diverged, pull makes a merge commit you didn't ask for. `--rebase` replays your commits instead; `--ff-only` refuses."));
        if (has(c, '--squash')) r.push(risk('note', "Doesn't record the merge — git still treats the remote branch as unmerged."));
        if (has(c, '--strategy-option')) r.push(risk('bad', "Conflicting lines are resolved automatically without asking."));
        r.push(risk('note', "A conflict stops it halfway: resolve, `git add`, then commit (if it merged) or `git rebase --continue` (if it rebased)."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '--rebase')) u.push(step("Conflicted? Back out of the rebase:", "git rebase --abort"));
        else u.push(step("Conflicted? Back out of the merge:", "git merge --abort"));
        u.push(step("Pull recorded the old tip in `ORIG_HEAD` — put the branch back:", "git reset --hard ORIG_HEAD"));
        u.push(step("Or find where you were:", "git reflog"));
        return u;
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--ff-only')) s.push(step("Only want it if it fits without a merge commit?", "git pull --ff-only"));
        if (!has(c, '--rebase')) s.push(step("Or keep history linear on a dirty tree:", "git pull --rebase --autostash"));
        return s;
      }
    },

    fetch: {
      badge: function (c) {
        if (has(c, '--prune')) return { label: 'forgets remote-tracking refs', tone: 'note' };
        return { label: 'reads the remote', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--prune')) r.push(risk('note', "Deletes remote-tracking refs for branches gone on the server. Your local branches are untouched, and fetching again brings the ref back if the branch still exists there."));
        if (has(c, '--depth')) r.push(risk('note', "Shallow history: old commits are cut off. `git fetch --unshallow` restores the full history."));
        if (has(c, '--tags')) r.push(risk('note', "Fetches every tag, not just the ones on branches you asked for."));
        return r;
      },
      undo: function (c) {
        return [step("Nothing local to undo — fetch only reads. `--prune` just forgets remote-tracking refs; the server is untouched.")];
      },
      instead: function () { return []; }
    },

    clone: {
      badge: function (c) {
        if (has(c, '--mirror') || has(c, '--bare')) return { label: 'makes a bare copy', tone: 'note' };
        return { label: 'makes a new copy', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--depth')) r.push(risk('note', "Shallow history is truncated, and `--depth` also turns on `--single-branch`. `git fetch --unshallow` restores the full history."));
        if (has(c, '--filter')) r.push(risk('note', "Partial clone: blobs arrive lazily, so later git operations may need the network."));
        if (has(c, '--mirror')) r.push(risk('note', "Bare mirror of every ref. A normal clone of the repo is `git clone --bare`."));
        return r;
      },
      undo: function (c) {
        return [step("It only created a new copy — nothing else changed. Delete the folder it made: `rm -rf <folder>` (only if you just ran it).")];
      },
      instead: function () { return []; }
    },

    init: {
      badge: function () {
        return { label: 'starts a new repo', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--bare')) r.push(risk('note', "Bare repository: no working tree, no files to edit."));
        if (has(c, '--initial-branch')) r.push(risk('note', "Sets the name of the first branch — newer git versions support this, older ones ignore it."));
        return r;
      },
      undo: function () {
        return [step("Delete the `.git` folder it created — only if you just ran `git init` in this folder:", "rm -rf .git")];
      },
      instead: function () { return []; }
    },

    add: {
      badge: function (c) {
        if (has(c, '--patch')) return { label: 'stages piece by piece', tone: 'good' };
        return { label: 'stages changes', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--force')) r.push(risk('note', "Adds ignored files too. From then on they're tracked, even if you later ignore them."));
        if (has(c, '--all')) r.push(risk('note', "Stages every change in the whole repo — including deletions — even from a subdirectory."));
        if (has(c, '--update')) r.push(risk('note', "Only modified and deleted tracked files are staged — new files are not."));
        if (has(c, '--patch')) r.push(risk('good', "You pick each hunk — the safest way to stage."));
        return r;
      },
      undo: function () {
        return [step("Unstage it again:", "git restore --staged <file>"), step("Or unstage everything:", "git reset")];
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--patch')) s.push(step("Commit only what you mean to: pick hunk by hunk.", "git add -p"));
        return s;
      }
    },

    rm: {
      badge: function (c) {
        if (has(c, '--cached')) return { label: 'stops tracking a file', tone: 'note' };
        return { label: 'deletes a file', tone: 'bad' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--force')) r.push(risk('bad', "Removes the file even if it has uncommitted changes — that modified copy is gone. The last committed version is still in HEAD."));
        if (has(c, '--cached')) r.push(risk('note', "Stops tracking the file but keeps it on disk. The next commit removes it from the repo."));
        else if (!has(c, '--force')) r.push(risk('note', "The file is deleted from disk and the deletion is staged."));
        return r;
      },
      undo: function () {
        return [
          step("Before committing: put the file back from HEAD (removes the staged deletion):", "git restore --source=HEAD --staged --worktree <file>"),
          step("Already committed: restore it from the commit before:", "git checkout HEAD~1 -- <file>")
        ];
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--cached')) s.push(step("Want to keep the file but stop tracking it?", "git rm --cached <file>"));
        return s;
      }
    },

    mv: {
      badge: function () {
        return { label: 'renames a file', tone: 'note' };
      },
      risks: function () {
        return [risk('note', "Renames and stages the rename — it doesn't commit.")];
      },
      undo: function () {
        return [step("Not committed yet? Move it back:", "git mv <new> <old>")];
      },
      instead: function () { return []; }
    },

    checkout: {
      badge: function (c) {
        if (c.positionals.indexOf('.') !== -1) return { label: 'throws away your edits', tone: 'bad' };
        if (has(c, '--force')) return { label: 'throws away your edits', tone: 'bad' };
        if (has(c, '-B')) return { label: 'resets an existing branch', tone: 'bad' };
        if (has(c, '--orphan')) return { label: 'branch with no history', tone: 'note' };
        if (has(c, '-b')) return { label: 'creates a branch', tone: 'good' };
        return { label: 'changes where you are', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (c.positionals.indexOf('.') !== -1) r.push(risk('bad', "Everything you've changed in tracked files is thrown away. It was never committed, so the reflog can't get it back. Untracked files survive."));
        if (c.paths.length) r.push(risk('note', "Each path after `--` is overwritten with the version from the branch or index — your edits to those files are gone."));
        if (c.positionals.length && c.positionals.indexOf('.') === -1 && !has(c, '-b') && !has(c, '-B') && !has(c, '--orphan')) {
          r.push(risk('note', "If this name is both a branch and a file, git picks the branch. `git checkout -- <path>` is how you mean the file."));
        }
        if (has(c, '--force')) r.push(risk('bad', "Local changes are thrown away when switching branches."));
        if (has(c, '-B')) r.push(risk('bad', "If the branch already exists, it's reset to where you are now — its old tip is only in the reflog."));
        if (has(c, '--orphan')) r.push(risk('note', "The new branch starts with no history. The next commit has no parent — an unrelated root."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (c.positionals.indexOf('.') !== -1 || c.paths.length) {
          u.push(step("The overwritten content was never committed, so git has no copy. If it was staged first, it's a dangling blob:", "git fsck --lost-found"));
        }
        if (has(c, '-B')) u.push(step("The branch's old tip is in its reflog — then move the branch back:", "git reflog show <branch>\ngit branch -f <branch> <sha>"));
        if (has(c, '-b')) u.push(step("Go back to the previous branch, then delete the new one:", "git switch -\ngit branch -d <name>"));
        if (!u.length) {
          u.push(step("Go back to the branch you were on before:", "git switch -"));
          u.push(step("Made commits on a detached HEAD? Give them a branch before you leave:", "git switch -c <name>"));
        }
        return u;
      },
      instead: function (c) {
        var s = [];
        if (c.positionals.indexOf('.') !== -1) s.push(step("The modern spelling, clearer about what it overwrites:", "git restore ."));
        if (c.paths.length) s.push(step("The modern spelling for files:", "git restore <path>"));
        if (has(c, '-b')) s.push(step("The modern spelling for a new branch:", "git switch -c <name>"));
        return s;
      }
    },

    restore: {
      badge: function (c) {
        if (has(c, '--staged') && !has(c, '--worktree')) return { label: 'unstages', tone: 'good' };
        return { label: 'overwrites your edits', tone: 'bad' };
      },
      risks: function (c) {
        var r = [];
        if (!has(c, '--staged')) r.push(risk('bad', "Restores working-tree files from the index (or `--source`) — your edits to those files are gone. They were never committed."));
        else r.push(risk('note', "Only the index is touched: the file keeps your changes but is no longer staged (a new file becomes untracked)."));
        if (has(c, '--source')) r.push(risk('note', "Takes the content from another commit or branch, not from the index."));
        return r;
      },
      undo: function (c) {
        if (has(c, '--staged')) return [step("Stage it again:", "git add <file>")];
        return [step("The overwritten content was never committed. If it was staged first, look for the dangling blob:", "git fsck --lost-found")];
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--staged')) s.push(step("Want to look before it changes? Show it first:", "git diff"));
        return s;
      }
    },

    switch: {
      badge: function (c) {
        if (has(c, '--force')) return { label: 'throws away your edits', tone: 'bad' };
        if (has(c, '--force-create')) return { label: 'resets an existing branch', tone: 'bad' };
        if (has(c, '--orphan')) return { label: 'branch with no history', tone: 'note' };
        if (has(c, '--create')) return { label: 'creates a branch', tone: 'good' };
        if (has(c, '--detach')) return { label: 'detaches HEAD', tone: 'note' };
        return { label: 'changes where you are', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--force')) r.push(risk('bad', "Local changes that would be in the way are thrown away."));
        if (has(c, '--force-create')) r.push(risk('bad', "If the branch exists, it's reset to where you are — its old tip is only in the reflog."));
        if (has(c, '--detach')) r.push(risk('note', "You're on a commit with no branch. Commits made here can be lost when you switch away — give them a branch first."));
        return r;
      },
      undo: function (c) {
        var u = [];
        if (has(c, '--create')) u.push(step("Go back to the previous branch, then delete the new one:", "git switch -\ngit branch -d <name>"));
        else if (has(c, '--force-create')) u.push(step("The branch's old tip is in its reflog:", "git reflog show <branch>\ngit branch -f <branch> <sha>"));
        else u.push(step("Go back to the branch you were on before:", "git switch -"));
        return u;
      },
      instead: function () { return []; }
    },

    clean: {
      badge: function (c) {
        if (has(c, '--dry-run')) return { label: 'dry run — deletes nothing', tone: 'good' };
        return { label: 'deletes untracked files', tone: 'bad' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('bad', "Untracked files were never in git's history — there is no copy to restore them from. Deleted means gone."));
        if (has(c, '-x')) r.push(risk('bad', "Also deletes ignored files: `node_modules`, build output, and your `.env` if it's ignored."));
        if (has(c, '-X')) r.push(risk('note', "Deletes only ignored files — other untracked files are left alone."));
        if (has(c, '-d')) r.push(risk('note', "Untracked folders are removed too, not just files."));
        if (!has(c, '--force') && !has(c, '--dry-run')) r.push(risk('note', "Without `-f` or `--dry-run`, git clean does nothing unless `clean.requireForce` is off."));
        return r;
      },
      undo: function () {
        return [
          step("Nothing to undo — untracked files aren't in git. Next time list them first:", "git clean -nd"),
          step("If the files were ever staged before, a dangling blob may hold them:", "git fsck --lost-found")
        ];
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--dry-run')) s.push(step("See exactly what would be deleted before it's gone:", "git clean -nd"));
        s.push(step("Or pick interactively, item by item:", "git clean -i"));
        if (has(c, '-x')) s.push(step("Check what your ignore rules are hiding first:", "git status --ignored"));
        return s;
      }
    },

    apply: {
      badge: function (c) {
        if (has(c, '--check')) return { label: 'checks only — changes nothing', tone: 'good' };
        return { label: 'patches your files', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('note', "Modifies files without creating a commit — the patch is applied, not saved."));
        if (has(c, '--reverse')) r.push(risk('note', "Reverse mode: applies the patch backwards, undoing it."));
        if (has(c, '--3way')) r.push(risk('bad', "Fall back to a 3-way merge — conflict markers may be left in your files."));
        if (has(c, '--index')) r.push(risk('note', "Also patches the index — the change becomes staged."));
        return r;
      },
      undo: function () {
        return [
          step("Not committed yet? Reverse the same patch:", "git apply -R <patch>"),
          step("Files are tracked? Put them back from HEAD:", "git restore <files>")
        ];
      },
      instead: function (c) {
        var s = [];
        if (!has(c, '--check')) s.push(step("Try it without touching anything first:", "git apply --check <patch>"));
        return s;
      }
    },

    remote: {
      badge: function () {
        return { label: 'manages your remotes', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        var a = c.positionals[0] || '';
        if (a === 'set-url') r.push(risk('note', "Changes where fetch and push go for that remote. Run `git remote -v` to see the old URL first — it isn't logged anywhere."));
        if (a === 'remove' || a === 'rm') r.push(risk('note', "Forgets the remote and its remote-tracking refs. Local branches are untouched."));
        if (has(c, '--prune')) r.push(risk('note', "Only forgets remote-tracking refs for branches gone on the server."));
        return r;
      },
      undo: function () {
        return [
          step("Check the current URLs, then set it back:", "git remote -v\ngit remote set-url <name> <old-url>"),
          step("Removed a remote? Add it back with the same name and URL:", "git remote add <name> <url>")
        ];
      },
      instead: function () { return []; }
    },

    submodule: {
      badge: function () {
        return { label: 'manages submodules', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        var a = c.positionals[0] || '';
        if (a === 'deinit') r.push(risk('note', "Removes the submodule's files from your working tree. `git submodule update --init` brings them back."));
        if (has(c, '--force')) r.push(risk('bad', "Forces it even when there are local changes inside the submodule — those can be lost."));
        return r;
      },
      undo: function () {
        return [step("Bring the submodule's files back:", "git submodule update --init --recursive")];
      },
      instead: function () { return []; }
    },

    worktree: {
      badge: function () {
        return { label: 'manages extra checkouts', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        var a = c.positionals[0] || '';
        if (a === 'remove') r.push(risk('note', "Deletes the worktree's folder. With uncommitted changes it refuses unless `--force`."));
        if (a === 'prune') r.push(risk('note', "Only forgets worktrees whose folders you already deleted."));
        return r;
      },
      undo: function () {
        return [step("Remove the worktree you added:", "git worktree remove <path>")];
      },
      instead: function () { return []; }
    },

    bisect: {
      badge: function () {
        return { label: 'checks out commits step by step', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        r.push(risk('note', "It checks out commits as it goes (detached HEAD). Resolve when done with `git bisect reset`."));
        if ((c.positionals[0] || '') === 'run') r.push(risk('note', "`run` executes your command at every step — make sure it's safe to run repeatedly."));
        return r;
      },
      undo: function () {
        return [step("Stop bisecting and go back to the branch you started on:", "git bisect reset")];
      },
      instead: function () { return []; }
    },

    config: {
      badge: function (c) {
        if (has(c, '--global')) return { label: 'changes every repo', tone: 'note' };
        return { label: 'changes your settings', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--global')) r.push(risk('note', "`--global` changes your settings for every repo on this machine. Many people mean `--local`."));
        if (has(c, '--unset')) r.push(risk('note', "If the key appears more than once, `--unset` removes only one value; `--unset-all` removes them all."));
        return r;
      },
      undo: function () {
        return [step("See the current value, then set it back:", "git config --list --show-origin"), step("Set the old value again:", "git config <scope> <key> <old-value>")];
      },
      instead: function () { return []; }
    },

    gc: {
      badge: function (c) {
        if (has(c, '--prune') && flagVal(c, '--prune') === 'now') return { label: 'prunes immediately', tone: 'note' };
        return { label: 'tidies the repo', tone: 'note' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--prune') && flagVal(c, '--prune') === 'now') r.push(risk('note', "`--prune=now` skips the 2-week grace period for loose objects. Reflogs still protect commits (gc only expires reflog entries older than `gc.reflogExpire`, 90 days by default)."));
        r.push(risk('note', "To really wipe old history: `git reflog expire --expire=now --all` then `git gc --prune=now` — after that, unreachable commits are gone."));
        if (has(c, '--aggressive')) r.push(risk('note', "`--aggressive` redoes all compression — it takes much longer for usually little gain."));
        return r;
      },
      undo: function () {
        return [step("Nothing to undo — gc only tidies reachable history. Commits you were keeping only in the reflog are gone once pruned.")];
      },
      instead: function () { return []; }
    },

    fsck: {
      badge: function (c) {
        if (has(c, '--lost-found')) return { label: 'writes recovered objects', tone: 'note' };
        return { label: 'reads only', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        if (has(c, '--lost-found')) r.push(risk('note', "Writes recovered objects into `.git/lost-found/` — the only thing it changes."));
        else r.push(risk('good', "Read-only: it checks the repo and reports, and doesn't change anything."));
        return r;
      },
      undo: function (c) {
        if (has(c, '--lost-found')) return [step("It only wrote into `.git/lost-found/` — delete that folder if you don't need it:", "rm -rf .git/lost-found")];
        return [step("Nothing to undo — `git fsck` only reads.")];
      },
      instead: function () { return []; }
    },

    reflog: {
      badge: function (c) {
        var a = c.positionals[0] || 'show';
        if (a === 'expire') return { label: 'shrinks the safety net', tone: 'bad' };
        return { label: 'reads only', tone: 'good' };
      },
      risks: function (c) {
        var r = [];
        var a = c.positionals[0] || 'show';
        if (a === 'expire') r.push(risk('bad', "Expires reflog entries. After that, `git gc` can delete the commits those entries were keeping alive."));
        return r;
      },
      undo: function (c) {
        var a = c.positionals[0] || 'show';
        if (a === 'expire') return [step("You can't un-expire entries — the old positions are gone.")];
        return [step("Nothing to undo — it only reads your history.")];
      },
      instead: function () { return []; }
    },

    archive: {
      badge: function () {
        return { label: 'writes an archive', tone: 'note' };
      },
      risks: function () {
        return [risk('note', "Writes an archive of the tree at that commit — it doesn't include your working-tree changes.")];
      },
      undo: function () {
        return [step("Delete the archive file it made.")];
      },
      instead: function () { return []; }
    }
  };

  /* ---------------------------------------------------------------- *
   *  view model
   * ---------------------------------------------------------------- */

  function explain(p) {
    var entry = p.entry;
    var rules = RULES[p.sub] || {};
    var i;

    var badge = null;
    if (rules.badge) badge = rules.badge(p) || null;
    if (!badge) {
      if (entry.readOnly) badge = { label: 'reads only', tone: 'good' };
      else {
        var bad = false;
        for (i = 0; i < p.flags.length; i++) if (p.flags[i].entry.tone === 'bad') bad = true;
        badge = { label: bad ? 'changes things' : 'runs', tone: bad ? 'bad' : 'note' };
      }
    }

    var risks = [];
    if (rules.risks) risks = rules.risks(p) || [];
    else {
      for (i = 0; i < p.flags.length; i++) {
        if (p.flags[i].entry.tone === 'bad') risks.push(risk('bad', p.flags[i].entry.say));
      }
    }

    var undo = [];
    if (rules.undo) undo = rules.undo(p) || [];
    if (!undo.length) {
      undo = [step(entry.readOnly ? "Nothing to undo — this command only reads." : "Check `git reflog` for where things were before this command.")];
    }

    var instead = [];
    if (rules.instead) instead = rules.instead(p) || [];

    var flags = p.flags.map(function (f) {
      var label = f.entry.names.join(' / ');
      if (f.entry.takesValue) label += ' ' + (f.entry.valueName ? '<' + f.entry.valueName + '>' : '<value>');
      return { label: label, say: f.entry.say, tone: f.entry.tone || 'note', names: f.entry.names.slice() };
    });

    var argDefs = entry.args || [];
    var positionals = p.positionals.map(function (val, idx) {
      var say = argDefs[idx] || 'argument';
      return { value: val, say: say };
    });

    var globals = p.globals.map(function (g) {
      return {
        label: g.name + (g.def && g.def.value ? ' <' + (g.value == null ? 'value' : g.value) + '>' : ''),
        say: g.def ? g.def.say : 'an option we don’t know',
        tone: 'note'
      };
    });

    return {
      type: 'command',
      raw: p.raw,
      headline: p.raw,
      sub: p.sub,
      subTyped: p.subTyped,
      header: 'GIT-' + p.sub.toUpperCase() + '(1)',
      title: entry.say,
      readOnly: !!entry.readOnly,
      badge: badge,
      notes: (p.alias ? p.notes.concat('`' + p.alias.name + '` is your alias for `git ' + p.alias.expansion + '`.') : p.notes.slice()),
      globals: globals,
      flags: flags,
      positionals: positionals,
      unknowns: p.unknownFlags.map(function (u) {
        return { value: u, say: "Not in the dictionary yet. `git " + p.sub + " --help` or the manual page has it." };
      }),
      paths: p.paths.slice(),
      risks: risks,
      undo: undo,
      instead: instead
    };
  }

  function unresolved(p) {
    var covered = (p.candidates || []).map(function (name) {
      return { name: name, covered: !!(root.DICT && root.DICT[name]) };
    });
    return {
      type: 'unresolved',
      raw: p.raw,
      how: p.how,
      subTyped: p.subTyped,
      candidates: covered,
      suggest: p.suggest || [],
      globals: (p.globals || []).map(function (g) {
        return {
          label: g.name + (g.def && g.def.value ? ' <' + (g.value == null ? 'value' : g.value) + '>' : ''),
          say: g.def ? g.def.say : 'an option we don’t know'
        };
      })
    };
  }

  /* ---------------------------------------------------------------- *
   *  entry point
   * ---------------------------------------------------------------- */

  function analyze(input, dict, aliases) {
    dict = dict || root.DICT || {};
    var raw = String(input == null ? '' : input);
    var out = { raw: raw, results: [], skipped: [], shell: /`|\$\(/.test(raw) };
    var segs = splitSegments(raw);
    for (var i = 0; i < segs.length; i++) {
      var p = parseSegment(segs[i], dict, aliases || {});
      if (p.kind === 'git') {
        if (p.entry) out.results.push(explain(p));
        else out.results.push(unresolved(p));
      } else {
        out.skipped.push(segs[i]);
      }
    }
    return out;
  }

  function toMarkdown(report) {
    var lines = [];
    report.results.forEach(function (r) {
      if (r.type === 'unresolved') {
        lines.push('$ ' + r.raw);
        if (r.how === 'ambiguous') lines.push('Ambiguous — could be: ' + r.candidates.map(function (c) { return c.name; }).join(', '));
        else if (r.how === 'other') lines.push('A real git command, but not written up yet.');
        else if (r.how === 'bare') lines.push('Just git — add a command.');
        else lines.push('Not in the dictionary.');
        lines.push('');
        return;
      }
      lines.push('$ ' + r.headline);
      lines.push(r.header.replace('(1)', '') + ' — ' + r.title);
      if (r.badge) lines.push('[' + r.badge.label.toUpperCase() + ']');
      lines.push('');
      if (r.flags.length || r.positionals.length) {
        lines.push('EVERY FLAG');
        r.flags.forEach(function (f) { lines.push('- ' + f.label + ': ' + f.say); });
        r.positionals.forEach(function (p) { lines.push('- ' + p.value + ': ' + p.say); });
        r.unknowns.forEach(function (u) { lines.push('- ' + u.value + ': ' + u.say); });
        lines.push('');
      }
      if (r.risks.length) {
        lines.push('WHAT COULD GO WRONG');
        r.risks.forEach(function (k) { lines.push((k.tone === 'bad' ? '! ' : '- ') + k.text); });
        lines.push('');
      }
      lines.push('HOW TO UNDO IT');
      r.undo.forEach(function (u) {
        lines.push('- ' + u.say);
        if (u.code) lines.push('  ' + u.code.replace(/\n/g, '\n  '));
      });
      lines.push('');
      if (r.instead.length) {
        lines.push('TRY THIS INSTEAD');
        r.instead.forEach(function (s) {
          lines.push('- ' + s.say);
          if (s.code) lines.push('  ' + s.code);
        });
        lines.push('');
      }
    });
    lines.push('— gitsplain');
    return lines.join('\n');
  }

  // Read lines pasted from a gitconfig [alias] section (or bare "co checkout" lines).
  // Shell aliases (starting with "!") are left out — we can't explain shell.
  function parseAliases(text) {
    var out = {};
    var lines = String(text == null ? '' : text).split(/\r?\n/);
    var inAlias = true;
    for (var i = 0; i < lines.length; i++) {
      var t = lines[i].trim();
      if (!t || t.charAt(0) === '#' || t.charAt(0) === ';') continue;
      if (t.charAt(0) === '[') { inAlias = /^\[alias\]/i.test(t); continue; }
      if (!inAlias) continue;
      var eq = t.indexOf('=');
      var name, exp;
      if (eq !== -1) { name = t.slice(0, eq).trim(); exp = t.slice(eq + 1).trim(); }
      else {
        var m = /^(\S+)\s+(.+)$/.exec(t);
        if (!m) continue;
        name = m[1]; exp = m[2];
      }
      if (!name || !exp) continue;
      if (exp.charAt(0) === '!') continue;
      out[name] = exp;
    }
    return out;
  }
  GS.parseAliases = parseAliases;
  GS.splitSegments = splitSegments;
  GS.tokenize = tokenize;
  GS.parseSegment = parseSegment;
  GS.analyze = analyze;
  GS.toMarkdown = toMarkdown;
  GS._rules = RULES;
  GS._has = has;
})(typeof window !== 'undefined' ? window : this);
