/*
 * CodeCrafter AIX - a small builder that writes Blockly JSON for the examples.
 * Author: Francisco Iago Lira Passos. MIT License.
 */
(function (root) {
  'use strict';

  function wrap(inputs) {
    const out = {};
    Object.keys(inputs || {}).forEach((k) => {
      const v = inputs[k];
      if (v == null) return;
      out[k] = { block: Array.isArray(v) ? chain(v) : v };
    });
    return out;
  }

  function chain(list) {
    const items = list.filter(Boolean).map((b) => JSON.parse(JSON.stringify(b)));
    if (!items.length) return null;
    for (let i = items.length - 2; i >= 0; i--) {
      let last = items[i];
      while (last.next) last = last.next.block;
      last.next = { block: items[i + 1] };
    }
    return items[0];
  }

  function b(type, fields, inputs, extraState) {
    const block = { type };
    if (fields && Object.keys(fields).length) block.fields = fields;
    const w = wrap(inputs);
    Object.keys(w).forEach((k) => { if (!w[k].block) delete w[k]; });
    if (Object.keys(w).length) block.inputs = w;
    if (extraState !== undefined) block.extraState = extraState;
    return block;
  }

  /** Wraps plain JS values: strings become text blocks, numbers number blocks. */
  function v(x) {
    if (x == null) return null;
    if (typeof x === 'string') return b('text', { TEXT: x });
    if (typeof x === 'number') return b('math_number', { NUM: x });
    if (typeof x === 'boolean') return b('logic_boolean', { BOOL: x ? 'TRUE' : 'FALSE' });
    return x;
  }

  function withArgs(type, fields, args, inputs) {
    const ins = Object.assign({}, inputs || {});
    args.forEach((a, i) => { ins['ARG' + i] = v(a); });
    return b(type, Object.assign({}, fields, { N: args.length }), ins, { n: args.length });
  }

  function params(list) {
    return (list || []).map(([name, type]) => b('ext_param', { NAME: name, TYPE: type || 'String' }));
  }

  const B = {
    chain,
    raw: b,
    v,
    // structure
    ext: (name, desc, members) => b('ext_class', { NAME: name, DESC: desc || '', ICON: 'icon.png' }, { MEMBERS: members }),
    cls: (name, members) => b('java_class', { NAME: name }, { MEMBERS: members }),
    ctor: (body) => b('ext_constructor', {}, { BODY: body }),
    jctor: (name, ps, body) => b('java_constructor', { NAME: name }, { PARAMS: params(ps), BODY: body }),
    imp: (path) => b('java_import', { PATH: path }),
    fn: (name, ret, desc, ps, body) => b('ext_function', { NAME: name, TYPE: ret || 'void', DESC: desc || '' }, { PARAMS: params(ps), BODY: body }),
    ev: (name, desc, ps) => b('ext_event', { NAME: name, DESC: desc || '' }, { PARAMS: params(ps) }),
    fire: (name, ...args) => withArgs('ext_fire_event', { NAME: name }, args),
    prop: (name, type, def, desc, opts, onChange) => {
      const o = opts || {};
      return b('ext_property', {
        NAME: name, TYPE: type, DEFAULT: String(def == null ? '' : def), DESC: desc || '',
        DESIGNER: o.designer !== false, CATEGORY: o.category || 'BEHAVIOR', READONLY: !!o.readonly,
      }, { ONCHANGE: onChange });
    },
    pget: (name) => b('ext_property_get', { NAME: name }),
    pset: (name, value) => b('ext_property_set', { NAME: name }, { VALUE: v(value) }),
    getter: (name, type, desc, body, value) => b('ext_getter', { NAME: name, TYPE: type, DESC: desc || '' }, { BODY: body, VALUE: v(value) }),
    method: (vis, name, ret, ps, body) => b('ext_method', { VIS: vis, NAME: name, TYPE: ret || 'void' }, { PARAMS: params(ps), BODY: body }),
    call: (name, ...args) => withArgs('java_call', { NAME: name }, args),
    callE: (name, ...args) => withArgs('java_call_expr', { NAME: name }, args),
    ret: (value) => b('java_return', {}, { VALUE: v(value) }),
    life: (event, body) => b('ext_lifecycle', { EVENT: event }, { BODY: body }),
    err: (fnName, msg) => b('ext_error', { FN: fnName }, { MSG: v(msg) }),
    // variables
    field: (mod, name, type, value) => b('java_field', { MOD: mod, NAME: name, TYPE: type }, { VALUE: v(value) }),
    decl: (name, type, value) => b('java_var_declare', { NAME: name, TYPE: type }, { VALUE: v(value) }),
    declC: (name, type, value) => b('java_var_declare_custom', { NAME: name, TYPE: type }, { VALUE: v(value) }),
    set: (name, value) => b('java_var_set', { NAME: name }, { VALUE: v(value) }),
    get: (name) => b('java_var_get', { NAME: name }),
    chg: (name, op, value) => b('java_var_change', { NAME: name, OP: op }, { VALUE: v(value) }),
    // control
    iff: (branches, elseBody) => {
      const ins = {};
      branches.forEach(([cond, body], i) => { ins['IF' + i] = v(cond); ins['DO' + i] = body; });
      if (elseBody) ins.ELSE = elseBody;
      const extra = {};
      if (branches.length > 1) extra.elseIfCount = branches.length - 1;
      if (elseBody) extra.hasElse = true;
      return b('controls_if', {}, ins, Object.keys(extra).length ? extra : undefined);
    },
    forr: (name, from, to, step, body) => b('java_for', { VAR: name }, { FROM: v(from), TO: v(to), STEP: v(step == null ? 1 : step), DO: body }),
    each: (name, type, kind, list, body) => b('java_foreach', { VAR: name, TYPE: type, KIND: kind }, { LIST: v(list), DO: body }),
    whl: (cond, body) => b('controls_whileUntil', { MODE: 'WHILE' }, { BOOL: v(cond), DO: body }),
    rep: (times, body) => b('controls_repeat_ext', {}, { TIMES: v(times), DO: body }),
    brk: () => b('controls_flow_statements', { FLOW: 'BREAK' }),
    cont: () => b('controls_flow_statements', { FLOW: 'CONTINUE' }),
    tryc: (body, type, name, catchBody, fin) => b('java_try', { TYPE: type || 'Exception', VAR: name || 'e' }, { TRY: body, CATCH: catchBody, FINALLY: fin }),
    throwE: (msg) => b('java_throw', {}, { MSG: v(msg) }),
    sw: (value, cases) => b('java_switch', {}, { VALUE: v(value), CASES: cases }),
    cas: (value, body) => b('java_case', { VALUE: String(value) }, { DO: body }),
    ui: (body) => b('java_run_ui', {}, { DO: body }),
    bg: (body) => b('java_run_async', {}, { DO: body }),
    delay: (ms, body) => b('java_delay', {}, { MS: v(ms), DO: body }),
    // logic
    cmp: (a, op, c) => b('logic_compare', { OP: op }, { A: v(a), B: v(c) }),
    and: (a, c) => b('logic_operation', { OP: 'AND' }, { A: v(a), B: v(c) }),
    or: (a, c) => b('logic_operation', { OP: 'OR' }, { A: v(a), B: v(c) }),
    not: (a) => b('logic_negate', {}, { BOOL: v(a) }),
    nul: () => b('logic_null'),
    tern: (c, a, d) => b('logic_ternary', {}, { IF: v(c), THEN: v(a), ELSE: v(d) }),
    eq: (a, c) => b('java_equals', {}, { A: v(a), B: v(c) }),
    // math
    n: (x) => b('math_number', { NUM: x }),
    ar: (a, op, c) => b('math_arithmetic', { OP: op }, { A: v(a), B: v(c) }),
    add: (a, c) => B.ar(a, 'ADD', c),
    sub: (a, c) => B.ar(a, 'MINUS', c),
    mul: (a, c) => B.ar(a, 'MULTIPLY', c),
    div: (a, c) => B.ar(a, 'DIVIDE', c),
    pow: (a, c) => B.ar(a, 'POWER', c),
    single: (op, x) => b('math_single', { OP: op }, { NUM: v(x) }),
    trig: (op, x) => b('math_trig', { OP: op }, { NUM: v(x) }),
    konst: (c) => b('math_constant', { CONSTANT: c }),
    round: (op, x) => b('math_round', { OP: op }, { NUM: v(x) }),
    mod: (a, c) => b('math_modulo', {}, { DIVIDEND: v(a), DIVISOR: v(c) }),
    rnd: (a, c) => b('math_random_int', {}, { FROM: v(a), TO: v(c) }),
    rndf: () => b('math_random_float'),
    numprop: (prop, x) => b('math_number_property', { PROPERTY: prop }, { NUMBER_TO_CHECK: v(x) },
      prop === 'DIVISIBLE_BY' ? { divisorInput: true } : undefined),
    cast: (x, type) => b('java_cast', { TYPE: type }, { VALUE: v(x) }),
    toNum: (x) => b('java_number_obj', {}, { VALUE: v(x) }),
    minmax: (op, a, c) => b('java_math_minmax', { OP: op }, { A: v(a), B: v(c) }),
    fmt: (x, places) => b('java_format_number', { PLACES: places }, { NUM: v(x) }),
    // text
    t: (s) => b('text', { TEXT: s }),
    join: (...parts) => {
      const ins = {};
      parts.forEach((p, i) => { ins['ADD' + i] = v(p); });
      return b('text_join', {}, ins, { itemCount: parts.length });
    },
    tlen: (x) => b('java_text_length', {}, { TEXT: v(x) }),
    ttr: (op, x) => b('java_text_transform', { OP: op }, { TEXT: v(x) }),
    tchk: (a, op, c) => b('java_text_check', { OP: op }, { A: v(a), B: v(c) }),
    tempty: (x) => b('java_text_is_empty', {}, { TEXT: v(x) }),
    tidx: (find, text, op) => b('java_text_index', { OP: op || 'indexOf' }, { FIND: v(find), TEXT: v(text) }),
    tsub: (text, from, to) => b('java_text_substring', {}, { TEXT: v(text), FROM: v(from), TO: v(to) }),
    tchar: (text, i) => b('java_text_char_at', {}, { TEXT: v(text), INDEX: v(i) }),
    trep: (text, a, c) => b('java_text_replace', {}, { TEXT: v(text), FROM: v(a), TO: v(c) }),
    tsplit: (text, sep) => b('java_text_split', {}, { TEXT: v(text), SEP: v(sep) }),
    tstr: (x) => b('java_to_text', {}, { VALUE: v(x) }),
    tcount: (find, text) => b('java_text_count', {}, { FIND: v(find), TEXT: v(text) }),
    // lists
    list: (...items) => {
      const ins = {};
      items.forEach((p, i) => { ins['ADD' + i] = v(p); });
      return b('lists_create_with', {}, ins, { itemCount: items.length });
    },
    lnew: () => b('java_list_new'),
    ladd: (l, item) => b('java_list_add', {}, { LIST: v(l), ITEM: v(item) }),
    lget: (l, i) => b('java_list_get', {}, { LIST: v(l), INDEX: v(i) }),
    lset: (l, i, item) => b('java_list_set', {}, { LIST: v(l), INDEX: v(i), ITEM: v(item) }),
    lrem: (l, i) => b('java_list_remove', {}, { LIST: v(l), INDEX: v(i) }),
    linfo: (op, l) => b('java_list_info', { OP: op }, { LIST: v(l) }),
    lfind: (l, op, item) => b('java_list_find', { OP: op }, { LIST: v(l), ITEM: v(item) }),
    lclear: (l) => b('java_list_clear', {}, { LIST: v(l) }),
    lsort: (l, dir) => b('java_list_sort', { DIR: dir || 'ASC' }, { LIST: v(l) }),
    ljoin: (l, sep) => b('java_list_join', {}, { LIST: v(l), SEP: v(sep) }),
    toYail: (l) => b('java_list_to_yail', {}, { LIST: v(l) }),
    fromYail: (y) => b('java_yail_to_list', {}, { YAIL: v(y) }),
    // dictionaries
    dnew: () => b('java_dict_new'),
    dput: (d, k, val) => b('java_dict_put', {}, { DICT: v(d), KEY: v(k), VALUE: v(val) }),
    dget: (d, k, def) => b('java_dict_get', {}, { DICT: v(d), KEY: v(k), DEFAULT: v(def) }),
    dinfo: (op, d) => b('java_dict_info', { OP: op }, { DICT: v(d) }),
    dhas: (d, k) => b('java_dict_has', {}, { DICT: v(d), KEY: v(k) }),
    drem: (d, k) => b('java_dict_remove', {}, { DICT: v(d), KEY: v(k) }),
    // colors
    cnamed: (c) => b('java_color_named', { COLOR: c }),
    crgb: (a, r, g, bl) => b('java_color_rgb', {}, { A: v(a), R: v(r), G: v(g), B: v(bl) }),
    chex: (h) => b('java_color_hex', {}, { HEX: v(h) }),
    cpart: (p, c) => b('java_color_part', { PART: p }, { COLOR: v(c) }),
    c2hex: (c) => b('java_color_to_hex', {}, { COLOR: v(c) }),
    // android
    toast: (x, len) => b('java_toast', { LEN: len || 'SHORT' }, { TEXT: v(x) }),
    log: (x, tag) => b('java_log', { TAG: tag || 'Extension' }, { TEXT: v(x) }),
    vib: (ms) => b('java_vibrate', {}, { MS: v(ms) }),
    url: (u) => b('java_open_url', {}, { URL: v(u) }),
    share: (text, title) => b('java_share_text', {}, { TEXT: v(text), TITLE: v(title) }),
    clip: (text) => b('java_clipboard', {}, { TEXT: v(text) }),
    clipGet: () => b('java_clipboard_get'),
    psave: (k, val) => b('java_prefs_save', {}, { KEY: v(k), VALUE: v(val) }),
    pload: (k, def) => b('java_prefs_load', {}, { KEY: v(k), DEFAULT: v(def) }),
    dev: (info) => b('java_device_info', { INFO: info }),
    now: () => b('java_time', { OP: 'System.currentTimeMillis()' }),
    datef: (ms, pattern) => b('java_date_format', {}, { MILLIS: v(ms), PATTERN: v(pattern) }),
    form: () => b('java_form'),
    http: (u) => b('java_http_get', {}, { URL: v(u) }),
    jget: (json, key) => b('java_json_get', {}, { JSON: v(json), KEY: v(key) }),
    // objects
    nnew: (type, ...args) => withArgs('java_new', { TYPE: type }, args),
    on: (target, method, ...args) => withArgs('java_call_on', { METHOD: method }, args, { TARGET: v(target) }),
    onE: (target, method, ...args) => withArgs('java_call_on_expr', { METHOD: method }, args, { TARGET: v(target) }),
    mem: (target, name) => b('java_get_member', { NAME: name }, { TARGET: v(target) }),
    self: () => b('java_this'),
    inst: (x, type) => b('java_instanceof', { TYPE: type }, { VALUE: v(x) }),
    as: (x, type) => b('java_cast_to', { TYPE: type }, { VALUE: v(x) }),
    rawS: (code) => b('java_raw_statement', { CODE: code }),
    rawE: (code) => b('java_raw_expr', { CODE: code }),
    rawM: (code) => b('java_raw_member', { CODE: code }),
    cmt: (text) => b('java_comment', { TEXT: text }),
    cmtM: (text) => b('java_comment_member', { TEXT: text }),
  };

  /** Builds a full workspace state from top-level blocks. */
  B.workspace = function (tops) {
    let y = 20;
    return {
      blocks: {
        languageVersion: 0,
        blocks: tops.map((t, i) => {
          const blk = JSON.parse(JSON.stringify(t));
          blk.x = 30 + (i % 2) * 40;
          blk.y = y;
          y += 600;
          return blk;
        }),
      },
    };
  };

  root.CCB = B;
})(typeof window !== 'undefined' ? window : globalThis);
