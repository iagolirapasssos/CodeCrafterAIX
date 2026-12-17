/*
 * CodeCrafter AIX - application: workspace, panels, dialogs, files and builds.
 * Author: Francisco Iago Lira Passos. MIT License.
 */
(function () {
  'use strict';

  const t = CC_I18N.t;
  const C = CC_COLOURS;
  const $ = (id) => document.getElementById(id);
  const STORE_PROJECT = 'cc.project.v2';
  const STORE_THEME = 'cc.theme';
  const STORE_LANG = 'cc.lang';
  const STORE_PANEL = 'cc.panel';
  const STORE_TOKEN = 'cc.githubToken';
  const STORE_REPO = 'cc.buildRepo';

  const COMMON_PERMISSIONS = [
    'INTERNET', 'ACCESS_NETWORK_STATE', 'VIBRATE', 'WAKE_LOCK', 'CAMERA', 'RECORD_AUDIO',
    'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'READ_EXTERNAL_STORAGE', 'WRITE_EXTERNAL_STORAGE',
    'BLUETOOTH_CONNECT', 'BLUETOOTH_SCAN', 'POST_NOTIFICATIONS', 'READ_CONTACTS', 'CALL_PHONE', 'SEND_SMS',
  ].map((p) => 'android.permission.' + p);

  // ---------- project ----------

  function defaultProject() {
    const B = CCB;
    return {
      format: 'codecrafter-aix',
      version: 2,
      name: 'MyExtension',
      package: 'com.example.myextension',
      versionName: '1.0.0',
      minSdk: 21,
      homepage: '',
      permissions: [],
      deps: [],
      repositories: [],
      manifestApplication: '',
      proguard: '',
      iconBase64: '',
      blocks: B.workspace([B.ext('MyExtension', 'My first extension', [
        B.fn('Hello', 'String', 'Returns a greeting.', [['name', 'String']], [B.ret(B.join('Hello, ', B.get('name'), '!'))]),
      ])]),
    };
  }

  let project = null;
  let ws = null;
  let lastFiles = [];
  let lastWarnings = [];
  let activeFile = null;
  let activeTreeFile = null;
  let building = null;

  function readStoredProject() {
    try {
      const raw = localStorage.getItem(STORE_PROJECT);
      if (raw) return normalizeProject(JSON.parse(raw));
    } catch (e) { /* ignore broken storage */ }
    return null;
  }

  function normalizeProject(p) {
    const d = defaultProject();
    const out = Object.assign({}, d, p || {});
    ['permissions', 'deps', 'repositories'].forEach((k) => { if (!Array.isArray(out[k])) out[k] = []; });
    if (!out.blocks) out.blocks = { blocks: { languageVersion: 0, blocks: [] } };
    return out;
  }

  let saveTimer = 0;
  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveLocal, 400);
  }
  function saveLocal() {
    if (!ws) return;
    project.blocks = Blockly.serialization.workspaces.save(ws);
    try { localStorage.setItem(STORE_PROJECT, JSON.stringify(project)); } catch (e) { /* storage full */ }
  }

  // ---------- Blockly ----------

  function defineThemes() {
    const blockStyles = {
      logic_blocks: { colourPrimary: C.logic },
      math_blocks: { colourPrimary: C.math },
      text_blocks: { colourPrimary: C.text },
      list_blocks: { colourPrimary: C.lists },
      loop_blocks: { colourPrimary: C.control },
      variable_blocks: { colourPrimary: C.vars },
      procedure_blocks: { colourPrimary: C.members },
    };
    const font = { family: 'Inter, system-ui, sans-serif', weight: '500', size: 11 };
    Blockly.Theme.defineTheme('cc-light', {
      name: 'cc-light',
      base: Blockly.Themes.Classic,
      blockStyles,
      fontStyle: font,
      componentStyles: {
        workspaceBackgroundColour: '#f4f5fb',
        toolboxBackgroundColour: '#ffffff',
        toolboxForegroundColour: '#50556e',
        flyoutBackgroundColour: '#eceef7',
        flyoutForegroundColour: '#50556e',
        flyoutOpacity: 0.97,
        scrollbarColour: '#c3c6d8',
        scrollbarOpacity: 0.6,
        insertionMarkerColour: '#4f46e5',
        insertionMarkerOpacity: 0.35,
        cursorColour: '#4f46e5',
      },
    });
    Blockly.Theme.defineTheme('cc-dark', {
      name: 'cc-dark',
      base: Blockly.Themes.Classic,
      blockStyles,
      fontStyle: font,
      componentStyles: {
        workspaceBackgroundColour: '#0c0f1c',
        toolboxBackgroundColour: '#151a2c',
        toolboxForegroundColour: '#a9aecb',
        flyoutBackgroundColour: '#1b2136',
        flyoutForegroundColour: '#a9aecb',
        flyoutOpacity: 0.97,
        scrollbarColour: '#39415f',
        scrollbarOpacity: 0.7,
        insertionMarkerColour: '#a5b4fc',
        insertionMarkerOpacity: 0.35,
        cursorColour: '#a5b4fc',
      },
    });
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function injectWorkspace() {
    ws = Blockly.inject('blocklyDiv', {
      toolbox: CC_TOOLBOX.build(),
      theme: currentTheme() === 'dark' ? 'cc-dark' : 'cc-light',
      renderer: 'thrasos',
      grid: { spacing: 24, length: 2, colour: currentTheme() === 'dark' ? '#252c46' : '#d9dcea', snap: true },
      zoom: { controls: true, wheel: true, startScale: 0.85, maxScale: 2, minScale: 0.3, scaleSpeed: 1.15 },
      trashcan: true,
      move: { scrollbars: true, drag: true, wheel: false },
      sounds: false,
      media: 'vendor/blockly/media/',
      maxTrashcanContents: 40,
    });
    ws.addChangeListener(onWorkspaceChange);
    window.addEventListener('resize', () => Blockly.svgResize(ws));
  }

  let genTimer = 0;
  function onWorkspaceChange(e) {
    if (e.isUiEvent) return;
    clearTimeout(genTimer);
    genTimer = setTimeout(() => { regenerate(); scheduleSave(); }, 180);
  }

  function loadBlocks(state) {
    Blockly.Events.disable();
    try {
      ws.clear();
      Blockly.serialization.workspaces.load(state || {}, ws);
    } catch (e) {
      console.error(e);
      snack(t('open_error'), 'error');
    } finally {
      Blockly.Events.enable();
    }
    ws.clearUndo();
    ws.scroll(0, 0);
    regenerate();
  }

  // ---------- code panel ----------

  const JAVA_KW = new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum ' +
    'extends final finally float for goto if implements import instanceof int interface long native new package private ' +
    'protected public return short static strictfp super switch synchronized this throw throws transient try void volatile ' +
    'while true false null var').split(' '));

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightJava(code) {
    const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(@\w+)|(\b0x[0-9a-fA-F]+L?\b|\b\d+(?:\.\d+)?[fFdDlL]?\b)|(\b[A-Za-z_]\w*\b)/g;
    let out = '';
    let last = 0;
    let m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      const [tok, com, str, ann, num, word] = m;
      if (com) out += '<span class="co">' + esc(com) + '</span>';
      else if (str) out += '<span class="st">' + esc(str) + '</span>';
      else if (ann) out += '<span class="an">' + esc(ann) + '</span>';
      else if (num) out += '<span class="nu">' + esc(num) + '</span>';
      else if (JAVA_KW.has(word)) out += '<span class="kw">' + word + '</span>';
      else if (/^[A-Z]/.test(word)) out += '<span class="ty">' + word + '</span>';
      else out += esc(tok);
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }

  function highlightPlain(path, text) {
    if (/\.java$/.test(path)) return highlightJava(text);
    if (/\.(xml)$/.test(path)) {
      const re = /(<!--[\s\S]*?-->)|(<\/?)([\w:.-]+)|([\w:.-]+)(=)("[^"]*")/g;
      let out = '';
      let last = 0;
      let m;
      while ((m = re.exec(text))) {
        out += esc(text.slice(last, m.index));
        if (m[1]) out += '<span class="co">' + esc(m[1]) + '</span>';
        else if (m[3]) out += esc(m[2]) + '<span class="kw">' + esc(m[3]) + '</span>';
        else out += '<span class="ty">' + esc(m[4]) + '</span>=<span class="st">' + esc(m[6]) + '</span>';
        last = re.lastIndex;
      }
      return out + esc(text.slice(last));
    }
    if (/\.(yml|yaml|pro)$/.test(path)) {
      return esc(text).split('\n').map((l) => {
        if (/^\s*#/.test(l)) return '<span class="co">' + l + '</span>';
        return l.replace(/^(\s*-?\s*)([\w.-]+)(:)/, '$1<span class="kw">$2</span>$3').replace(/('[^']*')/g, '<span class="st">$1</span>');
      }).join('\n');
    }
    return esc(text);
  }

  function regenerate() {
    if (!ws) return;
    let res;
    try {
      res = javaGenerator.generateFiles(ws, { package: project.package });
    } catch (e) {
      console.error(e);
      res = { files: [], warnings: [{ key: 'warn_text', text: String(e && e.message || e) }] };
    }
    lastFiles = res.files;
    lastWarnings = res.warnings;
    renderFileTabs();
    renderWarnings();
    renderTree();
    updateChip();
  }

  function renderFileTabs() {
    const box = $('fileTabs');
    box.innerHTML = '';
    if (!lastFiles.some((f) => f.name === activeFile)) activeFile = lastFiles.length ? lastFiles[0].name : null;
    lastFiles.forEach((f) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'file-tab' + (f.name === activeFile ? ' active' : '');
      b.innerHTML = '<span class="ms">' + (f.kind === 'extension' ? 'extension' : 'data_object') + '</span>' + esc(f.name);
      b.addEventListener('click', () => {
        activeFile = f.name;
        renderFileTabs();
        const blk = ws.getBlockById(f.blockId);
        if (blk) ws.centerOnBlock(blk.id);
      });
      box.appendChild(b);
    });
    const file = lastFiles.find((f) => f.name === activeFile);
    const code = file ? file.code : '// ' + t('no_classes');
    $('codeView').firstElementChild.innerHTML = highlightJava(code);
    $('codeMeta').textContent = file ? file.code.split('\n').length + ' ' + t('lines') : '';
    $('btnCopy').disabled = !file;
  }

  function warningText(w) {
    if (w.key === 'warn_text') return w.text;
    return t(w.key, w);
  }

  function renderWarnings() {
    const box = $('warnings');
    box.innerHTML = '';
    lastWarnings.forEach((w) => {
      const d = document.createElement('div');
      d.innerHTML = '<span class="ms">warning</span><span></span>';
      d.lastChild.textContent = warningText(w);
      box.appendChild(d);
    });
    box.hidden = !lastWarnings.length;
  }

  function currentProjectFiles() {
    return CC_BUILDER.projectFiles(project, lastFiles);
  }

  function renderTree() {
    const files = currentProjectFiles();
    const ul = $('fileTree');
    ul.innerHTML = '';
    const root = project.name || 'MyExtension';
    const dirs = new Set();
    const rows = [{ path: root + '/', depth: 0, dir: true }];
    files.slice().sort((a, b) => a.path.localeCompare(b.path)).forEach((f) => {
      if (/\.gitkeep$/.test(f.path)) { dirs.add(f.path.replace(/\/\.gitkeep$/, '')); return; }
      const parts = f.path.split('/');
      for (let i = 1; i < parts.length; i++) {
        const d = parts.slice(0, i).join('/');
        if (!dirs.has(d)) { dirs.add(d); rows.push({ path: d + '/', name: parts[i - 1] + '/', depth: i, dir: true }); }
      }
      rows.push({ path: f.path, name: parts[parts.length - 1], depth: parts.length, file: f });
    });
    if (!rows.some((r) => r.path === 'deps/')) rows.push({ path: 'deps/', name: 'deps/', depth: 1, dir: true });
    rows.sort((a, b) => (a.depth === 0 ? -1 : b.depth === 0 ? 1 : a.path.localeCompare(b.path)));
    rows.forEach((r) => {
      const li = document.createElement('li');
      li.style.paddingLeft = (6 + r.depth * 16) + 'px';
      if (r.dir) {
        li.className = 'dir';
        li.innerHTML = '<span class="ms">folder</span>' + esc(r.depth === 0 ? root + '/' : r.name);
      } else {
        const icon = /\.java$/.test(r.name) ? 'code' : /\.png$/.test(r.name) ? 'image' : /\.xml$/.test(r.name) ? 'android' : 'description';
        li.className = 'file' + (activeTreeFile === r.path ? ' active' : '');
        li.innerHTML = '<span class="ms">' + icon + '</span>' + esc(r.name);
        li.addEventListener('click', () => { activeTreeFile = r.path; renderTree(); });
      }
      ul.appendChild(li);
    });
    if (!activeTreeFile || !files.some((f) => f.path === activeTreeFile)) activeTreeFile = 'capforge.yml';
    const f = files.find((x) => x.path === activeTreeFile);
    const pre = $('filePreview').firstElementChild;
    if (!f) pre.textContent = '';
    else if (f.base64 != null) pre.innerHTML = '<img alt="" src="data:image/png;base64,' + f.base64 + '" style="width:64px;height:64px;image-rendering:pixelated">';
    else pre.innerHTML = highlightPlain(f.path, f.text);
  }

  function updateChip() {
    $('projectName').textContent = project.name;
    $('projectPackage').textContent = project.package;
    document.title = project.name + ' - CodeCrafter AIX';
  }

  // ---------- small UI helpers ----------

  let snackTimer = 0;
  function snack(text, kind) {
    const s = $('snackbar');
    s.innerHTML = '<span class="ms">' + (kind === 'error' ? 'error' : 'check_circle') + '</span><span></span>';
    s.lastChild.textContent = text;
    s.classList.add('show');
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => s.classList.remove('show'), 3200);
  }

  function confirmBox(text) {
    return new Promise((resolve) => {
      const d = $('dlgConfirm');
      $('confirmText').textContent = text;
      const done = (v) => { d.close(); resolve(v); };
      $('confirmYes').onclick = () => done(true);
      $('confirmNo').onclick = () => done(false);
      d.oncancel = () => resolve(false);
      d.showModal();
    });
  }

  function download(name, data, type) {
    const blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    $('langSelect').value = window.CC_LANG;
    updateThemeButton();
  }

  function updateThemeButton() {
    const dark = currentTheme() === 'dark';
    $('themeIcon').textContent = dark ? 'light_mode' : 'dark_mode';
    $('btnTheme').title = dark ? t('theme_light') : t('theme_dark');
    $('btnTheme').setAttribute('aria-label', $('btnTheme').title);
  }

  // ---------- panel ----------

  function selectTab(name) {
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    document.querySelectorAll('.tab-body').forEach((b) => { b.hidden = b.dataset.body !== name; });
  }

  function setPanelHidden(hidden) {
    $('layout').classList.toggle('panel-hidden', hidden);
    $('btnShowPanel').hidden = !hidden;
    localStorage.setItem(STORE_PANEL, JSON.stringify({ hidden, width: getComputedStyle(document.documentElement).getPropertyValue('--panel-w').trim() }));
    setTimeout(() => Blockly.svgResize(ws), 0);
  }

  function initSplitter() {
    const sp = $('splitter');
    let startX = 0;
    let startW = 0;
    const move = (e) => {
      const w = Math.max(300, Math.min(window.innerWidth * 0.7, startW - (e.clientX - startX)));
      document.documentElement.style.setProperty('--panel-w', w + 'px');
      Blockly.svgResize(ws);
    };
    const up = () => {
      sp.classList.remove('dragging');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      setPanelHidden(false);
    };
    sp.addEventListener('pointerdown', (e) => {
      startX = e.clientX;
      startW = $('panel').getBoundingClientRect().width;
      sp.classList.add('dragging');
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_PANEL) || 'null');
      if (saved && saved.width) document.documentElement.style.setProperty('--panel-w', saved.width);
      if (saved && saved.hidden) setPanelHidden(true);
    } catch (e) { /* ignore */ }
  }

  // ---------- search ----------

  let searchHits = [];
  let searchIndex = -1;
  function runSearch(next) {
    const q = $('blockSearch').value.trim().toLowerCase();
    if (!q) { searchHits = []; $('searchCount').textContent = ''; return; }
    if (!next) {
      searchHits = ws.getAllBlocks(true).filter((b) => !b.isShadow() && b.toString().toLowerCase().includes(q));
      searchIndex = -1;
    }
    if (!searchHits.length) { $('searchCount').textContent = t('no_match'); return; }
    searchIndex = (searchIndex + 1) % searchHits.length;
    const b = searchHits[searchIndex];
    ws.centerOnBlock(b.id);
    try { Blockly.common.setSelected(b); } catch (e) { try { b.select(); } catch (e2) { /* ignore */ } }
    $('searchCount').textContent = (searchIndex + 1) + '/' + searchHits.length;
  }

  // ---------- examples ----------

  let exCategory = 'all';
  function renderExamples() {
    const lang = window.CC_LANG;
    const chips = $('exChips');
    chips.innerHTML = '';
    CC_EXAMPLES.CATEGORIES.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip' + (c.id === exCategory ? ' active' : '');
      b.innerHTML = '<span class="ms">' + c.icon + '</span>' + esc(c.label[lang] || c.label.en);
      b.addEventListener('click', () => { exCategory = c.id; renderExamples(); });
      chips.appendChild(b);
    });
    const q = $('exSearch').value.trim().toLowerCase();
    const box = $('exCards');
    box.innerHTML = '';
    const list = CC_EXAMPLES.LIST.filter((e) => (exCategory === 'all' || e.cat === exCategory) &&
      (!q || [e.title[lang], e.desc[lang], e.title.en, e.name].join(' ').toLowerCase().includes(q)));
    list.forEach((e) => {
      const cat = CC_EXAMPLES.CATEGORIES.find((c) => c.id === e.cat);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'card';
      card.innerHTML = '<div class="card-icon"><span class="ms">' + e.icon + '</span></div><h3></h3><p></p><div class="card-meta"></div>';
      card.querySelector('h3').textContent = e.title[lang] || e.title.en;
      card.querySelector('p').textContent = e.desc[lang] || e.desc.en;
      const meta = card.querySelector('.card-meta');
      const tag = (txt) => { const s = document.createElement('span'); s.className = 'tag'; s.textContent = txt; meta.appendChild(s); };
      tag(cat.label[lang] || cat.label.en);
      tag(e.name);
      (e.permissions || []).forEach((p) => tag(p.split('.').pop()));
      card.addEventListener('click', async () => {
        if (ws.getAllBlocks(false).length && !(await confirmBox(t('replace_confirm')))) return;
        $('dlgExamples').close();
        openProject(CC_EXAMPLES.project(e.id));
        snack(t('opened') + ': ' + (e.title[lang] || e.title.en));
      });
      box.appendChild(card);
    });
    if (!list.length) box.innerHTML = '<p class="empty">' + esc(t('no_match')) + '</p>';
  }

  function openProject(p) {
    project = normalizeProject(p);
    loadBlocks(project.blocks);
    saveLocal();
  }

  // ---------- settings ----------

  function openSettings() {
    $('sName').value = project.name;
    $('sPackage').value = project.package;
    $('sVersion').value = project.versionName;
    $('sMinSdk').value = project.minSdk;
    $('sHomepage').value = project.homepage || '';
    $('sDeps').value = (project.deps || []).join('\n');
    $('sRepos').value = (project.repositories || []).join('\n');
    $('sManifestApp').value = project.manifestApplication || '';
    $('sProguard').value = project.proguard || CC_BUILDER.PROGUARD;
    $('sIconPreview').src = 'data:image/png;base64,' + (project.iconBase64 || CC_BUILDER.DEFAULT_ICON);
    $('sIconPreview').dataset.b64 = project.iconBase64 || '';
    const grid = $('sPerms');
    grid.innerHTML = '';
    COMMON_PERMISSIONS.forEach((p) => {
      const l = document.createElement('label');
      l.innerHTML = '<input type="checkbox"><span></span>';
      l.firstChild.value = p;
      l.firstChild.checked = project.permissions.includes(p);
      l.lastChild.textContent = p.split('.').pop();
      grid.appendChild(l);
    });
    $('sPermsMore').value = project.permissions.filter((p) => !COMMON_PERMISSIONS.includes(p)).join('\n');
    $('sError').hidden = true;
    $('dlgSettings').showModal();
  }

  function applySettings() {
    const lines = (id) => $(id).value.split(/\n/).map((s) => s.trim()).filter(Boolean);
    const pkg = $('sPackage').value.trim();
    const version = $('sVersion').value.trim();
    const err = (msg) => { $('sError').textContent = msg; $('sError').hidden = false; };
    if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg)) return err(t('bad_package'));
    if (!/^\d+\.\d+(\.\d+)?$/.test(version)) return err(t('bad_version'));
    const oldName = project.name;
    project.name = $('sName').value.trim().replace(/[^\w]/g, '') || 'MyExtension';
    project.package = pkg;
    project.versionName = version;
    project.minSdk = parseInt($('sMinSdk').value, 10) || 21;
    project.homepage = $('sHomepage').value.trim();
    project.deps = lines('sDeps');
    project.repositories = lines('sRepos');
    project.manifestApplication = $('sManifestApp').value;
    const pg = $('sProguard').value;
    project.proguard = pg.trim() === CC_BUILDER.PROGUARD.trim() ? '' : pg;
    project.iconBase64 = $('sIconPreview').dataset.b64 || '';
    const perms = [...$('sPerms').querySelectorAll('input:checked')].map((i) => i.value)
      .concat(lines('sPermsMore').map((p) => (p.includes('.') ? p : 'android.permission.' + p.toUpperCase())));
    project.permissions = [...new Set(perms)];
    // Keep the main class name in step with the project name when they matched.
    if (oldName !== project.name) {
      ws.getTopBlocks(false).forEach((b) => {
        if (b.type === 'ext_class' && b.getFieldValue('NAME') === oldName) b.setFieldValue(project.name, 'NAME');
      });
    }
    $('dlgSettings').close();
    regenerate();
    saveLocal();
  }

  // ---------- files ----------

  function projectJson() {
    saveLocal();
    return JSON.stringify(project, null, 2);
  }

  async function makeZip() {
    regenerate();
    const zip = new JSZip();
    const dir = zip.folder(project.name);
    currentProjectFiles().forEach((f) => {
      if (f.base64 != null) dir.file(f.path, f.base64, { base64: true });
      else dir.file(f.path, f.text);
    });
    dir.file(project.name + '.ccaix', projectJson());
    return zip.generateAsync({ type: 'blob' });
  }

  async function openFile(file) {
    try {
      if (/\.zip$/i.test(file.name)) {
        const zip = await JSZip.loadAsync(file);
        const names = Object.keys(zip.files);
        const cc = names.find((n) => /\.ccaix$/i.test(n));
        if (cc) {
          openProject(JSON.parse(await zip.file(cc).async('string')));
        } else {
          const yml = names.find((n) => /(^|\/)(capforge|rush)\.ya?ml$/i.test(n));
          const man = names.find((n) => /(^|\/)src\/AndroidManifest\.xml$/i.test(n));
          const icon = names.find((n) => /(^|\/)assets\/icon\.png$/i.test(n));
          if (!yml && !man) throw new Error('not a project');
          const p = defaultProject();
          if (yml) Object.assign(p, CC_BUILDER.parseYml(await zip.file(yml).async('string')));
          if (man) {
            const m = CC_BUILDER.parseManifest(await zip.file(man).async('string'));
            if (m.package) p.package = m.package;
            p.permissions = m.permissions;
          }
          if (icon) p.iconBase64 = await zip.file(icon).async('base64');
          const root = (yml || man).split('/')[0];
          if (root && root !== yml && /^\w+$/.test(root)) p.name = root;
          p.blocks = CCB.workspace([CCB.ext(p.name, '', [])]);
          openProject(p);
          snack(t('zip_settings_only'));
          return;
        }
      } else {
        const data = JSON.parse(await file.text());
        if (!data || (!data.blocks && !data.format)) throw new Error('not a project');
        openProject(data);
      }
      snack(t('opened'));
    } catch (e) {
      console.error(e);
      snack(t('open_error'), 'error');
    }
  }

  // ---------- build ----------

  function getToken() {
    return sessionStorage.getItem(STORE_TOKEN) || localStorage.getItem(STORE_TOKEN) || '';
  }

  function openBuild() {
    regenerate();
    const blocking = lastWarnings.filter((w) => ['warn_no_ext', 'warn_dup_class', 'warn_clash'].includes(w.key));
    if (blocking.length) {
      setPanelHidden(false);
      selectTab('java');
      snack(t('fix_first'), 'error');
      return;
    }
    $('bToken').value = getToken();
    $('bRemember').checked = !!localStorage.getItem(STORE_TOKEN);
    $('bRepo').value = localStorage.getItem(STORE_REPO) || '';
    if (!building) {
      $('bSetup').hidden = false;
      $('bSteps').hidden = true;
      $('bResult').innerHTML = '';
    }
    $('dlgBuild').showModal();
  }

  const STEP_KEYS = ['auth', 'repo', 'upload', 'queue', 'running', 'download'];

  function renderSteps(current, failed, sub) {
    const ol = $('bSteps');
    ol.hidden = false;
    ol.innerHTML = '';
    const idx = STEP_KEYS.indexOf(current);
    STEP_KEYS.forEach((k, i) => {
      const li = document.createElement('li');
      let icon = 'radio_button_unchecked';
      if (i < idx || current === 'done') { li.className = 'done'; icon = 'check_circle'; } else if (i === idx) {
        li.className = failed ? 'fail' : 'now';
        icon = failed ? 'error' : 'progress_activity';
      }
      li.innerHTML = '<span class="ms">' + icon + '</span><span></span>';
      li.lastChild.textContent = t('step_' + k);
      ol.appendChild(li);
      if (i === idx && sub) {
        const s = document.createElement('li');
        s.className = 'sub';
        s.textContent = sub;
        ol.appendChild(s);
      }
    });
  }

  function setBuildDot(state) {
    const d = $('buildDot');
    d.hidden = !state;
    d.className = 'dot' + (state === 'fail' ? ' fail' : state === 'busy' ? ' busy' : '');
  }

  function renderLog(text) {
    const clean = String(text || '').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
    const html = clean ? clean.split('\n').map((l) => {
      const e = esc(l);
      if (/\b(error|failed|exception)\b/i.test(l)) return '<span class="err">' + e + '</span>';
      if (/\bwarn(ing)?\b/i.test(l)) return '<span class="warn">' + e + '</span>';
      if (/\b(success|successful|built|done)\b/i.test(l)) return '<span class="ok">' + e + '</span>';
      return e;
    }).join('\n') : esc(t('no_log'));
    $('buildLog').firstElementChild.innerHTML = html;
  }

  function errorMessage(e) {
    if (e instanceof CC_BUILDER.GitHubError) {
      if (e.status === 401) return t('err_401');
      if (e.status === 422 && /\/(user|orgs\/[^/]+)\/repos$/.test(e.path)) return t('err_repo_hidden', { repo: e.repo || 'codecrafter-builds' });
      if ((e.status === 403 || e.status === 404) && /\/(user|orgs\/[^/]+)\/repos$/.test(e.path)) return t('err_create_repo', { repo: e.repo || 'codecrafter-builds' }) + ' (' + e.message + ')';
      if (e.status === 403 || e.status === 404) return t('err_403', { path: e.path.split('?')[0] }) + ' (' + e.message + ')';
      return e.message;
    }
    if (e && e.message === 'no_run') return t('err_no_run');
    if (e && e.message === 'timeout') return t('err_timeout');
    return (e && e.message) || String(e);
  }

  async function startBuild() {
    const token = $('bToken').value.trim();
    if (!token) { $('bToken').focus(); return; }
    sessionStorage.setItem(STORE_TOKEN, token);
    if ($('bRemember').checked) localStorage.setItem(STORE_TOKEN, token); else localStorage.removeItem(STORE_TOKEN);
    const repo = $('bRepo').value.trim();
    if (repo) localStorage.setItem(STORE_REPO, repo); else localStorage.removeItem(STORE_REPO);

    regenerate();
    const files = currentProjectFiles();
    const controller = new AbortController();
    building = controller;
    $('bSetup').hidden = true;
    $('bStart').hidden = true;
    $('bStop').hidden = false;
    $('bResult').innerHTML = '';
    setBuildDot('busy');
    renderLog('');
    let current = 'auth';
    renderSteps(current);
    try {
      const res = await CC_BUILDER.build({
        token, repo, files, signal: controller.signal,
        onStep: (key, info) => {
          if (key === 'progress') {
            const now = (info.steps || []).find((s) => s.status === 'in_progress');
            renderSteps('running', false, now ? now.name : '');
            return;
          }
          current = key;
          renderSteps(key);
        },
      });
      renderSteps(res.ok ? 'done' : current, !res.ok);
      renderLog(res.log);
      showResult(res);
      setBuildDot(res.ok ? 'ok' : 'fail');
      if (res.ok) download(res.aix.name, new Blob([res.aix.bytes]));
    } catch (e) {
      const cancelled = e && e.message === 'cancelled';
      renderSteps(current, true);
      $('bResult').innerHTML = '<div class="result fail"><span class="ms">' + (cancelled ? 'block' : 'error') + '</span><div></div></div>';
      $('bResult').querySelector('.result div').textContent = cancelled ? t('build_cancelled') : t('build_error', { msg: errorMessage(e) });
      setBuildDot('fail');
      $('bSetup').hidden = false;
    } finally {
      building = null;
      $('bStart').hidden = false;
      $('bStop').hidden = true;
    }
  }

  function showResult(res) {
    const box = $('bResult');
    box.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'result ' + (res.ok ? 'ok' : 'fail');
    div.innerHTML = '<span class="ms fill">' + (res.ok ? 'task_alt' : 'error') + '</span><div class="grow"><b></b><small></small></div>';
    div.querySelector('b').textContent = res.ok ? t('build_ok') : t('build_fail');
    if (res.ok) {
      div.querySelector('small').textContent = res.aix.name + ' · ' + Math.round(res.aix.bytes.length / 1024) + ' KB';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn primary small';
      btn.innerHTML = '<span class="ms">download</span><span></span>';
      btn.lastChild.textContent = t('download_aix', { name: res.aix.name });
      btn.addEventListener('click', () => download(res.aix.name, new Blob([res.aix.bytes])));
      div.appendChild(btn);
    }
    box.appendChild(div);
    if (res.runUrl) {
      const a = document.createElement('a');
      a.className = 'link';
      a.href = res.runUrl;
      a.target = '_blank';
      a.rel = 'noopener';
      a.innerHTML = '<span class="ms">open_in_new</span><span></span>';
      a.lastChild.textContent = t('view_run');
      box.appendChild(a);
    }
    const summary = $('buildSummary');
    summary.innerHTML = '';
    summary.appendChild(div.cloneNode(true));
    const clonedBtn = summary.querySelector('button');
    if (clonedBtn && res.ok) clonedBtn.addEventListener('click', () => download(res.aix.name, new Blob([res.aix.bytes])));
  }

  // ---------- wiring ----------

  function bind() {
    $('btnNew').addEventListener('click', async () => {
      if (ws.getAllBlocks(false).length && !(await confirmBox(t('new_confirm')))) return;
      openProject(defaultProject());
    });
    $('btnOpen').addEventListener('click', () => $('openFile').click());
    $('openFile').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (f) openFile(f);
      e.target.value = '';
    });
    $('btnSave').addEventListener('click', () => {
      download(project.name + '.ccaix', projectJson(), 'application/json');
      snack(t('saved_local'));
    });
    $('btnExamples').addEventListener('click', () => { renderExamples(); $('dlgExamples').showModal(); $('exSearch').focus(); });
    $('exSearch').addEventListener('input', renderExamples);
    $('btnUndo').addEventListener('click', () => ws.undo(false));
    $('btnRedo').addEventListener('click', () => ws.undo(true));
    $('btnBuild').addEventListener('click', openBuild);
    $('projectChip').addEventListener('click', openSettings);
    $('sApply').addEventListener('click', applySettings);
    $('sCancel').addEventListener('click', () => $('dlgSettings').close());
    $('sIconPick').addEventListener('click', () => $('sIconFile').click());
    $('sIconFile').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const b64 = String(r.result).split(',')[1] || '';
        $('sIconPreview').src = r.result;
        $('sIconPreview').dataset.b64 = b64;
      };
      r.readAsDataURL(f);
      e.target.value = '';
    });
    $('sIconReset').addEventListener('click', () => {
      $('sIconPreview').src = 'data:image/png;base64,' + CC_BUILDER.DEFAULT_ICON;
      $('sIconPreview').dataset.b64 = '';
    });

    $('bStart').addEventListener('click', startBuild);
    $('bStop').addEventListener('click', () => building && building.abort());
    $('bForget').addEventListener('click', () => {
      sessionStorage.removeItem(STORE_TOKEN);
      localStorage.removeItem(STORE_TOKEN);
      $('bToken').value = '';
      $('bRemember').checked = false;
    });
    const zipDownload = async () => download(project.name + '-capforge.zip', await makeZip());
    $('bZip').addEventListener('click', zipDownload);

    // more menu
    const menu = $('moreMenu');
    $('btnMore').addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.hidden = true; });
    $('mZip').addEventListener('click', () => { menu.hidden = true; zipDownload(); });
    $('mJava').addEventListener('click', () => {
      menu.hidden = true;
      const f = lastFiles.find((x) => x.name === activeFile);
      if (f) download(f.name, f.code, 'text/x-java');
    });
    $('mTidy').addEventListener('click', () => { menu.hidden = true; ws.cleanUp(); });
    $('langSelect').addEventListener('change', (e) => {
      saveLocal();
      localStorage.setItem(STORE_LANG, e.target.value);
      location.reload();
    });

    $('btnTheme').addEventListener('click', () => {
      const next = currentTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem(STORE_THEME, next);
      ws.setTheme(Blockly.registry.getObject(Blockly.registry.Type.THEME, next === 'dark' ? 'cc-dark' : 'cc-light') ||
        Blockly.Theme.defineTheme(next === 'dark' ? 'cc-dark' : 'cc-light', {}));
      const grid = document.querySelector('#blocklyDiv .blocklyGridPattern');
      if (grid) grid.querySelectorAll('line').forEach((l) => l.setAttribute('stroke', next === 'dark' ? '#252c46' : '#d9dcea'));
      updateThemeButton();
    });

    document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => selectTab(b.dataset.tab)));
    $('btnHidePanel').addEventListener('click', () => setPanelHidden(true));
    $('btnShowPanel').addEventListener('click', () => setPanelHidden(false));
    $('btnCopy').addEventListener('click', async () => {
      const f = lastFiles.find((x) => x.name === activeFile);
      if (!f) return;
      try { await navigator.clipboard.writeText(f.code); snack(t('copied')); } catch (e) { snack(t('open_error'), 'error'); }
    });

    $('blockSearch').addEventListener('input', () => runSearch(false));
    $('blockSearch').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runSearch(true); } });

    document.addEventListener('keydown', (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); $('btnSave').click(); }
      if (mod && e.key.toLowerCase() === 'f' && !e.shiftKey) { e.preventDefault(); $('blockSearch').focus(); }
    });
    window.addEventListener('beforeunload', saveLocal);
  }

  function start() {
    defineThemes();
    applyI18n();
    injectWorkspace();
    bind();
    initSplitter();
    project = readStoredProject() || defaultProject();
    loadBlocks(project.blocks);
    renderLog('');
    const params = new URLSearchParams(location.search);
    if (params.get('example') && CC_EXAMPLES.project(params.get('example'))) openProject(CC_EXAMPLES.project(params.get('example')));
    window.CC_APP = { get workspace() { return ws; }, get project() { return project; }, openProject, selectTab, renderExamples };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
