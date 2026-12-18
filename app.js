/* gitsplain — app.js
 * Wires the page to GS.analyze. Everything runs in this tab: no network,
 * no tracking. The command (and your aliases) live in the URL hash so they
 * can be shared.
 */
(function () {
  'use strict';

  var GS = window.GS;
  var DICT = window.DICT || {};
  var EG = window.EG || {};
  var input = document.getElementById('cmd');
  var output = document.getElementById('out');
  var examples = document.getElementById('examples');
  var toastEl = document.getElementById('toast');
  var aliasInput = document.getElementById('aliases');
  var indexPanel = document.getElementById('index-panel');
  var indexList = document.getElementById('index-list');
  var indexMeta = document.getElementById('index-meta');
  var brokeList = document.getElementById('broke-list');
  var brokeOut = document.getElementById('broke-out');
  var broke = document.getElementById('broke');

  function showProblem(msg) {
    try {
      var box = document.getElementById('out');
      if (!box) return;
      var p = document.createElement('p');
      p.className = 'note';
      p.textContent = 'Something went wrong: ' + msg;
      box.insertBefore(p, box.firstChild);
    } catch (e) {}
  }

  window.addEventListener('error', function (e) {
    if (e && e.message) {
      showProblem(e.message + (e.filename ? ' (' + String(e.filename).split('/').pop() + ':' + e.lineno + ')' : ''));
    }
  });

  if (!GS) { showProblem('the explainer did not load — explain.js did not run.'); return; }
  if (!input || !output) return;

  /* ---------- state: the aliases box ---------- */

  var aliasText = '';
  var aliases = {};

  var EXAMPLES = [
    'git reset --hard HEAD~1',
    'git push --force',
    'git clean -fdx',
    'git checkout .',
    'git commit --amend',
    'git rebase -i HEAD~3',
    'git stash pop',
    'git branch -D old-feature'
  ];

  /* ---------- tiny DOM helpers ---------- */

  function add(el, children) {
    (Array.isArray(children) ? children : [children]).forEach(function (ch) {
      if (ch == null || ch === false) return;
      if (Array.isArray(ch)) add(el, ch);
      else if (ch.nodeType) el.appendChild(ch);
      else el.appendChild(document.createTextNode(String(ch)));
    });
    return el;
  }

  function h(tag, cls) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }

  // Text with `code` spans. Never innerHTML: everything is text nodes.
  function rich(str) {
    var out = [];
    var parts = String(str == null ? '' : str).split('`');
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      out.push(i % 2 ? h('code', null, parts[i]) : document.createTextNode(parts[i]));
    }
    return out;
  }

  function makeDocs(sub, label) {
    var a = h('a', 'doclink', label || ('git ' + sub + ' manual'));
    a.href = 'https://git-scm.com/docs/git-' + encodeURIComponent(sub);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }

  /* ---------- toast ---------- */

  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 1800);
  }

  /* ---------- clipboard ---------- */

  function fallbackCopy(str) {
    var ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    return ok;
  }

  function copy(str, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(str).then(
        function () { done(true); },
        function () { done(fallbackCopy(str)); }
      );
    } else {
      done(fallbackCopy(str));
    }
  }

  function copyButton(label, getText, okMsg) {
    var btn = h('button', 'act', label);
    btn.type = 'button';
    btn.addEventListener('click', function () {
      copy(getText(), function (ok) {
        toast(ok ? okMsg : 'Could not copy — long-press to select instead');
      });
    });
    return btn;
  }

  /* ---------- sections & code blocks ---------- */

  function section(label) {
    var s = h('section', 'sect');
    s.appendChild(h('h2', 'label', label));
    return s;
  }

  function codeBlock(code) {
    var wrap = h('div', 'codewrap');
    var pre = h('pre', 'code');
    var codeEl = h('code', null, code);
    pre.appendChild(codeEl);
    wrap.appendChild(pre);
    var btn = h('button', 'mini', 'copy');
    btn.type = 'button';
    btn.addEventListener('click', function () {
      copy(code, function (ok) {
        toast(ok ? 'Copied' : 'Could not copy');
        if (ok) {
          btn.textContent = 'copied';
          setTimeout(function () { btn.textContent = 'copy'; }, 1200);
        }
      });
    });
    wrap.appendChild(btn);
    return wrap;
  }

  function markerFor(tone) {
    if (tone === 'bad') return '!';
    if (tone === 'good') return '✓';
    return '·';
  }

  /* ---------- a flag's example command ---------- */

  function exampleFor(sub, names) {
    var m = EG[sub];
    if (!m || !names) return null;
    for (var i = 0; i < names.length; i++) {
      if (m[names[i]]) return m[names[i]];
    }
    return null;
  }

  /* ---------- rendering a command card ---------- */

  function renderCommand(r) {
    var tone = r.badge ? r.badge.tone : 'note';
    var card = h('article', 'card tone-' + tone);

    var head = h('header', 'card-head');
    head.appendChild(h('span', 'manref', r.header));
    if (r.badge) head.appendChild(h('span', 'stamp', r.badge.label));
    card.appendChild(head);

    card.appendChild(h('p', 'cmdline', r.headline));

    // NAME
    var name = section('NAME');
    var say = h('p', 'say');
    say.appendChild(h('b', 'cmdname', 'git ' + r.sub));
    say.appendChild(document.createTextNode(' — '));
    add(say, rich(r.title));
    name.appendChild(say);
    r.notes.forEach(function (note) {
      name.appendChild(h('p', 'remark', rich(note)));
    });
    card.appendChild(name);

    // options before the command (git -C …)
    if (r.globals.length) {
      var gl = section('BEFORE THE COMMAND');
      var gul = h('ul', 'items');
      r.globals.forEach(function (g) {
        var li = h('li', 'item');
        li.appendChild(h('code', 'flagname', g.label));
        li.appendChild(h('p', 'flagsay', rich(g.say)));
        gul.appendChild(li);
      });
      gl.appendChild(gul);
      card.appendChild(gl);
    }

    // EVERY FLAG (+ positionals, unknowns, paths)
    if (r.flags.length || r.positionals.length || r.unknowns.length || r.paths.length) {
      var fl = section('EVERY FLAG');
      var ul = h('ul', 'items');

      r.flags.forEach(function (f) {
        var li = h('li', 'item flag tone-' + f.tone);
        li.appendChild(h('code', 'flagname', f.label));
        li.appendChild(h('p', 'flagsay', rich(f.say)));
        var eg = exampleFor(r.sub, f.names);
        if (eg) {
          var eb = h('button', 'eg', 'e.g. ' + eg);
          eb.type = 'button';
          eb.title = 'Try this example';
          eb.addEventListener('click', function () { fill(eg); });
          li.appendChild(eb);
        }
        ul.appendChild(li);
      });

      r.positionals.forEach(function (p) {
        var li = h('li', 'item arg');
        li.appendChild(h('code', 'flagname', p.value));
        li.appendChild(h('p', 'flagsay', rich(p.say)));
        ul.appendChild(li);
      });

      r.unknowns.forEach(function (u) {
        var li = h('li', 'item flag unknown tone-note');
        li.appendChild(h('code', 'flagname', u.value));
        var s = h('p', 'flagsay');
        add(s, rich(u.say));
        s.appendChild(document.createTextNode(' '));
        s.appendChild(makeDocs(r.sub, 'Read the manual'));
        li.appendChild(s);
        ul.appendChild(li);
      });

      if (r.paths.length) {
        var pli = h('li', 'item arg path');
        pli.appendChild(h('code', 'flagname', r.paths.join(' ')));
        pli.appendChild(h('p', 'flagsay', rich('Everything after `--` is a path, not a flag.')));
        ul.appendChild(pli);
      }

      fl.appendChild(ul);
      card.appendChild(fl);
    }

    // WHAT COULD GO WRONG
    if (r.risks.length) {
      var rk = section('WHAT COULD GO WRONG');
      var rul = h('ul', 'items');
      r.risks.forEach(function (k) {
        var li = h('li', 'item risk tone-' + k.tone);
        li.appendChild(h('span', 'mark', markerFor(k.tone)));
        var rtext = h('span', 'risksay');
        add(rtext, rich(k.text));
        li.appendChild(rtext);
        rul.appendChild(li);
      });
      rk.appendChild(rul);
      card.appendChild(rk);
    }

    // HOW TO UNDO IT — always
    var un = section('HOW TO UNDO IT');
    var ol = h('ol', 'steps');
    r.undo.forEach(function (u) {
      var li = h('li', 'step');
      add(li, rich(u.say));
      if (u.code) li.appendChild(codeBlock(u.code));
      ol.appendChild(li);
    });
    un.appendChild(ol);
    card.appendChild(un);

    // TRY THIS INSTEAD
    if (r.instead.length) {
      var ins = section('TRY THIS INSTEAD');
      var iol = h('ol', 'steps');
      r.instead.forEach(function (s) {
        var li = h('li', 'step');
        add(li, rich(s.say));
        if (s.code) li.appendChild(codeBlock(s.code));
        iol.appendChild(li);
      });
      ins.appendChild(iol);
      card.appendChild(ins);
    }

    return card;
  }

  /* ---------- unresolved / unknown cards ---------- */

  function renderUnresolved(r) {
    var card = h('article', 'card tone-note');

    if (r.how === 'ambiguous') {
      card.appendChild(h('header', 'card-head', h('span', 'manref', 'AMBIGUOUS')));
      card.appendChild(h('p', 'cmdline', r.raw));
      var s1 = section('NOT ENOUGH OF THE NAME');
      s1.appendChild(h('p', 'say', rich(
        "git can't tell which command you mean either — `" + (r.subTyped || '') + "` is not enough of the name. It could be one of these:"
      )));
      var chips = h('div', 'chips');
      var rest = [];
      r.candidates.forEach(function (c) {
        if (c.covered) {
          var b = h('button', 'chip', c.name);
          b.type = 'button';
          b.addEventListener('click', function () { fill('git ' + c.name); });
          chips.appendChild(b);
        } else {
          rest.push(c.name);
        }
      });
      if (chips.childNodes.length) s1.appendChild(chips);
      if (rest.length) s1.appendChild(h('p', 'remark', rich(
        'Real git commands, not written up yet: ' + rest.map(function (n) { return '`' + n + '`'; }).join(', ') + '.'
      )));
      card.appendChild(s1);
      return card;
    }

    if (r.how === 'other') {
      var one = r.candidates && r.candidates.length ? r.candidates[0] : null;
      var name = (one && one.name) || r.subTyped || '';
      card.appendChild(h('header', 'card-head', h('span', 'manref', 'KNOWN COMMAND')));
      card.appendChild(h('p', 'cmdline', r.raw));
      var s2 = section('NOT WRITTEN UP YET');
      var p2 = h('p', 'say');
      p2.appendChild(h('code', null, 'git ' + name));
      p2.appendChild(document.createTextNode(" is a real git command — we just haven't written up its flags yet. "));
      p2.appendChild(makeDocs(name));
      s2.appendChild(p2);
      card.appendChild(s2);
      var s2b = section('HOW TO UNDO IT');
      s2b.appendChild(h('p', 'say', 'Check its manual page for the options that change things — and remember `git reflog` is usually your undo friend.'));
      card.appendChild(s2b);
      return card;
    }

    if (r.how === 'bare') {
      card.appendChild(h('header', 'card-head', h('span', 'manref', 'GIT(1)')));
      card.appendChild(h('p', 'cmdline', r.raw));
      var s3 = section('JUST GIT');
      s3.appendChild(h('p', 'say', rich("That's git on its own — add a command, like `git status`.")));
      if (r.globals.length) {
        var ul = h('ul', 'items');
        r.globals.forEach(function (g) {
          var li = h('li', 'item');
          li.appendChild(h('code', 'flagname', g.label));
          li.appendChild(h('p', 'flagsay', rich(g.say)));
          ul.appendChild(li);
        });
        s3.appendChild(ul);
      }
      card.appendChild(s3);
      return card;
    }

    // unknown
    card.appendChild(h('header', 'card-head', h('span', 'manref', 'NOT IN THE DICTIONARY')));
    card.appendChild(h('p', 'cmdline', r.raw));
    var s4 = section('HMMM');
    s4.appendChild(h('p', 'say', rich(
      "We don't know `git " + (r.subTyped || '') + '`. If it\'s a git alias, it lives in your git config — we can\'t see it unless you paste it in your aliases box. Otherwise, try `git ' + (r.subTyped || '') + ' --help`.'
    )));
    if (r.suggest && r.suggest.length) {
      var sch = h('div', 'chips');
      r.suggest.forEach(function (n) {
        var b = h('button', 'chip', 'git ' + n);
        b.type = 'button';
        b.addEventListener('click', function () { fill('git ' + n); });
        sch.appendChild(b);
      });
      s4.appendChild(h('p', 'remark', 'Did you mean:'));
      s4.appendChild(sch);
    }
    card.appendChild(s4);
    return card;
  }

  /* ---------- empty states ---------- */

  function renderNothing(report) {
    var card = h('article', 'card tone-note');
    card.appendChild(h('header', 'card-head', h('span', 'manref', 'NOTHING TO PARSE')));
    var p = h('p', 'say');
    if (report.skipped.length) {
      add(p, rich('We didn\'t find a git command in `' + report.skipped.join(' ') + '`. Try `git status`, or tap a classic above.'));
    } else {
      add(p, rich('Nothing to explain yet. Paste a git command above, or tap one of the classics.'));
    }
    card.appendChild(p);
    return card;
  }

  function renderSkipped(report) {
    var lines = [];
    report.skipped.forEach(function (s) {
      lines.push(h('p', 'note', rich('Skipped `' + s + '` — not a git command.')));
    });
    return lines;
  }

  /* ---------- sharing: the URL hash holds the command and the aliases ---------- */

  function setTitle(raw) {
    document.title = raw.trim()
      ? raw.trim() + ' — gitsplain'
      : 'gitsplain — git commands in plain English';
  }

  function encodeHash(cmd, aliasesTxt) {
    var c = String(cmd || '').trim();
    var a = String(aliasesTxt || '').trim();
    if (!c && !a) return '';
    return 'cmd=' + encodeURI(c) + (a ? '&aliases=' + encodeURI(a) : '');
  }

  function decodeHash(hRaw) {
    var hsh = String(hRaw || '');
    if (!hsh) return { cmd: '', aliases: '' };
    if (hsh.slice(0, 4) === 'cmd=') {
      var marker = '&aliases=';
      var idx = hsh.indexOf(marker);
      if (idx === -1) {
        try { return { cmd: decodeURIComponent(hsh.slice(4)), aliases: '' }; }
        catch (e) { return { cmd: hsh.slice(4), aliases: '' }; }
      }
      var cpart = hsh.slice(4, idx);
      var apart = hsh.slice(idx + marker.length);
      try { return { cmd: decodeURIComponent(cpart), aliases: decodeURIComponent(apart) }; }
      catch (e) { return { cmd: cpart, aliases: apart }; }
    }
    try { return { cmd: decodeURIComponent(hsh), aliases: '' }; }
    catch (e) { return { cmd: hsh, aliases: '' }; }
  }

  function setHash(raw, aliasesTxt) {
    try {
      var hash = encodeHash(raw, aliasesTxt);
      var url = hash ? '#' + hash : location.pathname + location.search;
      history.replaceState(null, '', url);
    } catch (e) { /* file:// or sandboxed preview — the hash just isn't updated */ }
  }

  function actionRow(raw) {
    var row = h('div', 'actions');
    row.appendChild(copyButton('copy link', function () {
      var base = location.href.split('#')[0];
      var hash = encodeHash(raw, aliasText);
      return hash ? base + '#' + hash : base;
    }, 'Link copied'));
    row.appendChild(copyButton('copy explanation', function () {
      return GS.toMarkdown(GS.analyze(raw, DICT, aliases));
    }, 'Explanation copied'));
    return row;
  }

  /* ---------- run ---------- */

  function run() {
    var raw = input.value;
    setHash(raw, aliasText);
    setTitle(raw);
    output.replaceChildren();

    if (!raw.trim()) {
      output.appendChild(renderNothing({ skipped: [] }));
      return;
    }

    var report = GS.analyze(raw, DICT, aliases);

    if (!report.results.length) {
      output.appendChild(renderNothing(report));
    } else {
      report.results.forEach(function (r) {
        output.appendChild(r.type === 'command' ? renderCommand(r) : renderUnresolved(r));
      });
    }
    renderSkipped(report).forEach(function (n) { output.appendChild(n); });
    if (report.shell) {
      output.appendChild(h('p', 'note', rich('We read the literal text — shell syntax like `$(...)` isn\'t evaluated.')));
    }
    output.appendChild(actionRow(raw));
  }

  var debounce = null;
  function runSoon() {
    clearTimeout(debounce);
    debounce = setTimeout(run, 140);
  }

  function fill(cmd) {
    input.value = cmd;
    input.focus();
    try { input.setSelectionRange(cmd.length, cmd.length); } catch (e) {}
    run();
  }

  /* ---------- examples ---------- */

  EXAMPLES.forEach(function (cmd) {
    var b = h('button', 'chip', cmd);
    b.type = 'button';
    b.addEventListener('click', function () { fill(cmd); });
    examples.appendChild(b);
  });

  /* ---------- the index page: every covered command ---------- */

  function indexItem(name) {
    var e = DICT[name];
    var li = h('li', 'item');
    var b = h('button', 'idx-item');
    b.type = 'button';
    var line = h('span', 'idx-line');
    line.appendChild(h('code', 'flagname', 'git ' + name));
    var fc = (e.flags || []).length;
    line.appendChild(h('span', 'idx-count', fc + (fc === 1 ? ' flag' : ' flags')));
    b.appendChild(line);
    b.appendChild(h('span', 'flagsay', rich(e.say)));
    b.addEventListener('click', function () {
      if (indexPanel) indexPanel.hidden = true;
      fill('git ' + name);
    });
    li.appendChild(b);
    return li;
  }

  function buildIndex() {
    if (!indexList) return;
    indexList.replaceChildren();
    var names = Object.keys(DICT).filter(function (n) { return n.charAt(0) !== '_' && DICT[n] && DICT[n].say; });
    var flagCount = 0;
    names.forEach(function (n) { flagCount += (DICT[n].flags || []).length; });
    if (indexMeta) {
      indexMeta.textContent = names.length + ' commands · ' + flagCount + ' flags covered. Tap one to explain it.';
    }
    var groups = DICT._groups || {};
    var seen = {};
    Object.keys(groups).forEach(function (title) {
      var list = groups[title].filter(function (n) { return DICT[n] && DICT[n].say; });
      if (!list.length) return;
      var sec = h('section', 'indexgroup');
      sec.appendChild(h('h3', 'groupname', title + ' · ' + list.length));
      var ul = h('ul', 'items idxlist');
      list.forEach(function (n) { seen[n] = true; ul.appendChild(indexItem(n)); });
      sec.appendChild(ul);
      indexList.appendChild(sec);
    });
    var rest = names.filter(function (n) { return !seen[n]; }).sort();
    if (rest.length) {
      var sec2 = h('section', 'indexgroup');
      sec2.appendChild(h('h3', 'groupname', 'Everything else · ' + rest.length));
      var ul2 = h('ul', 'items idxlist');
      rest.forEach(function (n) { ul2.appendChild(indexItem(n)); });
      sec2.appendChild(ul2);
      indexList.appendChild(sec2);
    }
  }

  function openIndex() {
    if (!indexPanel) return;
    buildIndex();
    indexPanel.hidden = false;
    indexPanel.scrollTop = 0;
  }
  function closeIndex() {
    if (indexPanel) indexPanel.hidden = true;
  }

  /* ---------- "help, I broke it": pick what happened, get the recipe ---------- */

  var BROKE = [
    {
      label: 'I deleted a file or threw away edits',
      tone: 'bad',
      steps: [
        { say: 'If the last commit still has the file, put it back from HEAD (this overwrites the working file):', code: 'git restore <path>' },
        { say: 'Older git? The same thing:', code: 'git checkout HEAD -- <path>' },
        { say: 'Never committed, but you had staged it? Git wrote it as a blob — look for dangling ones:', code: 'git fsck --lost-found' },
        { say: "Never committed and never staged? Git never had a copy — only your editor's undo or the Trash may still have it." }
      ]
    },
    {
      label: 'I force-pushed over someone else',
      tone: 'bad',
      steps: [
        { say: 'Someone who still has the old commits can push them back:', code: 'git push origin <sha>:refs/heads/<branch>' },
        { say: 'Your remote-tracking reflog shows where origin/<branch> stood before your push:', code: 'git reflog show refs/remotes/origin/<branch>' },
        { say: 'Everyone who already pulled the rewritten branch needs to move onto it (this throws away their local commits):', code: 'git fetch origin\ngit reset --hard origin/<branch>' }
      ]
    },
    {
      label: 'I amended or rebased a commit I already pushed',
      tone: 'note',
      steps: [
        { say: 'The old tip is in your reflog — HEAD@{1} is where you were just before. If nobody else pulled, push the corrected history with a safety lease:', code: 'git push --force-with-lease' },
        { say: 'Or put the previous tip back, then push again:', code: 'git reset --soft HEAD@{1}\ngit push --force-with-lease' },
        { say: "Anyone who already pulled the amended commit has the old SHA — they need to reset onto the new one too, or they'll re-push the old history." }
      ]
    },
    {
      label: 'I lost a stash (drop or clear)',
      tone: 'bad',
      steps: [
        { say: "Stashes are commits — git's own docs give a recipe to find dropped ones:", code: "git fsck --unreachable | grep commit | cut -d' ' -f3 | xargs git log --merges --no-walk --grep=WIP" },
        { say: 'Then bring the one you want back, by its SHA:', code: 'git stash apply <sha>' },
        { say: "If `git gc --prune=now` has already run after the drop, they may be gone for good." }
      ]
    },
    {
      label: 'I ran git reset --hard',
      tone: 'bad',
      steps: [
        { say: 'Your branch was at HEAD@{1} just before the reset — check the reflog:', code: 'git reflog' },
        { say: 'Then move the branch back (this restores committed history only):', code: 'git reset --hard HEAD@{1}' },
        { say: "Uncommitted edits aren't in the reflog. If they were ever staged, the blobs may be dangling:", code: 'git fsck --lost-found' }
      ]
    },
    {
      label: 'I deleted a branch (branch -D)',
      tone: 'note',
      steps: [
        { say: "The delete output prints the branch's SHA — recreate the branch from it:", code: 'git branch <name> <sha>' },
        { say: "Didn't keep the SHA? Look for unreachable commits:", code: 'git fsck --lost-found' },
        { say: 'Or if that branch was checked out recently, its tip is in the reflog:', code: 'git reflog' }
      ]
    },
    {
      label: 'I committed on the wrong branch',
      tone: 'note',
      steps: [
        { say: 'Keep the commits on a new branch first so they are safe:', code: 'git branch keep-them' },
        { say: 'Switch to where they belong and merge them in:', code: 'git switch <right-branch>\ngit merge keep-them' },
        { say: 'Then take them off the wrong branch (if nothing was pushed yet):', code: 'git switch -\ngit reset --hard HEAD~<n>' }
      ]
    },
    {
      label: 'I wiped untracked files with git clean -fdx',
      tone: 'bad',
      steps: [
        { say: 'Git never had untracked or ignored files, so there is no copy to restore — deleted means gone. Next time list first:', code: 'git clean -nd' },
        { say: 'Your editor or OS Trash may still have them if you only moved or trashed them yourself.' }
      ]
    }
  ];

  function buildBroke() {
    if (!brokeList) return;
    brokeList.replaceChildren();
    BROKE.forEach(function (sc) {
      var b = h('button', 'chip scenario', sc.label);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (!brokeOut) return;
        brokeOut.replaceChildren();
        var card = h('article', 'card tone-' + (sc.tone || 'note'));
        card.appendChild(h('header', 'card-head', h('span', 'manref', 'IF THAT HAPPENED')));
        card.appendChild(h('p', 'cmdline', sc.label));
        var sec = section('THE RECIPE');
        var ol = h('ol', 'steps');
        sc.steps.forEach(function (s) {
          var li = h('li', 'step');
          add(li, rich(s.say));
          if (s.code) li.appendChild(codeBlock(s.code));
          ol.appendChild(li);
        });
        sec.appendChild(ol);
        card.appendChild(sec);
        brokeOut.appendChild(card);
      });
      brokeList.appendChild(b);
    });
  }

  /* ---------- events ---------- */

  input.addEventListener('input', runSoon);

  var form = document.getElementById('ask-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(debounce);
      run();
    });
  }

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      input.value = '';
      clearTimeout(debounce);
      run();
    }
  });

  if (aliasInput) {
    aliasInput.addEventListener('input', function () {
      aliasText = aliasInput.value;
      aliases = GS.parseAliases(aliasText);
      setHash(input.value, aliasText);
      runSoon();
    });
  }

  var openIndexBtn = document.getElementById('open-index');
  if (openIndexBtn) openIndexBtn.addEventListener('click', openIndex);
  var closeIndexBtn = document.getElementById('close-index');
  if (closeIndexBtn) closeIndexBtn.addEventListener('click', closeIndex);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && indexPanel && !indexPanel.hidden) closeIndex();
  });

  var openBrokeBtn = document.getElementById('open-broke');
  if (openBrokeBtn && broke) {
    openBrokeBtn.addEventListener('click', function () {
      broke.open = true;
      if (broke.scrollIntoView) broke.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- boot: the command (and aliases) in the hash or ?q= ---------- */

  var initial = decodeHash(location.hash ? location.hash.slice(1) : '');
  if (!initial.cmd) {
    try {
      var q = new URLSearchParams(location.search).get('q');
      if (q) initial.cmd = q;
    } catch (e) {}
  }
  input.value = initial.cmd;
  if (initial.aliases && aliasInput) {
    aliasInput.value = initial.aliases;
    aliasText = initial.aliases;
    aliases = GS.parseAliases(aliasText);
  }
  buildBroke();
  run();

  window.addEventListener('hashchange', function () {
    var s = decodeHash(location.hash ? location.hash.slice(1) : '');
    var changed = false;
    if (s.cmd !== input.value) { input.value = s.cmd; changed = true; }
    if (aliasInput && s.aliases !== aliasInput.value) {
      aliasInput.value = s.aliases;
      aliasText = s.aliases;
      aliases = GS.parseAliases(aliasText);
      changed = true;
    }
    if (changed) run();
  });

  window.GSApp = { run: run, fill: fill, buildIndex: buildIndex };
})();
