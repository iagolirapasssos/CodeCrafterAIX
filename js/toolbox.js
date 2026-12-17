/*
 * CodeCrafter AIX - block toolbox (categories and default inputs).
 * Author: Francisco Iago Lira Passos. MIT License.
 */
(function (root) {
  'use strict';

  const L = (o) => root.CC_L(o);
  const C = root.CC_COLOURS;

  const num = (n) => ({ shadow: { type: 'math_number', fields: { NUM: n } } });
  const txt = (s) => ({ shadow: { type: 'text', fields: { TEXT: s } } });
  const blk = (type, inputs, fields, extraState) => {
    const b = { kind: 'block', type };
    if (inputs) b.inputs = inputs;
    if (fields) b.fields = fields;
    if (extraState) b.extraState = extraState;
    return b;
  };
  const label = (text) => ({ kind: 'label', text });
  const cat = (name, colour, icon, contents, extra) => Object.assign({
    kind: 'category', name, colour, contents, cssconfig: { icon: 'cc-cat-icon cc-icon-' + icon },
  }, extra || {});

  function build() {
    return {
      kind: 'categoryToolbox',
      contents: [
        cat(L({ en: 'Extension', pt: 'Extensão', es: 'Extensión' }), C.ext, 'extension', [
          label(L({ en: 'Classes', pt: 'Classes', es: 'Clases' })),
          blk('ext_class'),
          blk('java_class'),
          blk('java_import'),
          label(L({ en: 'Construction', pt: 'Construção', es: 'Construcción' })),
          blk('ext_constructor'),
          blk('java_constructor'),
          blk('ext_lifecycle'),
        ]),
        cat(L({ en: 'Blocks of the extension', pt: 'Blocos da extensão', es: 'Bloques de la extensión' }), C.members, 'widgets', [
          blk('ext_function', { PARAMS: { block: { type: 'ext_param', fields: { NAME: 'value', TYPE: 'String' } } } }),
          blk('ext_param'),
          blk('java_return'),
          blk('ext_event', { PARAMS: { block: { type: 'ext_param', fields: { NAME: 'value', TYPE: 'String' } } } }),
          blk('ext_fire_event', null, { N: 1 }, { n: 1 }),
          blk('ext_property'),
          blk('ext_property_get'),
          blk('ext_property_set'),
          blk('ext_getter'),
          blk('ext_method'),
          blk('java_call', null, { N: 0 }, { n: 0 }),
          blk('java_call_expr', null, { N: 0 }, { n: 0 }),
          blk('ext_error', { MSG: txt('Something went wrong') }),
        ]),
        cat(L({ en: 'Control', pt: 'Controle', es: 'Control' }), C.control, 'alt_route', [
          blk('controls_if'),
          blk('controls_ifelse'),
          blk('java_for', { FROM: num(1), TO: num(10), STEP: num(1) }),
          blk('java_foreach'),
          blk('controls_repeat_ext', { TIMES: num(10) }),
          blk('controls_whileUntil'),
          blk('controls_flow_statements'),
          blk('java_switch'),
          blk('java_case'),
          label(L({ en: 'Errors', pt: 'Erros', es: 'Errores' })),
          blk('java_try'),
          blk('java_throw', { MSG: txt('Invalid value') }),
          label(L({ en: 'Threads and time', pt: 'Threads e tempo', es: 'Hilos y tiempo' })),
          blk('java_run_async'),
          blk('java_run_ui'),
          blk('java_delay', { MS: num(1000) }),
        ]),
        cat(L({ en: 'Logic', pt: 'Lógica', es: 'Lógica' }), C.logic, 'rule', [
          blk('logic_compare'),
          blk('logic_operation'),
          blk('logic_negate'),
          blk('logic_boolean'),
          blk('logic_null'),
          blk('logic_ternary'),
          blk('java_equals'),
        ]),
        cat(L({ en: 'Math', pt: 'Matemática', es: 'Matemáticas' }), C.math, 'calculate', [
          blk('math_number'),
          blk('math_arithmetic', { A: num(1), B: num(1) }),
          blk('math_single', { NUM: num(9) }),
          blk('math_trig', { NUM: num(45) }),
          blk('math_constant'),
          blk('math_number_property', { NUMBER_TO_CHECK: num(0) }),
          blk('math_round', { NUM: num(3.1) }),
          blk('math_modulo', { DIVIDEND: num(64), DIVISOR: num(10) }),
          blk('math_constrain', { VALUE: num(50), LOW: num(1), HIGH: num(100) }),
          blk('java_math_minmax'),
          blk('math_random_int', { FROM: num(1), TO: num(100) }),
          blk('math_random_float'),
          blk('math_atan2', { X: num(1), Y: num(1) }),
          blk('java_cast'),
          blk('java_number_obj'),
          blk('java_format_number'),
        ]),
        cat(L({ en: 'Text', pt: 'Texto', es: 'Texto' }), C.text, 'text_fields', [
          blk('text'),
          blk('text_join'),
          blk('java_text_length', { TEXT: txt('abc') }),
          blk('java_text_transform', { TEXT: txt('abc') }),
          blk('java_text_check'),
          blk('java_text_is_empty'),
          blk('java_text_index'),
          blk('java_text_substring', { FROM: num(0), TO: num(3) }),
          blk('java_text_char_at', { INDEX: num(0) }),
          blk('java_text_replace'),
          blk('java_text_split', { SEP: txt(',') }),
          blk('java_text_count'),
          blk('java_to_text'),
        ]),
        cat(L({ en: 'Lists', pt: 'Listas', es: 'Listas' }), C.lists, 'format_list_bulleted', [
          blk('java_list_new'),
          blk('lists_create_with'),
          blk('java_list_add'),
          blk('java_list_get', { INDEX: num(0) }),
          blk('java_list_set', { INDEX: num(0) }),
          blk('java_list_remove', { INDEX: num(0) }),
          blk('java_list_info'),
          blk('java_list_find'),
          blk('java_list_clear'),
          blk('java_list_sort'),
          blk('java_list_join', { SEP: txt(', ') }),
          label('App Inventor'),
          blk('java_list_to_yail'),
          blk('java_yail_to_list'),
        ]),
        cat(L({ en: 'Dictionaries', pt: 'Dicionários', es: 'Diccionarios' }), C.dict, 'data_object', [
          blk('java_dict_new'),
          blk('java_dict_put'),
          blk('java_dict_get'),
          blk('java_dict_has'),
          blk('java_dict_remove'),
          blk('java_dict_info'),
        ]),
        cat(L({ en: 'Variables', pt: 'Variáveis', es: 'Variables' }), C.vars, 'variables', [
          blk('java_field'),
          blk('java_var_declare'),
          blk('java_var_declare_custom'),
          blk('java_var_set'),
          blk('java_var_get'),
          blk('java_var_change', { VALUE: num(1) }),
        ]),
        cat(L({ en: 'Colors', pt: 'Cores', es: 'Colores' }), C.colors, 'palette', [
          blk('java_color_named'),
          blk('java_color_rgb', { A: num(255), R: num(255), G: num(0), B: num(0) }),
          blk('java_color_hex', { HEX: txt('#2196F3') }),
          blk('java_color_part'),
          blk('java_color_to_hex'),
        ]),
        cat('Android', C.android, 'android', [
          blk('java_toast', { TEXT: txt('Hello!') }),
          blk('java_log', { TEXT: txt('Debug') }),
          blk('java_vibrate', { MS: num(300) }),
          blk('java_open_url', { URL: txt('https://example.com') }),
          blk('java_share_text', { TEXT: txt('Hello'), TITLE: txt('Share with') }),
          blk('java_clipboard'),
          blk('java_clipboard_get'),
          blk('java_prefs_save', { KEY: txt('key') }),
          blk('java_prefs_load', { KEY: txt('key'), DEFAULT: txt('') }),
          blk('java_device_info'),
          blk('java_time'),
          blk('java_date_format', { PATTERN: txt('dd/MM/yyyy HH:mm') }),
          blk('java_form'),
          label(L({ en: 'Web', pt: 'Internet', es: 'Internet' })),
          blk('java_http_get', { URL: txt('https://example.com') }),
          blk('java_json_get', { KEY: txt('name') }),
        ]),
        cat(L({ en: 'Objects', pt: 'Objetos', es: 'Objetos' }), C.objects, 'data_array', [
          blk('java_new', null, { N: 0 }, { n: 0 }),
          blk('java_call_on', null, { N: 0 }, { n: 0 }),
          blk('java_call_on_expr', null, { N: 0 }, { n: 0 }),
          blk('java_get_member'),
          blk('java_this'),
          blk('java_instanceof'),
          blk('java_cast_to'),
        ]),
        cat(L({ en: 'Plain Java', pt: 'Java direto', es: 'Java directo' }), C.advanced, 'code', [
          blk('java_raw_statement'),
          blk('java_raw_expr'),
          blk('java_raw_member'),
          blk('java_comment'),
          blk('java_comment_member'),
        ]),
      ],
    };
  }

  root.CC_TOOLBOX = { build };
})(typeof window !== 'undefined' ? window : globalThis);
