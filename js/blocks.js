/*
 * CodeCrafter AIX - block definitions and their Java generators.
 * Author: Francisco Iago Lira Passos. MIT License.
 *
 * Block text is translated at creation time: L({en, pt, es}) picks the
 * current language (window.CC_LANG). Changing the language reloads the
 * workspace so every block is rebuilt with the new text.
 */
(function (root) {
  'use strict';
  const Blockly = root.Blockly;
  const java = root.javaGenerator;
  const O = java.Order;
  const A = java.ANNOT;
  const R = java.RUNTIME;

  function L(o) {
    if (typeof o === 'string') return o;
    const lang = root.CC_LANG || 'en';
    return o[lang] || o.en;
  }
  root.CC_L = L;

  const C = {
    ext: '#4F46E5', members: '#059669', control: '#D97706', logic: '#0284C7',
    math: '#7C3AED', text: '#DB2777', lists: '#0891B2', dict: '#65A30D',
    vars: '#EA580C', objects: '#475569', android: '#16A34A', colors: '#E11D48',
    advanced: '#334155', comments: '#94A3B8',
  };
  root.CC_COLOURS = C;

  const BLOCK_TYPES = ['int', 'long', 'double', 'float', 'boolean', 'String', 'YailList',
    'YailDictionary', 'Object', 'Component', 'AndroidViewComponent'];
  const JAVA_TYPES = ['int', 'long', 'double', 'float', 'boolean', 'char', 'String', 'Object',
    'List<Object>', 'Map<String, Object>', 'YailList', 'YailDictionary', 'Component',
    'AndroidViewComponent', 'Context', 'View'];
  const typeOptions = (list) => list.map((t) => [t, t]);
  const RETURN_OPTIONS = () => [[L({ en: 'nothing (void)', pt: 'nada (void)', es: 'nada (void)' }), 'void']]
    .concat(typeOptions(BLOCK_TYPES));

  // ---------- helpers for block definitions ----------
  const tf = (name, text) => ({ type: 'field_input', name, text: text == null ? '' : text });
  const dd = (name, options) => ({ type: 'field_dropdown', name, options: () => options().map(([l, v]) => [L(l), v]) });
  const num = (name, value, min, max) => ({ type: 'field_number', name, value, min, max, precision: 1 });
  const cb = (name, checked) => ({ type: 'field_checkbox', name, checked: !!checked });
  const val = (name, check) => (check ? { type: 'input_value', name, check } : { type: 'input_value', name });
  const st = (name, check) => (check ? { type: 'input_statement', name, check } : { type: 'input_statement', name });
  const dummy = () => ({ type: 'input_dummy' });

  /**
   * def(type, {colour, lines: [[text, args], ...], output, statement, member,
   *     hat, tooltip, inline}, generator)
   * member: the block chains only with other class members.
   */
  function def(type, spec, generator) {
    Blockly.Blocks[type] = {
      init: function () {
        const json = { type, colour: spec.colour, tooltip: spec.tooltip ? L(spec.tooltip) : '' };
        spec.lines.forEach(([text, args], i) => {
          json['message' + i] = L(text);
          if (args && args.length) {
            json['args' + i] = args.map((a) => {
              if (a.type === 'field_dropdown' && typeof a.options === 'function') {
                return Object.assign({}, a, { options: a.options() });
              }
              return a;
            });
          }
        });
        if (spec.output !== undefined) json.output = spec.output;
        if (spec.member) {
          json.previousStatement = 'member';
          json.nextStatement = 'member';
        } else if (spec.statement) {
          json.previousStatement = spec.statement === true ? null : spec.statement;
          json.nextStatement = spec.statement === true ? null : spec.statement;
        }
        if (spec.terminal) delete json.nextStatement;
        if (spec.inline !== undefined) json.inputsInline = spec.inline;
        this.jsonInit(json);
        if (spec.extraInit) spec.extraInit.call(this);
      },
    };
    if (spec.mixin) Object.assign(Blockly.Blocks[type], spec.mixin);
    if (generator) java.forBlock[type] = generator;
  }

  /**
   * Mixin for blocks with a variable number of value inputs ARG0..ARGn,
   * controlled by the number field N.
   */
  function argsMixin(label) {
    return {
      extraInit: function () {
        const field = this.getField('N');
        field.setValidator((v) => {
          const n = Math.max(0, Math.min(20, Math.round(Number(v) || 0)));
          this.updateShape_(n);
          return n;
        });
        this.updateShape_(Number(field.getValue()) || 0);
      },
      mixin: {
        updateShape_: function (n) {
          let i = 0;
          while (this.getInput('ARG' + i)) {
            if (i >= n) this.removeInput('ARG' + i);
            i++;
          }
          for (let j = 0; j < n; j++) {
            if (!this.getInput('ARG' + j)) {
              this.appendValueInput('ARG' + j).setAlign(Blockly.inputs.Align.RIGHT)
                .appendField(L(label) + ' ' + (j + 1));
            }
          }
          this.argCount_ = n;
        },
        saveExtraState: function () {
          return { n: this.argCount_ || 0 };
        },
        loadExtraState: function (state) {
          this.updateShape_((state && state.n) || 0);
        },
      },
    };
  }

  function argsCode(block) {
    const out = [];
    for (let i = 0; i < (block.argCount_ || 0); i++) {
      out.push(java.valueOr(block, 'ARG' + i, O.NONE, 'null'));
    }
    return out.join(', ');
  }

  const ARG = { en: 'argument', pt: 'argumento', es: 'argumento' };

  java.toNumberCall = function (code) {
    this.addHelper('toNumber', 'private static double toNumber(Object value) {\n' +
      '    if (value instanceof Number) return ((Number) value).doubleValue();\n' +
      '    try {\n        return Double.parseDouble(String.valueOf(value).trim());\n' +
      '    } catch (NumberFormatException e) {\n        return 0;\n    }\n}');
    return 'toNumber(' + code + ')';
  };

  /** True when a value block surely gives a primitive number. */
  function isNumeric(b) {
    if (!b) return false;
    if (/^math_/.test(b.type) && b.type !== 'math_on_list') return true;
    const check = b.outputConnection && b.outputConnection.getCheck();
    return !!(check && check.includes('Number'));
  }

  // =====================================================================
  // Extension structure
  // =====================================================================
  def('ext_class', {
    colour: C.ext,
    lines: [
      [{ en: 'extension %1', pt: 'extensão %1', es: 'extensión %1' }, [tf('NAME', 'MyExtension')]],
      [{ en: 'description %1', pt: 'descrição %1', es: 'descripción %1' }, [tf('DESC', 'My first extension')]],
      [{ en: 'icon %1', pt: 'ícone %1', es: 'icono %1' }, [tf('ICON', 'icon.png')]],
      ['%1', [st('MEMBERS', 'member')]],
    ],
    tooltip: {
      en: 'An App Inventor extension. Put properties, functions and events inside it.',
      pt: 'Uma extensão do App Inventor. Coloque propriedades, funções e eventos dentro dela.',
      es: 'Una extensión de App Inventor. Pon propiedades, funciones y eventos dentro.',
    },
  }, function (block) {
    const name = java.pascal(block.getFieldValue('NAME'), 'MyExtension');
    const desc = block.getFieldValue('DESC') || '';
    const icon = (block.getFieldValue('ICON') || '').trim() || 'icon.png';
    java.addImport(A + 'Extension');
    java.addImport(R + 'AndroidNonvisibleComponent');
    java.addImport(R + 'ComponentContainer');
    const members = java.statementToCode(block, 'MEMBERS').replace(/\s+$/, '');
    const interfaces = [...java.interfaces_];
    const ctor = java.indentBlock(java.ctorLines_.join(''), java.INDENT).replace(/\s+$/, '');
    const helpers = [...java.helpers_.values()].map((h) => java.indentBlock(h.trim(), java.INDENT));
    let code = '/**\n * ' + (desc || name).replace(/\*\//g, '* /').split('\n').join('\n * ') + '\n */\n';
    code += '@Extension(\n' + java.INDENT + 'description = ' + java.quote(desc) + ',\n' +
      java.INDENT + 'icon = ' + java.quote(icon) + '\n)\n';
    code += 'public class ' + name + ' extends AndroidNonvisibleComponent' +
      (interfaces.length ? '\n' + java.INDENT + java.INDENT + 'implements ' + interfaces.join(', ') : '') + ' {\n\n';
    code += java.INDENT + 'public ' + name + '(ComponentContainer container) {\n' +
      java.INDENT + java.INDENT + 'super(container.$form());\n' + (ctor ? ctor + '\n' : '') + java.INDENT + '}\n';
    if (members) code += '\n' + members + '\n';
    if (helpers.length) code += '\n' + helpers.join('\n\n') + '\n';
    code += '}\n';
    return code;
  });

  def('java_class', {
    colour: C.ext,
    lines: [
      [{ en: 'helper class %1', pt: 'classe auxiliar %1', es: 'clase auxiliar %1' }, [tf('NAME', 'Helper')]],
      ['%1', [st('MEMBERS', 'member')]],
    ],
    tooltip: {
      en: 'A plain Java class in the same package, to organize your code. Its methods are not blocks.',
      pt: 'Uma classe Java comum no mesmo pacote, para organizar o código. Os métodos dela não viram blocos.',
      es: 'Una clase Java común en el mismo paquete, para organizar el código.',
    },
  }, function (block) {
    const name = java.pascal(block.getFieldValue('NAME'), 'Helper');
    const members = java.statementToCode(block, 'MEMBERS').replace(/\s+$/, '');
    const helpers = [...java.helpers_.values()].map((h) => java.indentBlock(h.trim(), java.INDENT));
    let code = 'public class ' + name + ' {\n';
    if (members) code += '\n' + members + '\n';
    if (helpers.length) code += '\n' + helpers.join('\n\n') + '\n';
    return code + '}\n';
  });

  def('ext_constructor', {
    colour: C.ext, member: true,
    lines: [
      [{ en: 'when the extension is created', pt: 'ao criar a extensão', es: 'al crear la extensión' }, []],
      ['%1', [st('BODY')]],
    ],
    tooltip: {
      en: 'Runs once, when the screen creates the component.',
      pt: 'Roda uma vez, quando a tela cria o componente.',
      es: 'Se ejecuta una vez, cuando la pantalla crea el componente.',
    },
  }, function (block) {
    java.ctorLines_.push(java.statementToCode(block, 'BODY'));
    return '';
  });

  def('java_constructor', {
    colour: C.ext, member: true,
    lines: [
      [{ en: 'constructor of %1', pt: 'construtor de %1', es: 'constructor de %1' }, [tf('NAME', 'Helper')]],
      [{ en: 'parameters %1', pt: 'parâmetros %1', es: 'parámetros %1' }, [st('PARAMS', 'param')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('BODY')]],
    ],
    tooltip: {
      en: 'Constructor of a helper class. The name must match the class name.',
      pt: 'Construtor de uma classe auxiliar. O nome deve ser igual ao da classe.',
      es: 'Constructor de una clase auxiliar. El nombre debe ser igual al de la clase.',
    },
  }, function (block) {
    const name = java.pascal(block.getFieldValue('NAME'), 'Helper');
    const params = java.params(block, 'PARAMS').map((p) => p.type + ' ' + p.name).join(', ');
    return 'public ' + name + '(' + params + ') {\n' + java.statementToCode(block, 'BODY') + '}\n\n';
  });

  def('java_import', {
    colour: C.ext, member: true,
    lines: [[{ en: 'import %1', pt: 'importar %1', es: 'importar %1' }, [tf('PATH', 'java.util.Locale')]]],
    tooltip: { en: 'Adds a Java import to the file.', pt: 'Adiciona um import Java ao arquivo.', es: 'Agrega un import Java al archivo.' },
  }, function (block) {
    const path = (block.getFieldValue('PATH') || '').trim().replace(/^import\s+/, '').replace(/;$/, '');
    if (path) java.addImport(path);
    return '';
  });

  // =====================================================================
  // Blocks the extension shows in App Inventor
  // =====================================================================
  def('ext_param', {
    colour: C.members, statement: 'param',
    lines: [[{ en: 'parameter %1 type %2', pt: 'parâmetro %1 tipo %2', es: 'parámetro %1 tipo %2' },
      [tf('NAME', 'value'), dd('TYPE', () => typeOptions(JAVA_TYPES))]]],
    tooltip: { en: 'A parameter. Use camelCase names.', pt: 'Um parâmetro. Use nomes em camelCase.', es: 'Un parámetro. Usa nombres en camelCase.' },
  });

  /** True when a statement chain always ends with return or throw. */
  function endsWithReturn(first) {
    let b = first;
    let last = null;
    while (b) {
      if (b.isEnabled()) last = b;
      b = b.getNextBlock();
    }
    if (!last) return false;
    switch (last.type) {
      case 'java_return':
      case 'java_throw':
        return true;
      case 'controls_if': {
        if (!last.getInput('ELSE')) return false;
        let i = 0;
        while (last.getInput('DO' + i)) {
          if (!endsWithReturn(last.getInputTargetBlock('DO' + i))) return false;
          i++;
        }
        return endsWithReturn(last.getInputTargetBlock('ELSE'));
      }
      case 'java_try':
        if (endsWithReturn(last.getInputTargetBlock('FINALLY'))) return true;
        return endsWithReturn(last.getInputTargetBlock('TRY')) && endsWithReturn(last.getInputTargetBlock('CATCH'));
      case 'java_switch': {
        let c = last.getInputTargetBlock('CASES');
        let hasDefault = false;
        if (!c) return false;
        while (c) {
          if (c.isEnabled()) {
            if (/^default$/i.test((c.getFieldValue('VALUE') || '').trim())) hasDefault = true;
            if (!endsWithReturn(c.getInputTargetBlock('DO'))) return false;
          }
          c = c.getNextBlock();
        }
        return hasDefault;
      }
      default:
        return false;
    }
  }
  java.endsWithReturn = endsWithReturn;

  function needsReturn(block, input) {
    return !endsWithReturn(block.getInputTargetBlock(input));
  }

  function methodBody(block, returnType) {
    let body = java.statementToCode(block, 'BODY');
    if (returnType !== 'void' && needsReturn(block, 'BODY')) {
      body += java.INDENT + 'return ' + java.defaultValue(returnType) + ';\n';
    }
    return body;
  }

  def('ext_function', {
    colour: C.members, member: true,
    lines: [
      [{ en: 'function %1 returns %2', pt: 'função %1 retorna %2', es: 'función %1 devuelve %2' },
        [tf('NAME', 'DoSomething'), dd('TYPE', RETURN_OPTIONS)]],
      [{ en: 'description %1', pt: 'descrição %1', es: 'descripción %1' }, [tf('DESC', '')]],
      [{ en: 'parameters %1', pt: 'parâmetros %1', es: 'parámetros %1' }, [st('PARAMS', 'param')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('BODY')]],
    ],
    tooltip: {
      en: 'A method block (@SimpleFunction). Use PascalCase names.',
      pt: 'Um bloco de método (@SimpleFunction). Use nomes em PascalCase.',
      es: 'Un bloque de método (@SimpleFunction). Usa nombres en PascalCase.',
    },
  }, function (block) {
    java.addImport(A + 'SimpleFunction');
    const name = java.pascal(block.getFieldValue('NAME'), 'DoSomething');
    const type = java.useType(block.getFieldValue('TYPE'));
    const params = java.params(block, 'PARAMS').map((p) => p.type + ' ' + p.name).join(', ');
    return '@SimpleFunction(description = ' + java.quote(block.getFieldValue('DESC')) + ')\n' +
      'public ' + type + ' ' + name + '(' + params + ') {\n' + methodBody(block, type) + '}\n\n';
  });

  def('ext_event', {
    colour: C.members, member: true,
    lines: [
      [{ en: 'event %1', pt: 'evento %1', es: 'evento %1' }, [tf('NAME', 'SomethingHappened')]],
      [{ en: 'description %1', pt: 'descrição %1', es: 'descripción %1' }, [tf('DESC', '')]],
      [{ en: 'parameters %1', pt: 'parâmetros %1', es: 'parámetros %1' }, [st('PARAMS', 'param')]],
    ],
    tooltip: {
      en: 'An event block (@SimpleEvent). Fire it with the "fire event" block.',
      pt: 'Um bloco de evento (@SimpleEvent). Dispare com o bloco "disparar evento".',
      es: 'Un bloque de evento (@SimpleEvent). Dispáralo con el bloque "disparar evento".',
    },
  }, function (block) {
    java.addImport(A + 'SimpleEvent');
    java.addImport(R + 'EventDispatcher');
    const name = java.pascal(block.getFieldValue('NAME'), 'SomethingHappened');
    const params = java.params(block, 'PARAMS');
    const args = ['this', java.quote(name)].concat(params.map((p) => p.name)).join(', ');
    return '@SimpleEvent(description = ' + java.quote(block.getFieldValue('DESC')) + ')\n' +
      'public void ' + name + '(' + params.map((p) => p.type + ' ' + p.name).join(', ') + ') {\n' +
      java.INDENT + 'EventDispatcher.dispatchEvent(' + args + ');\n}\n\n';
  });

  const fireArgs = argsMixin(ARG);
  def('ext_fire_event', {
    colour: C.members, statement: true,
    lines: [[{ en: 'fire event %1 with %2 arguments', pt: 'disparar evento %1 com %2 argumentos', es: 'disparar evento %1 con %2 argumentos' },
      [tf('NAME', 'SomethingHappened'), num('N', 0, 0, 20)]]],
    tooltip: {
      en: 'Fires one of your events. Arguments must match its parameters.',
      pt: 'Dispara um dos seus eventos. Os argumentos devem bater com os parâmetros.',
      es: 'Dispara uno de tus eventos. Los argumentos deben coincidir con sus parámetros.',
    },
    extraInit: fireArgs.extraInit, mixin: fireArgs.mixin,
  }, function (block) {
    return java.pascal(block.getFieldValue('NAME'), 'SomethingHappened') + '(' + argsCode(block) + ');\n';
  });

  const PROP_TYPES = () => [['int', 'int'], ['long', 'long'], ['double', 'double'], ['float', 'float'],
    ['boolean', 'boolean'], ['String', 'String'], [{ en: 'color (int)', pt: 'cor (int)', es: 'color (int)' }, 'color']];
  const CATEGORIES = () => [['BEHAVIOR', 'BEHAVIOR'], ['APPEARANCE', 'APPEARANCE'], ['ADVANCED', 'ADVANCED']];

  function literalFor(type, raw) {
    const v = String(raw == null ? '' : raw).trim();
    switch (type) {
      case 'String': return java.quote(raw == null ? '' : raw);
      case 'boolean': return /^(true|sim|verdadeiro|1)$/i.test(v) ? 'true' : 'false';
      case 'color': {
        const hex = v.replace(/^&H|^#|^0x/i, '');
        if (/^[0-9a-f]{6}$/i.test(hex)) return '0xFF' + hex.toUpperCase();
        if (/^[0-9a-f]{8}$/i.test(hex)) return '0x' + hex.toUpperCase();
        return '0xFF000000';
      }
      case 'long': return (Number.isFinite(Number(v)) && v !== '' ? String(Math.trunc(Number(v))) : '0') + 'L';
      case 'float': return (Number.isFinite(Number(v)) && v !== '' ? String(Number(v)) : '0') + 'f';
      case 'double': return Number.isFinite(Number(v)) && v !== '' ? String(Number(v)) : '0';
      default: return Number.isFinite(Number(v)) && v !== '' ? String(Math.trunc(Number(v))) : '0';
    }
  }

  function designerDefault(type, raw) {
    const v = String(raw == null ? '' : raw).trim();
    if (type === 'color') {
      const hex = v.replace(/^&H|^#|^0x/i, '');
      if (/^[0-9a-f]{6}$/i.test(hex)) return '&HFF' + hex.toUpperCase();
      if (/^[0-9a-f]{8}$/i.test(hex)) return '&H' + hex.toUpperCase();
      return '&HFF000000';
    }
    if (type === 'boolean') return literalFor('boolean', v) === 'true' ? 'True' : 'False';
    if (type === 'String') return raw || '';
    return literalFor(type, v).replace(/[Lf]$/, '');
  }

  const EDITOR = {
    int: 'PROPERTY_TYPE_INTEGER', long: 'PROPERTY_TYPE_INTEGER', double: 'PROPERTY_TYPE_FLOAT',
    float: 'PROPERTY_TYPE_FLOAT', boolean: 'PROPERTY_TYPE_BOOLEAN', String: 'PROPERTY_TYPE_STRING',
    color: 'PROPERTY_TYPE_COLOR',
  };

  def('ext_property', {
    colour: C.members, member: true,
    lines: [
      [{ en: 'property %1 type %2 initial value %3', pt: 'propriedade %1 tipo %2 valor inicial %3', es: 'propiedad %1 tipo %2 valor inicial %3' },
        [tf('NAME', 'Value'), dd('TYPE', PROP_TYPES), tf('DEFAULT', '0')]],
      [{ en: 'description %1', pt: 'descrição %1', es: 'descripción %1' }, [tf('DESC', '')]],
      [{ en: 'show in designer %1 category %2 read-only %3', pt: 'mostrar no designer %1 categoria %2 só leitura %3', es: 'mostrar en el diseñador %1 categoría %2 solo lectura %3' },
        [cb('DESIGNER', true), dd('CATEGORY', CATEGORIES), cb('READONLY', false)]],
      [{ en: 'when it changes %1', pt: 'quando mudar %1', es: 'cuando cambie %1' }, [st('ONCHANGE')]],
    ],
    tooltip: {
      en: 'A property with a getter and a setter, kept in a field. Read it with "property value".',
      pt: 'Uma propriedade com leitura e escrita, guardada em um campo. Leia com "valor da propriedade".',
      es: 'Una propiedad con lectura y escritura, guardada en un campo. Léela con "valor de la propiedad".',
    },
  }, function (block) {
    java.addImport(A + 'SimpleProperty');
    java.addImport(A + 'PropertyCategory');
    const name = java.pascal(block.getFieldValue('NAME'), 'Value');
    const field = 'prop' + name;
    const kind = block.getFieldValue('TYPE');
    const type = kind === 'color' ? 'int' : kind;
    const raw = block.getFieldValue('DEFAULT');
    const readOnly = block.getFieldValue('READONLY') === 'TRUE';
    const designer = !readOnly && block.getFieldValue('DESIGNER') === 'TRUE';
    const category = block.getFieldValue('CATEGORY') || 'BEHAVIOR';
    let code = 'private ' + type + ' ' + field + ' = ' + literalFor(kind, raw) + ';\n\n';
    code += '@SimpleProperty(description = ' + java.quote(block.getFieldValue('DESC')) +
      ', category = PropertyCategory.' + category + ')\n';
    code += 'public ' + type + ' ' + name + '() {\n' + java.INDENT + 'return ' + field + ';\n}\n\n';
    if (!readOnly) {
      if (designer) {
        java.addImport(A + 'DesignerProperty');
        java.addImport('com.google.appinventor.components.common.PropertyTypeConstants');
        code += '@DesignerProperty(editorType = PropertyTypeConstants.' + EDITOR[kind] +
          ', defaultValue = ' + java.quote(designerDefault(kind, raw)) + ')\n';
      }
      code += '@SimpleProperty\npublic void ' + name + '(' + type + ' value) {\n' +
        java.INDENT + 'this.' + field + ' = value;\n' + java.statementToCode(block, 'ONCHANGE') + '}\n\n';
    }
    return code;
  });

  def('ext_property_get', {
    colour: C.members, output: null,
    lines: [[{ en: 'property value %1', pt: 'valor da propriedade %1', es: 'valor de la propiedad %1' }, [tf('NAME', 'Value')]]],
    tooltip: { en: 'Reads a property declared with the property block.', pt: 'Lê uma propriedade declarada com o bloco de propriedade.', es: 'Lee una propiedad declarada con el bloque de propiedad.' },
  }, function (block) {
    return ['prop' + java.pascal(block.getFieldValue('NAME'), 'Value'), O.ATOMIC];
  });

  def('ext_property_set', {
    colour: C.members, statement: true,
    lines: [[{ en: 'set property %1 to %2', pt: 'definir propriedade %1 para %2', es: 'definir propiedad %1 a %2' }, [tf('NAME', 'Value'), val('VALUE')]]],
    tooltip: {
      en: 'Changes a property through its setter, so "when it changes" runs.',
      pt: 'Muda uma propriedade pelo setter, então "quando mudar" roda.',
      es: 'Cambia una propiedad mediante su setter, así "cuando cambie" se ejecuta.',
    },
  }, function (block) {
    return java.pascal(block.getFieldValue('NAME'), 'Value') + '(' + java.valueOr(block, 'VALUE', O.NONE, '0') + ');\n';
  });

  def('ext_getter', {
    colour: C.members, member: true,
    lines: [
      [{ en: 'read-only property %1 type %2', pt: 'propriedade só leitura %1 tipo %2', es: 'propiedad solo lectura %1 tipo %2' },
        [tf('NAME', 'Info'), dd('TYPE', () => typeOptions(BLOCK_TYPES))]],
      [{ en: 'description %1', pt: 'descrição %1', es: 'descripción %1' }, [tf('DESC', '')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('BODY')]],
      [{ en: 'return %1', pt: 'retornar %1', es: 'devolver %1' }, [val('VALUE')]],
    ],
    tooltip: { en: 'A property computed each time it is read.', pt: 'Uma propriedade calculada a cada leitura.', es: 'Una propiedad calculada cada vez que se lee.' },
  }, function (block) {
    java.addImport(A + 'SimpleProperty');
    java.addImport(A + 'PropertyCategory');
    const name = java.pascal(block.getFieldValue('NAME'), 'Info');
    const type = java.useType(block.getFieldValue('TYPE'));
    const value = java.valueOr(block, 'VALUE', O.NONE, java.defaultValue(type));
    return '@SimpleProperty(description = ' + java.quote(block.getFieldValue('DESC')) +
      ', category = PropertyCategory.BEHAVIOR)\npublic ' + type + ' ' + name + '() {\n' +
      java.statementToCode(block, 'BODY') + java.INDENT + 'return ' + value + ';\n}\n\n';
  });

  def('ext_method', {
    colour: C.members, member: true,
    lines: [
      [{ en: '%1 method %2 returns %3', pt: 'método %1 %2 retorna %3', es: 'método %1 %2 devuelve %3' },
        [dd('VIS', () => [['private', 'private'], ['public', 'public'], ['private static', 'private static'], ['public static', 'public static']]),
          tf('NAME', 'helper'), dd('TYPE', () => [['void', 'void']].concat(typeOptions(JAVA_TYPES)))]],
      [{ en: 'parameters %1', pt: 'parâmetros %1', es: 'parámetros %1' }, [st('PARAMS', 'param')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('BODY')]],
    ],
    tooltip: {
      en: 'A plain Java method. It is not a block in App Inventor.',
      pt: 'Um método Java comum. Não vira bloco no App Inventor.',
      es: 'Un método Java común. No es un bloque en App Inventor.',
    },
  }, function (block) {
    const name = java.camel(block.getFieldValue('NAME'), 'helper');
    const type = java.useType(block.getFieldValue('TYPE'));
    const params = java.params(block, 'PARAMS').map((p) => p.type + ' ' + p.name).join(', ');
    return block.getFieldValue('VIS') + ' ' + type + ' ' + name + '(' + params + ') {\n' + methodBody(block, type) + '}\n\n';
  });

  const callArgs = argsMixin(ARG);
  def('java_call', {
    colour: C.members, statement: true,
    lines: [[{ en: 'call %1 with %2 arguments', pt: 'chamar %1 com %2 argumentos', es: 'llamar %1 con %2 argumentos' },
      [tf('NAME', 'helper'), num('N', 0, 0, 20)]]],
    tooltip: { en: 'Calls a method of this class.', pt: 'Chama um método desta classe.', es: 'Llama a un método de esta clase.' },
    extraInit: callArgs.extraInit, mixin: callArgs.mixin,
  }, function (block) {
    return java.ident(block.getFieldValue('NAME'), 'helper') + '(' + argsCode(block) + ');\n';
  });

  const callArgs2 = argsMixin(ARG);
  def('java_call_expr', {
    colour: C.members, output: null,
    lines: [[{ en: 'call %1 with %2 arguments', pt: 'chamar %1 com %2 argumentos', es: 'llamar %1 con %2 argumentos' },
      [tf('NAME', 'helper'), num('N', 0, 0, 20)]]],
    tooltip: { en: 'Calls a method of this class and uses its result.', pt: 'Chama um método desta classe e usa o resultado.', es: 'Llama a un método de esta clase y usa el resultado.' },
    extraInit: callArgs2.extraInit, mixin: callArgs2.mixin,
  }, function (block) {
    return [java.ident(block.getFieldValue('NAME'), 'helper') + '(' + argsCode(block) + ')', O.POSTFIX];
  });

  def('java_return', {
    colour: C.members, statement: true, terminal: true,
    lines: [[{ en: 'return %1', pt: 'retornar %1', es: 'devolver %1' }, [val('VALUE')]]],
    tooltip: { en: 'Ends the method, returning a value (or nothing).', pt: 'Termina o método, retornando um valor (ou nada).', es: 'Termina el método, devolviendo un valor (o nada).' },
  }, function (block) {
    const v = java.valueToCode(block, 'VALUE', O.NONE);
    return v ? 'return ' + v + ';\n' : 'return;\n';
  });

  def('ext_lifecycle', {
    colour: C.members, member: true,
    lines: [
      [{ en: 'when the screen %1', pt: 'quando a tela %1', es: 'cuando la pantalla %1' },
        [dd('EVENT', () => [
          [{ en: 'finishes initializing', pt: 'terminar de iniciar', es: 'termine de iniciar' }, 'Initialize'],
          [{ en: 'pauses', pt: 'pausar', es: 'se pause' }, 'Pause'],
          [{ en: 'resumes', pt: 'voltar', es: 'se reanude' }, 'Resume'],
          [{ en: 'stops', pt: 'parar', es: 'se detenga' }, 'Stop'],
          [{ en: 'is destroyed', pt: 'for destruída', es: 'se destruya' }, 'Destroy'],
        ])]],
      ['%1', [st('BODY')]],
    ],
    tooltip: {
      en: 'Runs when the screen changes state (lifecycle listener).',
      pt: 'Roda quando a tela muda de estado (ciclo de vida).',
      es: 'Se ejecuta cuando la pantalla cambia de estado.',
    },
  }, function (block) {
    const ev = block.getFieldValue('EVENT');
    const map = {
      Initialize: ['OnInitializeListener', 'util.OnInitializeListener', 'registerForOnInitialize', 'onInitialize'],
      Pause: ['OnPauseListener', 'OnPauseListener', 'registerForOnPause', 'onPause'],
      Resume: ['OnResumeListener', 'OnResumeListener', 'registerForOnResume', 'onResume'],
      Stop: ['OnStopListener', 'OnStopListener', 'registerForOnStop', 'onStop'],
      Destroy: ['OnDestroyListener', 'OnDestroyListener', 'registerForOnDestroy', 'onDestroy'],
    }[ev];
    java.addInterface(map[0], R + map[1]);
    java.addCtorLine(java.INDENT + 'form.' + map[2] + '(this);\n');
    return '@Override\npublic void ' + map[3] + '() {\n' + java.statementToCode(block, 'BODY') + '}\n\n';
  });

  def('ext_error', {
    colour: C.members, statement: true,
    lines: [[{ en: 'report error in %1 message %2', pt: 'reportar erro em %1 mensagem %2', es: 'reportar error en %1 mensaje %2' },
      [tf('FN', 'DoSomething'), val('MSG')]]],
    tooltip: {
      en: 'Fires Screen.ErrorOccurred, as App Inventor components do.',
      pt: 'Dispara Screen.ErrorOccurred, como os componentes do App Inventor.',
      es: 'Dispara Screen.ErrorOccurred, como los componentes de App Inventor.',
    },
  }, function (block) {
    java.addImport(R + 'util.ErrorMessages');
    const msg = java.valueOr(block, 'MSG', O.NONE, '""');
    return 'form.dispatchErrorOccurredEvent(' + java.ownerClass(block) + '.this, ' + java.quote(block.getFieldValue('FN')) +
      ', ErrorMessages.ERROR_EXTENSION_ERROR, 1, ' + java.quote(java.ownerClass(block)) + ', String.valueOf(' + msg + '));\n';
  });

  // =====================================================================
  // Variables and fields
  // =====================================================================
  def('java_field', {
    colour: C.vars, member: true,
    lines: [[{ en: 'field %1 %2 type %3 = %4', pt: 'campo %1 %2 tipo %3 = %4', es: 'campo %1 %2 tipo %3 = %4' },
      [dd('MOD', () => [['private', 'private'], ['private static', 'private static'], ['private final', 'private final'],
        ['public', 'public'], ['public static final', 'public static final']]),
      tf('NAME', 'counter'), dd('TYPE', () => typeOptions(JAVA_TYPES)), val('VALUE')]]],
    inline: true,
    tooltip: { en: 'A variable that belongs to the class and keeps its value.', pt: 'Uma variável da classe, que guarda o valor.', es: 'Una variable de la clase, que guarda su valor.' },
  }, function (block) {
    const type = java.useType(block.getFieldValue('TYPE'));
    const name = java.camel(block.getFieldValue('NAME'), 'field');
    const v = java.valueToCode(block, 'VALUE', O.ASSIGNMENT);
    return block.getFieldValue('MOD') + ' ' + type + ' ' + name + (v ? ' = ' + v : '') + ';\n\n';
  });

  def('java_var_declare', {
    colour: C.vars, statement: true, inline: true,
    lines: [[{ en: 'declare %1 type %2 = %3', pt: 'declarar %1 tipo %2 = %3', es: 'declarar %1 tipo %2 = %3' },
      [tf('NAME', 'x'), dd('TYPE', () => typeOptions(JAVA_TYPES)), val('VALUE')]]],
    tooltip: { en: 'Creates a local variable.', pt: 'Cria uma variável local.', es: 'Crea una variable local.' },
  }, function (block) {
    const type = java.useType(block.getFieldValue('TYPE'));
    const v = java.valueToCode(block, 'VALUE', O.ASSIGNMENT);
    return type + ' ' + java.camel(block.getFieldValue('NAME'), 'x') + ' = ' + (v || java.defaultValue(type)) + ';\n';
  });

  def('java_var_declare_custom', {
    colour: C.vars, statement: true, inline: true,
    lines: [[{ en: 'declare %1 of type %2 = %3', pt: 'declarar %1 do tipo %2 = %3', es: 'declarar %1 del tipo %2 = %3' },
      [tf('NAME', 'item'), tf('TYPE', 'Helper'), val('VALUE')]]],
    tooltip: { en: 'Creates a local variable of any type, such as a helper class.', pt: 'Cria uma variável local de qualquer tipo, como uma classe auxiliar.', es: 'Crea una variable local de cualquier tipo.' },
  }, function (block) {
    const type = (block.getFieldValue('TYPE') || 'Object').trim();
    java.useType(type);
    const v = java.valueToCode(block, 'VALUE', O.ASSIGNMENT);
    return type + ' ' + java.camel(block.getFieldValue('NAME'), 'item') + ' = ' + (v || java.defaultValue(type)) + ';\n';
  });

  def('java_var_set', {
    colour: C.vars, statement: true, inline: true,
    lines: [[{ en: 'set %1 to %2', pt: 'definir %1 para %2', es: 'definir %1 a %2' }, [tf('NAME', 'x'), val('VALUE')]]],
    tooltip: { en: 'Changes a variable or field.', pt: 'Muda uma variável ou campo.', es: 'Cambia una variable o campo.' },
  }, function (block) {
    return block.getFieldValue('NAME').trim() + ' = ' + java.valueOr(block, 'VALUE', O.ASSIGNMENT, 'null') + ';\n';
  });

  def('java_var_get', {
    colour: C.vars, output: null,
    lines: [['%1', [tf('NAME', 'x')]]],
    tooltip: { en: 'Reads a variable, field or parameter.', pt: 'Lê uma variável, campo ou parâmetro.', es: 'Lee una variable, campo o parámetro.' },
  }, function (block) {
    return [block.getFieldValue('NAME').trim() || 'x', O.ATOMIC];
  });

  def('java_var_change', {
    colour: C.vars, statement: true, inline: true,
    lines: [[{ en: '%1 %2 %3', pt: '%1 %2 %3', es: '%1 %2 %3' },
      [tf('NAME', 'x'), dd('OP', () => [['+=', '+='], ['-=', '-='], ['*=', '*='], ['/=', '/='], ['%=', '%='], ['++', '++'], ['--', '--']]), val('VALUE')]]],
    tooltip: { en: 'Changes a number variable (x += 1, x++ ...).', pt: 'Muda uma variável numérica (x += 1, x++ ...).', es: 'Cambia una variable numérica.' },
  }, function (block) {
    const name = block.getFieldValue('NAME').trim();
    const op = block.getFieldValue('OP');
    if (op === '++' || op === '--') return name + op + ';\n';
    return name + ' ' + op + ' ' + java.valueOr(block, 'VALUE', O.ASSIGNMENT, '1') + ';\n';
  });

  // =====================================================================
  // Control
  // =====================================================================
  java.forBlock.controls_if = function (block) {
    let n = 0;
    let code = '';
    do {
      const cond = java.valueOr(block, 'IF' + n, O.NONE, 'false');
      code += (n > 0 ? ' else ' : '') + 'if (' + cond + ') {\n' + java.statementToCode(block, 'DO' + n) + '}';
      n++;
    } while (block.getInput('IF' + n));
    if (block.getInput('ELSE')) code += ' else {\n' + java.statementToCode(block, 'ELSE') + '}';
    return code + '\n';
  };
  java.forBlock.controls_ifelse = java.forBlock.controls_if;

  java.forBlock.controls_repeat_ext = function (block) {
    const times = java.valueOr(block, 'TIMES', O.NONE, '0');
    const v = 'i' + (block.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 4) || 'r');
    return 'for (int ' + v + ' = 0; ' + v + ' < ' + times + '; ' + v + '++) {\n' + java.statementToCode(block, 'DO') + '}\n';
  };

  java.forBlock.controls_whileUntil = function (block) {
    let cond = java.valueOr(block, 'BOOL', O.NONE, 'false');
    if (block.getFieldValue('MODE') === 'UNTIL') cond = '!(' + cond + ')';
    return 'while (' + cond + ') {\n' + java.statementToCode(block, 'DO') + '}\n';
  };

  java.forBlock.controls_flow_statements = function (block) {
    return block.getFieldValue('FLOW') === 'BREAK' ? 'break;\n' : 'continue;\n';
  };

  def('java_for', {
    colour: C.control, statement: true, inline: true,
    lines: [
      [{ en: 'count with %1 from %2 to %3 step %4', pt: 'contar com %1 de %2 até %3 passo %4', es: 'contar con %1 desde %2 hasta %3 paso %4' },
        [tf('VAR', 'i'), val('FROM'), val('TO'), val('STEP')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('DO')]],
    ],
    tooltip: { en: 'Repeats with an int counter, including the last value.', pt: 'Repete com um contador int, incluindo o último valor.', es: 'Repite con un contador int, incluyendo el último valor.' },
  }, function (block) {
    const v = java.camel(block.getFieldValue('VAR'), 'i');
    const from = java.valueOr(block, 'FROM', O.ASSIGNMENT, '0');
    const to = java.valueOr(block, 'TO', O.RELATIONAL, '10');
    const step = java.valueOr(block, 'STEP', O.ASSIGNMENT, '1');
    const neg = /^-/.test(step.trim());
    return 'for (int ' + v + ' = ' + from + '; ' + v + (neg ? ' >= ' : ' <= ') + to + '; ' + v + ' += ' + step + ') {\n' +
      java.statementToCode(block, 'DO') + '}\n';
  });

  def('java_foreach', {
    colour: C.control, statement: true, inline: true,
    lines: [
      [{ en: 'for each %1 as %2 in %3 %4', pt: 'para cada %1 como %2 em %3 %4', es: 'para cada %1 como %2 en %3 %4' },
        [tf('VAR', 'item'), dd('TYPE', () => [['Object', 'Object'], ['String', 'String'], ['double', 'double']]),
          dd('KIND', () => [[{ en: 'list', pt: 'lista', es: 'lista' }, 'list'], ['YailList', 'yail'],
            [{ en: 'text (each letter)', pt: 'texto (cada letra)', es: 'texto (cada letra)' }, 'text']]), val('LIST')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('DO')]],
    ],
    tooltip: {
      en: 'Goes through a Java list, a YailList that came from App Inventor, or each letter of a text.',
      pt: 'Percorre uma lista Java, uma YailList vinda do App Inventor ou cada letra de um texto.',
      es: 'Recorre una lista Java, una YailList de App Inventor o cada letra de un texto.',
    },
  }, function (block) {
    const type = block.getFieldValue('TYPE');
    const kind = block.getFieldValue('KIND');
    const v = java.camel(block.getFieldValue('VAR'), 'item');
    const body = java.statementToCode(block, 'DO');
    if (kind === 'text') {
      return 'for (char ' + v + 'Char : String.valueOf(' + java.valueOr(block, 'LIST', O.NONE, '""') + ').toCharArray()) {\n' +
        java.INDENT + 'String ' + v + ' = String.valueOf(' + v + 'Char);\n' + body + '}\n';
    }
    let iter = java.valueOr(block, 'LIST', O.MEMBER, 'new java.util.ArrayList<Object>()');
    if (kind === 'yail') iter += '.toArray()';
    if (type === 'Object') return 'for (Object ' + v + ' : ' + iter + ') {\n' + body + '}\n';
    let conv;
    if (type === 'String') conv = 'String.valueOf(' + v + 'Obj)';
    else conv = java.toNumberCall(v + 'Obj');
    return 'for (Object ' + v + 'Obj : ' + iter + ') {\n' + java.INDENT + type + ' ' + v + ' = ' + conv + ';\n' + body + '}\n';
  });

  def('java_try', {
    colour: C.control, statement: true,
    lines: [
      [{ en: 'try %1', pt: 'tentar %1', es: 'intentar %1' }, [st('TRY')]],
      [{ en: 'if it fails with %1 named %2 %3', pt: 'se falhar com %1 chamado %2 %3', es: 'si falla con %1 llamado %2 %3' },
        [dd('TYPE', () => typeOptions(['Exception', 'IOException', 'NumberFormatException', 'JSONException', 'RuntimeException', 'Throwable'])), tf('VAR', 'e'), st('CATCH')]],
      [{ en: 'finally %1', pt: 'por fim %1', es: 'finalmente %1' }, [st('FINALLY')]],
    ],
    tooltip: { en: 'Catches errors so the app does not crash.', pt: 'Captura erros para o app não fechar.', es: 'Captura errores para que la app no se cierre.' },
  }, function (block) {
    const type = block.getFieldValue('TYPE');
    if (type === 'IOException') java.addImport('java.io.IOException');
    if (type === 'JSONException') java.addImport('org.json.JSONException');
    const fin = java.statementToCode(block, 'FINALLY');
    return 'try {\n' + java.statementToCode(block, 'TRY') + '} catch (' + type + ' ' + java.camel(block.getFieldValue('VAR'), 'e') +
      ') {\n' + java.statementToCode(block, 'CATCH') + '}' + (fin ? ' finally {\n' + fin + '}' : '') + '\n';
  });

  def('java_throw', {
    colour: C.control, statement: true, terminal: true,
    lines: [[{ en: 'throw error %1', pt: 'lançar erro %1', es: 'lanzar error %1' }, [val('MSG')]]],
    tooltip: { en: 'Stops with a YailRuntimeError, shown by App Inventor.', pt: 'Para com um YailRuntimeError, mostrado pelo App Inventor.', es: 'Detiene con un YailRuntimeError.' },
  }, function (block) {
    java.addImport(R + 'errors.YailRuntimeError');
    return 'throw new YailRuntimeError(String.valueOf(' + java.valueOr(block, 'MSG', O.NONE, '""') + '), ' + java.quote(java.ownerClass(block)) + ');\n';
  });

  def('java_switch', {
    colour: C.control, statement: true,
    lines: [
      [{ en: 'switch %1', pt: 'escolher %1', es: 'elegir %1' }, [val('VALUE')]],
      ['%1', [st('CASES', 'case')]],
    ],
    tooltip: { en: 'Picks a case by value (int or String).', pt: 'Escolhe um caso pelo valor (int ou String).', es: 'Elige un caso por valor (int o String).' },
  }, function (block) {
    return 'switch (' + java.valueOr(block, 'VALUE', O.NONE, '0') + ') {\n' + java.statementToCode(block, 'CASES') + '}\n';
  });

  def('java_case', {
    colour: C.control, statement: 'case',
    lines: [
      [{ en: 'case %1', pt: 'caso %1', es: 'caso %1' }, [tf('VALUE', '1')]],
      ['%1', [st('DO')]],
    ],
    tooltip: { en: 'A case. Write "default" for the other values. Use quotes for text.', pt: 'Um caso. Escreva "default" para os outros valores. Use aspas para texto.', es: 'Un caso. Escribe "default" para los demás valores.' },
  }, function (block) {
    const v = (block.getFieldValue('VALUE') || '').trim();
    const head = /^default$/i.test(v) ? 'default:' : 'case ' + v + ':';
    const done = endsWithReturn(block.getInputTargetBlock('DO'));
    return head + ' {\n' + java.statementToCode(block, 'DO') + (done ? '' : java.INDENT + 'break;\n') + '}\n';
  });

  def('java_run_ui', {
    colour: C.control, statement: true,
    lines: [[{ en: 'run on the screen thread %1', pt: 'executar na thread da tela %1', es: 'ejecutar en el hilo de la pantalla %1' }, [st('DO')]]],
    tooltip: { en: 'Use it to fire events or touch views from background work.', pt: 'Use para disparar eventos ou mexer em views a partir de trabalho em segundo plano.', es: 'Úsalo para disparar eventos o tocar vistas desde un trabajo en segundo plano.' },
  }, function (block) {
    return 'form.runOnUiThread(new Runnable() {\n' + java.INDENT + '@Override\n' + java.INDENT + 'public void run() {\n' +
      java.indentBlock(java.statementToCode(block, 'DO'), java.INDENT) + java.INDENT + '}\n});\n';
  });

  def('java_run_async', {
    colour: C.control, statement: true,
    lines: [[{ en: 'run in the background %1', pt: 'executar em segundo plano %1', es: 'ejecutar en segundo plano %1' }, [st('DO')]]],
    tooltip: { en: 'Slow work (network, files) without freezing the app.', pt: 'Trabalho lento (rede, arquivos) sem travar o app.', es: 'Trabajo lento (red, archivos) sin congelar la app.' },
  }, function (block) {
    java.addImport(R + 'util.AsynchUtil');
    return 'AsynchUtil.runAsynchronously(new Runnable() {\n' + java.INDENT + '@Override\n' + java.INDENT + 'public void run() {\n' +
      java.indentBlock(java.statementToCode(block, 'DO'), java.INDENT) + java.INDENT + '}\n});\n';
  });

  def('java_delay', {
    colour: C.control, statement: true,
    lines: [
      [{ en: 'after %1 milliseconds', pt: 'depois de %1 milissegundos', es: 'después de %1 milisegundos' }, [val('MS')]],
      [{ en: 'do %1', pt: 'faça %1', es: 'hacer %1' }, [st('DO')]],
    ],
    tooltip: { en: 'Runs the blocks later, on the screen thread.', pt: 'Roda os blocos mais tarde, na thread da tela.', es: 'Ejecuta los bloques más tarde, en el hilo de la pantalla.' },
  }, function (block) {
    java.addImport('android.os.Handler');
    java.addImport('android.os.Looper');
    return 'new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {\n' + java.INDENT + '@Override\n' +
      java.INDENT + 'public void run() {\n' + java.indentBlock(java.statementToCode(block, 'DO'), java.INDENT) + java.INDENT +
      '}\n}, (long) (' + java.valueOr(block, 'MS', O.NONE, '1000') + '));\n';
  });

  // =====================================================================
  // Logic
  // =====================================================================
  java.forBlock.logic_boolean = (b) => [b.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', O.ATOMIC];
  java.forBlock.logic_null = () => ['null', O.ATOMIC];
  java.forBlock.logic_compare = function (block) {
    const ops = { EQ: '==', NEQ: '!=', LT: '<', LTE: '<=', GT: '>', GTE: '>=' };
    const op = ops[block.getFieldValue('OP')];
    const order = op === '==' || op === '!=' ? O.EQUALITY : O.RELATIONAL;
    return [java.valueOr(block, 'A', order, '0') + ' ' + op + ' ' + java.valueOr(block, 'B', order, '0'), order];
  };
  java.forBlock.logic_operation = function (block) {
    const and = block.getFieldValue('OP') === 'AND';
    const order = and ? O.LOGICAL_AND : O.LOGICAL_OR;
    return [java.valueOr(block, 'A', order, 'false') + (and ? ' && ' : ' || ') + java.valueOr(block, 'B', order, 'false'), order];
  };
  java.forBlock.logic_negate = (b) => ['!' + java.valueOr(b, 'BOOL', O.UNARY, 'false'), O.UNARY];
  java.forBlock.logic_ternary = function (block) {
    return [java.valueOr(block, 'IF', O.CONDITIONAL, 'false') + ' ? ' + java.valueOr(block, 'THEN', O.CONDITIONAL, 'null') +
      ' : ' + java.valueOr(block, 'ELSE', O.CONDITIONAL, 'null'), O.CONDITIONAL];
  };

  def('java_equals', {
    colour: C.logic, output: 'Boolean', inline: true,
    lines: [[{ en: '%1 equals %2', pt: '%1 é igual a %2', es: '%1 es igual a %2' }, [val('A'), val('B')]]],
    tooltip: { en: 'Compares texts and objects by content (Objects.equals).', pt: 'Compara textos e objetos pelo conteúdo (Objects.equals).', es: 'Compara textos y objetos por contenido (Objects.equals).' },
  }, function (block) {
    java.addHelper('safeEquals', 'private static boolean safeEquals(Object a, Object b) {\n' +
      java.INDENT + 'return a == null ? b == null : a.equals(b);\n}');
    return ['safeEquals(' + java.valueOr(block, 'A', O.NONE, 'null') + ', ' + java.valueOr(block, 'B', O.NONE, 'null') + ')', O.POSTFIX];
  });

  // =====================================================================
  // Math
  // =====================================================================
  java.forBlock.math_number = function (block) {
    const n = Number(block.getFieldValue('NUM'));
    if (n === Infinity) return ['Double.POSITIVE_INFINITY', O.MEMBER];
    if (n === -Infinity) return ['Double.NEGATIVE_INFINITY', O.UNARY];
    let s = String(n);
    if (Number.isInteger(n) && Math.abs(n) > 2147483647) s += 'L';
    return [s, n < 0 ? O.UNARY : O.ATOMIC];
  };
  java.forBlock.math_arithmetic = function (block) {
    const op = block.getFieldValue('OP');
    if (op === 'POWER') {
      return ['Math.pow(' + java.valueOr(block, 'A', O.NONE, '0') + ', ' + java.valueOr(block, 'B', O.NONE, '0') + ')', O.POSTFIX];
    }
    const map = { ADD: ['+', O.ADDITIVE], MINUS: ['-', O.ADDITIVE], MULTIPLY: ['*', O.MULTIPLICATIVE], DIVIDE: ['/', O.MULTIPLICATIVE] };
    const [sym, order] = map[op];
    const inner = op === 'MINUS' || op === 'DIVIDE' ? order - 0.1 : order;
    return [java.valueOr(block, 'A', order, '0') + ' ' + sym + ' ' + java.valueOr(block, 'B', inner, '0'), order];
  };
  java.forBlock.math_single = function (block) {
    const op = block.getFieldValue('OP');
    const x = java.valueOr(block, 'NUM', O.NONE, '0');
    const map = {
      ROOT: 'Math.sqrt(' + x + ')', ABS: 'Math.abs(' + x + ')', LN: 'Math.log(' + x + ')',
      LOG10: 'Math.log10(' + x + ')', EXP: 'Math.exp(' + x + ')', POW10: 'Math.pow(10, ' + x + ')',
    };
    if (op === 'NEG') return ['-' + java.valueOr(block, 'NUM', O.UNARY, '0'), O.UNARY];
    return [map[op], O.POSTFIX];
  };
  java.forBlock.math_trig = function (block) {
    const op = block.getFieldValue('OP');
    const x = java.valueOr(block, 'NUM', O.NONE, '0');
    if (['SIN', 'COS', 'TAN'].includes(op)) return ['Math.' + op.toLowerCase() + '(Math.toRadians(' + x + '))', O.POSTFIX];
    return ['Math.toDegrees(Math.' + op.toLowerCase() + '(' + x + '))', O.POSTFIX];
  };
  java.forBlock.math_constant = function (block) {
    const map = {
      PI: 'Math.PI', E: 'Math.E', GOLDEN_RATIO: '((1 + Math.sqrt(5)) / 2)', SQRT2: 'Math.sqrt(2)',
      SQRT1_2: 'Math.sqrt(0.5)', INFINITY: 'Double.POSITIVE_INFINITY',
    };
    return [map[block.getFieldValue('CONSTANT')], O.MEMBER];
  };
  java.forBlock.math_number_property = function (block) {
    const prop = block.getFieldValue('PROPERTY');
    const x = java.valueOr(block, 'NUMBER_TO_CHECK', O.MULTIPLICATIVE, '0');
    switch (prop) {
      case 'EVEN': return [x + ' % 2 == 0', O.EQUALITY];
      case 'ODD': return [x + ' % 2 != 0', O.EQUALITY];
      case 'WHOLE': return [x + ' % 1 == 0', O.EQUALITY];
      case 'POSITIVE': return [x + ' > 0', O.RELATIONAL];
      case 'NEGATIVE': return [x + ' < 0', O.RELATIONAL];
      case 'DIVISIBLE_BY': return [x + ' % ' + java.valueOr(block, 'DIVISOR', O.MULTIPLICATIVE, '1') + ' == 0', O.EQUALITY];
      case 'PRIME':
        java.addHelper('isPrime', 'private static boolean isPrime(double value) {\n' +
          '    if (value < 2 || value % 1 != 0) return false;\n' +
          '    long n = (long) value;\n' +
          '    for (long d = 2; d * d <= n; d++) {\n' +
          '        if (n % d == 0) return false;\n' +
          '    }\n    return true;\n}');
        return ['isPrime(' + java.valueOr(block, 'NUMBER_TO_CHECK', O.NONE, '0') + ')', O.POSTFIX];
      default: return ['false', O.ATOMIC];
    }
  };
  java.forBlock.math_round = function (block) {
    const op = block.getFieldValue('OP');
    const x = java.valueOr(block, 'NUM', O.NONE, '0');
    const fn = { ROUND: 'Math.round', ROUNDUP: 'Math.ceil', ROUNDDOWN: 'Math.floor' }[op];
    return ['(double) ' + fn + '(' + x + ')', O.CAST];
  };
  java.forBlock.math_modulo = (b) => [java.valueOr(b, 'DIVIDEND', O.MULTIPLICATIVE, '0') + ' % ' + java.valueOr(b, 'DIVISOR', O.MULTIPLICATIVE - 0.1, '1'), O.MULTIPLICATIVE];
  java.forBlock.math_constrain = (b) => ['Math.min(Math.max(' + java.valueOr(b, 'VALUE', O.NONE, '0') + ', ' +
    java.valueOr(b, 'LOW', O.NONE, '0') + '), ' + java.valueOr(b, 'HIGH', O.NONE, '0') + ')', O.POSTFIX];
  java.forBlock.math_random_int = function (block) {
    java.addHelper('randomInt', 'private static int randomInt(double from, double to) {\n' +
      '    int a = (int) Math.ceil(Math.min(from, to));\n' +
      '    int b = (int) Math.floor(Math.max(from, to));\n' +
      '    return a + (int) Math.floor(Math.random() * (b - a + 1));\n}');
    return ['randomInt(' + java.valueOr(block, 'FROM', O.NONE, '0') + ', ' + java.valueOr(block, 'TO', O.NONE, '100') + ')', O.POSTFIX];
  };
  java.forBlock.math_random_float = () => ['Math.random()', O.POSTFIX];
  java.forBlock.math_atan2 = (b) => ['Math.toDegrees(Math.atan2(' + java.valueOr(b, 'Y', O.NONE, '0') + ', ' + java.valueOr(b, 'X', O.NONE, '0') + '))', O.POSTFIX];

  def('java_cast', {
    colour: C.math, output: null, inline: true,
    lines: [[{ en: 'convert %1 to %2', pt: 'converter %1 para %2', es: 'convertir %1 a %2' },
      [val('VALUE'), dd('TYPE', () => [['int', 'int'], ['long', 'long'], ['double', 'double'], ['float', 'float'],
        ['String', 'String'], [{ en: 'int (from text)', pt: 'int (de texto)', es: 'int (de texto)' }, 'parseInt'],
        [{ en: 'double (from text)', pt: 'double (de texto)', es: 'double (de texto)' }, 'parseDouble'],
        [{ en: 'boolean (from text)', pt: 'boolean (de texto)', es: 'boolean (de texto)' }, 'parseBoolean']])]]],
    tooltip: { en: 'Converts between number types and text.', pt: 'Converte entre tipos de número e texto.', es: 'Convierte entre tipos de número y texto.' },
  }, function (block) {
    const t = block.getFieldValue('TYPE');
    const x = java.valueOr(block, 'VALUE', O.NONE, '0');
    switch (t) {
      case 'String': return ['String.valueOf(' + x + ')', O.POSTFIX];
      case 'parseInt': return ['Integer.parseInt(String.valueOf(' + x + ').trim())', O.POSTFIX];
      case 'parseDouble': return ['Double.parseDouble(String.valueOf(' + x + ').trim())', O.POSTFIX];
      case 'parseBoolean': return ['Boolean.parseBoolean(String.valueOf(' + x + ').trim())', O.POSTFIX];
      default: {
        const src = block.getInputTargetBlock('VALUE');
        if (isNumeric(src)) return ['(' + t + ') (' + x + ')', O.CAST];
        return ['(' + t + ') ' + java.toNumberCall(x), O.CAST];
      }
    }
  });

  def('java_number_obj', {
    colour: C.math, output: null, inline: true,
    lines: [[{ en: 'number from %1', pt: 'número de %1', es: 'número de %1' }, [val('VALUE')]]],
    tooltip: {
      en: 'Reads a number from any value (Object, text or number) as double.',
      pt: 'Lê um número de qualquer valor (Object, texto ou número) como double.',
      es: 'Lee un número de cualquier valor (Object, texto o número) como double.',
    },
  }, function (block) {
    return [java.toNumberCall(java.valueOr(block, 'VALUE', O.NONE, '0')), O.POSTFIX];
  });

  def('java_math_minmax', {
    colour: C.math, output: 'Number', inline: true,
    lines: [[{ en: '%1 of %2 and %3', pt: '%1 de %2 e %3', es: '%1 de %2 y %3' },
      [dd('OP', () => [[{ en: 'max', pt: 'máximo', es: 'máximo' }, 'max'], [{ en: 'min', pt: 'mínimo', es: 'mínimo' }, 'min']]), val('A'), val('B')]]],
    tooltip: { en: 'The larger or smaller of two numbers.', pt: 'O maior ou o menor de dois números.', es: 'El mayor o el menor de dos números.' },
  }, (b) => ['Math.' + b.getFieldValue('OP') + '(' + java.valueOr(b, 'A', O.NONE, '0') + ', ' + java.valueOr(b, 'B', O.NONE, '0') + ')', O.POSTFIX]);

  def('java_format_number', {
    colour: C.math, output: 'String', inline: true,
    lines: [[{ en: 'format %1 with %2 decimals', pt: 'formatar %1 com %2 casas decimais', es: 'formatear %1 con %2 decimales' }, [val('NUM'), num('PLACES', 2, 0, 10)]]],
    tooltip: { en: 'Turns a number into text with fixed decimals.', pt: 'Transforma um número em texto com casas decimais fixas.', es: 'Convierte un número en texto con decimales fijos.' },
  }, function (block) {
    java.addImport('java.util.Locale');
    return ['String.format(Locale.US, "%.' + block.getFieldValue('PLACES') + 'f", (double) (' + java.valueOr(block, 'NUM', O.NONE, '0') + '))', O.POSTFIX];
  });

  // =====================================================================
  // Text
  // =====================================================================
  java.forBlock.text = (b) => [java.quote(b.getFieldValue('TEXT')), O.ATOMIC];
  java.forBlock.text_join = function (block) {
    const parts = [];
    for (let i = 0; i < block.itemCount_; i++) {
      const v = java.valueToCode(block, 'ADD' + i, O.NONE);
      if (v) parts.push(v);
    }
    if (!parts.length) return ['""', O.ATOMIC];
    const isLit = (p) => /^"(?:[^"\\]|\\.)*"$/.test(p);
    const simple = (p) => isLit(p) || /^[\w.]+(\(\))?$/.test(p);
    const code = parts.map((p) => (simple(p) ? p : '(' + p + ')'));
    if (!isLit(parts[0]) && !(parts[1] && isLit(parts[1]))) code.unshift('""');
    if (code.length === 1) return ['String.valueOf(' + parts[0] + ')', O.POSTFIX];
    return [code.join(' + '), O.ADDITIVE];
  };

  def('java_text_length', {
    colour: C.text, output: 'Number', inline: true,
    lines: [[{ en: 'length of %1', pt: 'tamanho de %1', es: 'longitud de %1' }, [val('TEXT')]]],
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').length()', O.POSTFIX]);

  def('java_text_transform', {
    colour: C.text, output: 'String', inline: true,
    lines: [[{ en: '%1 %2', pt: '%1 %2', es: '%1 %2' }, [dd('OP', () => [
      [{ en: 'UPPERCASE', pt: 'MAIÚSCULAS', es: 'MAYÚSCULAS' }, 'upper'],
      [{ en: 'lowercase', pt: 'minúsculas', es: 'minúsculas' }, 'lower'],
      [{ en: 'Capitalize Words', pt: 'Primeira Letra Maiúscula', es: 'Capitalizar Palabras' }, 'title'],
      [{ en: 'trim spaces', pt: 'tirar espaços das pontas', es: 'quitar espacios de los extremos' }, 'trim'],
      [{ en: 'reverse', pt: 'inverter', es: 'invertir' }, 'reverse'],
    ]), val('TEXT')]]],
  }, function (block) {
    const s = 'String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + ')';
    switch (block.getFieldValue('OP')) {
      case 'upper': return [s + '.toUpperCase()', O.POSTFIX];
      case 'lower': return [s + '.toLowerCase()', O.POSTFIX];
      case 'trim': return [s + '.trim()', O.POSTFIX];
      case 'reverse': return ['new StringBuilder(' + s + ').reverse().toString()', O.POSTFIX];
      default:
        java.addHelper('titleCase', 'private static String titleCase(String text) {\n' +
          '    StringBuilder out = new StringBuilder();\n' +
          '    boolean start = true;\n' +
          '    for (char c : text.toCharArray()) {\n' +
          '        out.append(start ? Character.toUpperCase(c) : Character.toLowerCase(c));\n' +
          '        start = Character.isWhitespace(c);\n' +
          '    }\n    return out.toString();\n}');
        return ['titleCase(' + s + ')', O.POSTFIX];
    }
  });

  def('java_text_check', {
    colour: C.text, output: 'Boolean', inline: true,
    lines: [[{ en: 'text %1 %2 %3', pt: 'texto %1 %2 %3', es: 'texto %1 %2 %3' }, [val('A'), dd('OP', () => [
      [{ en: 'contains', pt: 'contém', es: 'contiene' }, 'contains'],
      [{ en: 'starts with', pt: 'começa com', es: 'empieza con' }, 'startsWith'],
      [{ en: 'ends with', pt: 'termina com', es: 'termina con' }, 'endsWith'],
      [{ en: 'equals', pt: 'é igual a', es: 'es igual a' }, 'equals'],
      [{ en: 'equals ignoring case', pt: 'é igual (sem maiúsculas) a', es: 'es igual (sin mayúsculas) a' }, 'equalsIgnoreCase'],
      [{ en: 'matches regex', pt: 'combina com a regex', es: 'coincide con la regex' }, 'matches'],
    ]), val('B')]]],
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'A', O.NONE, '""') + ').' + b.getFieldValue('OP') +
    '(String.valueOf(' + java.valueOr(b, 'B', O.NONE, '""') + '))', O.POSTFIX]);

  def('java_text_is_empty', {
    colour: C.text, output: 'Boolean', inline: true,
    lines: [[{ en: '%1 is empty', pt: '%1 está vazio', es: '%1 está vacío' }, [val('TEXT')]]],
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').trim().isEmpty()', O.POSTFIX]);

  def('java_text_index', {
    colour: C.text, output: 'Number', inline: true,
    lines: [[{ en: 'position of %1 in %2 %3', pt: 'posição de %1 em %2 %3', es: 'posición de %1 en %2 %3' }, [val('FIND'), val('TEXT'),
      dd('OP', () => [[{ en: 'first', pt: 'primeira', es: 'primera' }, 'indexOf'], [{ en: 'last', pt: 'última', es: 'última' }, 'lastIndexOf']])]]],
    tooltip: { en: 'Java index: 0 is the first character, -1 means not found.', pt: 'Índice Java: 0 é o primeiro caractere, -1 é não encontrado.', es: 'Índice Java: 0 es el primer carácter, -1 es no encontrado.' },
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').' + b.getFieldValue('OP') +
    '(String.valueOf(' + java.valueOr(b, 'FIND', O.NONE, '""') + '))', O.POSTFIX]);

  def('java_text_substring', {
    colour: C.text, output: 'String', inline: true,
    lines: [[{ en: 'part of %1 from %2 to %3', pt: 'trecho de %1 do índice %2 até %3', es: 'parte de %1 desde %2 hasta %3' }, [val('TEXT'), val('FROM'), val('TO')]]],
    tooltip: { en: 'substring(from, to): from is included, to is not. Index starts at 0.', pt: 'substring(de, até): "de" entra, "até" não. O índice começa em 0.', es: 'substring(desde, hasta): desde se incluye, hasta no.' },
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').substring((int) (' + java.valueOr(b, 'FROM', O.NONE, '0') +
    '), (int) (' + java.valueOr(b, 'TO', O.NONE, '0') + '))', O.POSTFIX]);

  def('java_text_char_at', {
    colour: C.text, output: 'String', inline: true,
    lines: [[{ en: 'character %2 of %1', pt: 'caractere %2 de %1', es: 'carácter %2 de %1' }, [val('TEXT'), val('INDEX')]]],
  }, (b) => ['String.valueOf(String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').charAt((int) (' +
    java.valueOr(b, 'INDEX', O.NONE, '0') + ')))', O.POSTFIX]);

  def('java_text_replace', {
    colour: C.text, output: 'String', inline: true,
    lines: [[{ en: 'in %1 replace %2 with %3', pt: 'em %1 trocar %2 por %3', es: 'en %1 reemplazar %2 por %3' }, [val('TEXT'), val('FROM'), val('TO')]]],
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'TEXT', O.NONE, '""') + ').replace(String.valueOf(' + java.valueOr(b, 'FROM', O.NONE, '""') +
    '), String.valueOf(' + java.valueOr(b, 'TO', O.NONE, '""') + '))', O.POSTFIX]);

  def('java_text_split', {
    colour: C.text, output: null, inline: true,
    lines: [[{ en: 'split %1 at %2', pt: 'dividir %1 em %2', es: 'dividir %1 en %2' }, [val('TEXT'), val('SEP')]]],
    tooltip: { en: 'Returns a List<Object> with the pieces.', pt: 'Retorna uma List<Object> com os pedaços.', es: 'Devuelve una List<Object> con los trozos.' },
  }, function (block) {
    java.addImport('java.util.ArrayList');
    java.addImport('java.util.Arrays');
    java.addImport('java.util.List');
    java.addImport('java.util.regex.Pattern');
    return ['new ArrayList<Object>(Arrays.asList(String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + ').split(Pattern.quote(String.valueOf(' +
      java.valueOr(block, 'SEP', O.NONE, '","') + ')))))', O.POSTFIX];
  });

  def('java_to_text', {
    colour: C.text, output: 'String', inline: true,
    lines: [[{ en: 'as text %1', pt: 'como texto %1', es: 'como texto %1' }, [val('VALUE')]]],
  }, (b) => ['String.valueOf(' + java.valueOr(b, 'VALUE', O.NONE, '""') + ')', O.POSTFIX]);

  def('java_text_count', {
    colour: C.text, output: 'Number', inline: true,
    lines: [[{ en: 'count %1 in %2', pt: 'contar %1 em %2', es: 'contar %1 en %2' }, [val('FIND'), val('TEXT')]]],
  }, function (block) {
    java.addHelper('countOccurrences', 'private static int countOccurrences(String text, String find) {\n' +
      '    if (find.isEmpty()) return 0;\n    int count = 0;\n    int index = text.indexOf(find);\n' +
      '    while (index >= 0) {\n        count++;\n        index = text.indexOf(find, index + find.length());\n    }\n' +
      '    return count;\n}');
    return ['countOccurrences(String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + '), String.valueOf(' +
      java.valueOr(block, 'FIND', O.NONE, '""') + '))', O.POSTFIX];
  });

  // =====================================================================
  // Lists (java.util.List<Object>)
  // =====================================================================
  java.forBlock.lists_create_with = function (block) {
    java.addImport('java.util.ArrayList');
    java.addImport('java.util.List');
    const items = [];
    for (let i = 0; i < block.itemCount_; i++) items.push(java.valueOr(block, 'ADD' + i, O.NONE, 'null'));
    if (!items.length) return ['new ArrayList<Object>()', O.POSTFIX];
    java.addImport('java.util.Arrays');
    return ['new ArrayList<Object>(Arrays.asList(' + items.map((i) => '(Object) ' + i).join(', ') + '))', O.POSTFIX];
  };

  def('java_list_new', {
    colour: C.lists, output: null,
    lines: [[{ en: 'new empty list', pt: 'nova lista vazia', es: 'nueva lista vacía' }, []]],
  }, function () {
    java.addImport('java.util.ArrayList');
    java.addImport('java.util.List');
    return ['new ArrayList<Object>()', O.POSTFIX];
  });

  const L_LIST = { en: 'list', pt: 'lista', es: 'lista' };
  def('java_list_add', {
    colour: C.lists, statement: true, inline: true,
    lines: [[{ en: 'in list %1 add %2', pt: 'na lista %1 adicionar %2', es: 'en la lista %1 agregar %2' }, [val('LIST'), val('ITEM')]]],
  }, (b) => java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.add(' + java.valueOr(b, 'ITEM', O.NONE, 'null') + ');\n');

  def('java_list_get', {
    colour: C.lists, output: null, inline: true,
    lines: [[{ en: 'item %2 of list %1', pt: 'item %2 da lista %1', es: 'elemento %2 de la lista %1' }, [val('LIST'), val('INDEX')]]],
    tooltip: { en: 'Java index: 0 is the first item.', pt: 'Índice Java: 0 é o primeiro item.', es: 'Índice Java: 0 es el primer elemento.' },
  }, (b) => [java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.get((int) (' + java.valueOr(b, 'INDEX', O.NONE, '0') + '))', O.POSTFIX]);

  def('java_list_set', {
    colour: C.lists, statement: true, inline: true,
    lines: [[{ en: 'in list %1 set item %2 to %3', pt: 'na lista %1 trocar item %2 por %3', es: 'en la lista %1 cambiar elemento %2 por %3' }, [val('LIST'), val('INDEX'), val('ITEM')]]],
  }, (b) => java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.set((int) (' + java.valueOr(b, 'INDEX', O.NONE, '0') + '), ' + java.valueOr(b, 'ITEM', O.NONE, 'null') + ');\n');

  def('java_list_remove', {
    colour: C.lists, statement: true, inline: true,
    lines: [[{ en: 'in list %1 remove item %2', pt: 'na lista %1 remover item %2', es: 'en la lista %1 quitar elemento %2' }, [val('LIST'), val('INDEX')]]],
  }, (b) => java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.remove((int) (' + java.valueOr(b, 'INDEX', O.NONE, '0') + '));\n');

  def('java_list_info', {
    colour: C.lists, output: null, inline: true,
    lines: [[{ en: '%1 of list %2', pt: '%1 da lista %2', es: '%1 de la lista %2' }, [dd('OP', () => [
      [{ en: 'size', pt: 'tamanho', es: 'tamaño' }, 'size'],
      [{ en: 'is empty', pt: 'está vazia', es: 'está vacía' }, 'isEmpty'],
    ]), val('LIST')]]],
  }, (b) => [java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.' + b.getFieldValue('OP') + '()', O.POSTFIX]);

  def('java_list_find', {
    colour: C.lists, output: null, inline: true,
    lines: [[{ en: 'list %1 %2 %3', pt: 'lista %1 %2 %3', es: 'lista %1 %2 %3' }, [val('LIST'), dd('OP', () => [
      [{ en: 'contains', pt: 'contém', es: 'contiene' }, 'contains'],
      [{ en: 'position of', pt: 'posição de', es: 'posición de' }, 'indexOf'],
    ]), val('ITEM')]]],
  }, (b) => [java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.' + b.getFieldValue('OP') + '(' + java.valueOr(b, 'ITEM', O.NONE, 'null') + ')', O.POSTFIX]);

  def('java_list_clear', {
    colour: C.lists, statement: true, inline: true,
    lines: [[{ en: 'clear list %1', pt: 'limpar lista %1', es: 'vaciar lista %1' }, [val('LIST')]]],
  }, (b) => java.valueOr(b, 'LIST', O.MEMBER, 'list') + '.clear();\n');

  def('java_list_sort', {
    colour: C.lists, statement: true, inline: true,
    lines: [[{ en: 'sort list %1 %2', pt: 'ordenar lista %1 %2', es: 'ordenar lista %1 %2' }, [val('LIST'),
      dd('DIR', () => [[{ en: 'ascending', pt: 'crescente', es: 'ascendente' }, 'ASC'], [{ en: 'descending', pt: 'decrescente', es: 'descendente' }, 'DESC']])]]],
    tooltip: { en: 'Numbers are compared as numbers, the rest as text.', pt: 'Números são comparados como números, o resto como texto.', es: 'Los números se comparan como números, el resto como texto.' },
  }, function (block) {
    java.addHelper('sortList', 'private static void sortList(List<Object> list, final boolean descending) {\n' +
      '    Collections.sort(list, new Comparator<Object>() {\n' +
      '        @Override\n        public int compare(Object a, Object b) {\n' +
      '            int result;\n' +
      '            if (a instanceof Number && b instanceof Number) {\n' +
      '                result = Double.compare(((Number) a).doubleValue(), ((Number) b).doubleValue());\n' +
      '            } else {\n                result = String.valueOf(a).compareToIgnoreCase(String.valueOf(b));\n            }\n' +
      '            return descending ? -result : result;\n        }\n    });\n}',
    ['java.util.Collections', 'java.util.Comparator', 'java.util.List']);
    return 'sortList(' + java.valueOr(block, 'LIST', O.NONE, 'list') + ', ' + (block.getFieldValue('DIR') === 'DESC') + ');\n';
  });

  def('java_list_join', {
    colour: C.lists, output: 'String', inline: true,
    lines: [[{ en: 'join list %1 with %2', pt: 'juntar lista %1 com %2', es: 'unir lista %1 con %2' }, [val('LIST'), val('SEP')]]],
  }, function (block) {
    java.addHelper('joinList', 'private static String joinList(List<?> list, String separator) {\n' +
      '    StringBuilder out = new StringBuilder();\n    for (int i = 0; i < list.size(); i++) {\n' +
      '        if (i > 0) out.append(separator);\n        out.append(String.valueOf(list.get(i)));\n    }\n' +
      '    return out.toString();\n}', ['java.util.List']);
    return ['joinList(' + java.valueOr(block, 'LIST', O.NONE, 'list') + ', String.valueOf(' + java.valueOr(block, 'SEP', O.NONE, '", "') + '))', O.POSTFIX];
  });

  def('java_list_to_yail', {
    colour: C.lists, output: null, inline: true,
    lines: [[{ en: 'YailList from list %1', pt: 'YailList da lista %1', es: 'YailList de la lista %1' }, [val('LIST')]]],
    tooltip: { en: 'Converts a Java list to return it to App Inventor.', pt: 'Converte uma lista Java para devolver ao App Inventor.', es: 'Convierte una lista Java para devolverla a App Inventor.' },
  }, function (block) {
    java.addImport(R + 'util.YailList');
    return ['YailList.makeList(' + java.valueOr(block, 'LIST', O.NONE, 'new java.util.ArrayList<Object>()') + ')', O.POSTFIX];
  });

  def('java_yail_to_list', {
    colour: C.lists, output: null, inline: true,
    lines: [[{ en: 'list from YailList %1', pt: 'lista da YailList %1', es: 'lista de la YailList %1' }, [val('YAIL')]]],
    tooltip: { en: 'Converts a list that came from App Inventor into a Java list.', pt: 'Converte uma lista vinda do App Inventor em lista Java.', es: 'Convierte una lista de App Inventor en lista Java.' },
  }, function (block) {
    java.addImport('java.util.ArrayList');
    java.addImport('java.util.Arrays');
    java.addImport('java.util.List');
    return ['new ArrayList<Object>(Arrays.asList(' + java.valueOr(block, 'YAIL', O.MEMBER, 'YailList.makeEmptyList()') + '.toArray()))', O.POSTFIX];
  });

  // =====================================================================
  // Dictionaries (YailDictionary)
  // =====================================================================
  def('java_dict_new', {
    colour: C.dict, output: null,
    lines: [[{ en: 'new dictionary', pt: 'novo dicionário', es: 'nuevo diccionario' }, []]],
  }, function () {
    java.addImport(R + 'util.YailDictionary');
    return ['new YailDictionary()', O.POSTFIX];
  });

  def('java_dict_put', {
    colour: C.dict, statement: true, inline: true,
    lines: [[{ en: 'in dictionary %1 set %2 to %3', pt: 'no dicionário %1 definir %2 como %3', es: 'en el diccionario %1 definir %2 como %3' }, [val('DICT'), val('KEY'), val('VALUE')]]],
  }, (b) => java.valueOr(b, 'DICT', O.MEMBER, 'dict') + '.put(' + java.valueOr(b, 'KEY', O.NONE, '""') + ', ' + java.valueOr(b, 'VALUE', O.NONE, 'null') + ');\n');

  def('java_dict_get', {
    colour: C.dict, output: null, inline: true,
    lines: [[{ en: 'in dictionary %1 get %2 or %3', pt: 'no dicionário %1 pegar %2 ou %3', es: 'en el diccionario %1 obtener %2 o %3' }, [val('DICT'), val('KEY'), val('DEFAULT')]]],
  }, function (block) {
    java.addHelper('dictGet', 'private static Object dictGet(Map<?, ?> map, Object key, Object fallback) {\n' +
      '    return map.containsKey(key) ? map.get(key) : fallback;\n}', ['java.util.Map']);
    return ['dictGet(' + java.valueOr(block, 'DICT', O.NONE, 'dict') + ', ' + java.valueOr(block, 'KEY', O.NONE, '""') + ', ' +
      java.valueOr(block, 'DEFAULT', O.NONE, 'null') + ')', O.POSTFIX];
  });

  def('java_dict_info', {
    colour: C.dict, output: null, inline: true,
    lines: [[{ en: '%1 of dictionary %2', pt: '%1 do dicionário %2', es: '%1 del diccionario %2' }, [dd('OP', () => [
      [{ en: 'keys', pt: 'chaves', es: 'claves' }, 'keys'],
      [{ en: 'values', pt: 'valores', es: 'valores' }, 'values'],
      [{ en: 'size', pt: 'tamanho', es: 'tamaño' }, 'size'],
    ]), val('DICT')]]],
  }, function (block) {
    const d = java.valueOr(block, 'DICT', O.MEMBER, 'dict');
    const op = block.getFieldValue('OP');
    if (op === 'size') return [d + '.size()', O.POSTFIX];
    java.addImport('java.util.ArrayList');
    java.addImport('java.util.List');
    return ['new ArrayList<Object>(' + d + (op === 'keys' ? '.keySet()' : '.values()') + ')', O.POSTFIX];
  });

  def('java_dict_has', {
    colour: C.dict, output: 'Boolean', inline: true,
    lines: [[{ en: 'dictionary %1 has key %2', pt: 'dicionário %1 tem a chave %2', es: 'diccionario %1 tiene la clave %2' }, [val('DICT'), val('KEY')]]],
  }, (b) => [java.valueOr(b, 'DICT', O.MEMBER, 'dict') + '.containsKey(' + java.valueOr(b, 'KEY', O.NONE, '""') + ')', O.POSTFIX]);

  def('java_dict_remove', {
    colour: C.dict, statement: true, inline: true,
    lines: [[{ en: 'in dictionary %1 remove key %2', pt: 'no dicionário %1 remover a chave %2', es: 'en el diccionario %1 quitar la clave %2' }, [val('DICT'), val('KEY')]]],
  }, (b) => java.valueOr(b, 'DICT', O.MEMBER, 'dict') + '.remove(' + java.valueOr(b, 'KEY', O.NONE, '""') + ');\n');

  // =====================================================================
  // Colors
  // =====================================================================
  const NAMED = () => [
    [{ en: 'black', pt: 'preto', es: 'negro' }, '0xFF000000'], [{ en: 'white', pt: 'branco', es: 'blanco' }, '0xFFFFFFFF'],
    [{ en: 'red', pt: 'vermelho', es: 'rojo' }, '0xFFF44336'], [{ en: 'green', pt: 'verde', es: 'verde' }, '0xFF4CAF50'],
    [{ en: 'blue', pt: 'azul', es: 'azul' }, '0xFF2196F3'], [{ en: 'yellow', pt: 'amarelo', es: 'amarillo' }, '0xFFFFEB3B'],
    [{ en: 'orange', pt: 'laranja', es: 'naranja' }, '0xFFFF9800'], [{ en: 'purple', pt: 'roxo', es: 'morado' }, '0xFF9C27B0'],
    [{ en: 'pink', pt: 'rosa', es: 'rosa' }, '0xFFE91E63'], [{ en: 'gray', pt: 'cinza', es: 'gris' }, '0xFF9E9E9E'],
    [{ en: 'transparent', pt: 'transparente', es: 'transparente' }, '0x00000000'],
  ];
  def('java_color_named', {
    colour: C.colors, output: 'Number',
    lines: [[{ en: 'color %1', pt: 'cor %1', es: 'color %1' }, [dd('COLOR', NAMED)]]],
  }, (b) => ['(int) ' + b.getFieldValue('COLOR') + 'L', O.CAST]);

  def('java_color_rgb', {
    colour: C.colors, output: 'Number', inline: true,
    lines: [[{ en: 'color alpha %1 red %2 green %3 blue %4', pt: 'cor alfa %1 vermelho %2 verde %3 azul %4', es: 'color alfa %1 rojo %2 verde %3 azul %4' },
      [val('A'), val('R'), val('G'), val('B')]]],
  }, function (block) {
    java.addImport('android.graphics.Color');
    const c = (n, d) => '(int) (' + java.valueOr(block, n, O.NONE, d) + ')';
    return ['Color.argb(' + c('A', '255') + ', ' + c('R', '0') + ', ' + c('G', '0') + ', ' + c('B', '0') + ')', O.POSTFIX];
  });

  def('java_color_hex', {
    colour: C.colors, output: 'Number', inline: true,
    lines: [[{ en: 'color from hex %1', pt: 'cor do hexadecimal %1', es: 'color del hexadecimal %1' }, [val('HEX')]]],
    tooltip: { en: 'For example "#FF5722".', pt: 'Por exemplo "#FF5722".', es: 'Por ejemplo "#FF5722".' },
  }, function (block) {
    java.addImport('android.graphics.Color');
    return ['Color.parseColor(String.valueOf(' + java.valueOr(block, 'HEX', O.NONE, '"#000000"') + '))', O.POSTFIX];
  });

  def('java_color_part', {
    colour: C.colors, output: 'Number', inline: true,
    lines: [[{ en: '%1 of color %2', pt: '%1 da cor %2', es: '%1 del color %2' }, [dd('PART', () => [
      [{ en: 'red', pt: 'vermelho', es: 'rojo' }, 'red'], [{ en: 'green', pt: 'verde', es: 'verde' }, 'green'],
      [{ en: 'blue', pt: 'azul', es: 'azul' }, 'blue'], [{ en: 'alpha', pt: 'alfa', es: 'alfa' }, 'alpha']]), val('COLOR')]]],
  }, function (block) {
    java.addImport('android.graphics.Color');
    return ['Color.' + block.getFieldValue('PART') + '((int) (' + java.valueOr(block, 'COLOR', O.NONE, '0') + '))', O.POSTFIX];
  });

  def('java_color_to_hex', {
    colour: C.colors, output: 'String', inline: true,
    lines: [[{ en: 'hex text of color %1', pt: 'texto hexadecimal da cor %1', es: 'texto hexadecimal del color %1' }, [val('COLOR')]]],
  }, (b) => ['String.format("#%06X", 0xFFFFFF & (int) (' + java.valueOr(b, 'COLOR', O.NONE, '0') + '))', O.POSTFIX]);

  // =====================================================================
  // Android
  // =====================================================================
  def('java_toast', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'show message %1 %2', pt: 'mostrar mensagem %1 %2', es: 'mostrar mensaje %1 %2' }, [val('TEXT'),
      dd('LEN', () => [[{ en: 'short', pt: 'curta', es: 'corta' }, 'SHORT'], [{ en: 'long', pt: 'longa', es: 'larga' }, 'LONG']])]]],
    tooltip: { en: 'Shows a Toast.', pt: 'Mostra um Toast.', es: 'Muestra un Toast.' },
  }, function (block) {
    java.addImport('android.widget.Toast');
    return 'Toast.makeText(form, String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + '), Toast.LENGTH_' +
      block.getFieldValue('LEN') + ').show();\n';
  });

  def('java_log', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'log %1 tag %2', pt: 'registrar no log %1 etiqueta %2', es: 'registrar en el log %1 etiqueta %2' }, [val('TEXT'), tf('TAG', 'MyExtension')]]],
    tooltip: { en: 'Writes to Logcat (adb logcat).', pt: 'Escreve no Logcat (adb logcat).', es: 'Escribe en Logcat.' },
  }, function (block) {
    java.addImport('android.util.Log');
    return 'Log.d(' + java.quote(block.getFieldValue('TAG')) + ', String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + '));\n';
  });

  def('java_vibrate', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'vibrate for %1 ms', pt: 'vibrar por %1 ms', es: 'vibrar durante %1 ms' }, [val('MS')]]],
    tooltip: { en: 'Needs the VIBRATE permission in the manifest.', pt: 'Precisa da permissão VIBRATE no manifest.', es: 'Necesita el permiso VIBRATE en el manifest.' },
  }, function (block) {
    java.addImport('android.content.Context');
    java.addImport('android.os.Vibrator');
    return '((Vibrator) form.getSystemService(Context.VIBRATOR_SERVICE)).vibrate((long) (' + java.valueOr(block, 'MS', O.NONE, '300') + '));\n';
  });

  def('java_open_url', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'open link %1', pt: 'abrir link %1', es: 'abrir enlace %1' }, [val('URL')]]],
  }, function (block) {
    java.addImport('android.content.Intent');
    java.addImport('android.net.Uri');
    return 'form.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(String.valueOf(' + java.valueOr(block, 'URL', O.NONE, '""') + '))));\n';
  });

  def('java_share_text', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'share text %1 title %2', pt: 'compartilhar texto %1 título %2', es: 'compartir texto %1 título %2' }, [val('TEXT'), val('TITLE')]]],
  }, function (block) {
    java.addImport('android.content.Intent');
    return 'Intent shareIntent = new Intent(Intent.ACTION_SEND);\nshareIntent.setType("text/plain");\n' +
      'shareIntent.putExtra(Intent.EXTRA_TEXT, String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + '));\n' +
      'form.startActivity(Intent.createChooser(shareIntent, String.valueOf(' + java.valueOr(block, 'TITLE', O.NONE, '""') + ')));\n';
  });

  def('java_clipboard', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'copy %1 to the clipboard', pt: 'copiar %1 para a área de transferência', es: 'copiar %1 al portapapeles' }, [val('TEXT')]]],
  }, function (block) {
    java.addImport('android.content.ClipData');
    java.addImport('android.content.ClipboardManager');
    java.addImport('android.content.Context');
    return '((ClipboardManager) form.getSystemService(Context.CLIPBOARD_SERVICE))\n' + java.INDENT +
      '.setPrimaryClip(ClipData.newPlainText("text", String.valueOf(' + java.valueOr(block, 'TEXT', O.NONE, '""') + ')));\n';
  });

  def('java_clipboard_get', {
    colour: C.android, output: 'String',
    lines: [[{ en: 'text in the clipboard', pt: 'texto da área de transferência', es: 'texto del portapapeles' }, []]],
  }, function () {
    java.addImport('android.content.ClipData');
    java.addImport('android.content.ClipboardManager');
    java.addImport('android.content.Context');
    java.addHelper('clipboardText', 'private String clipboardText() {\n' +
      '    ClipboardManager manager = (ClipboardManager) form.getSystemService(Context.CLIPBOARD_SERVICE);\n' +
      '    ClipData clip = manager.getPrimaryClip();\n' +
      '    if (clip == null || clip.getItemCount() == 0) return "";\n' +
      '    CharSequence text = clip.getItemAt(0).coerceToText(form);\n' +
      '    return text == null ? "" : text.toString();\n}');
    return ['clipboardText()', O.POSTFIX];
  });

  def('java_prefs_save', {
    colour: C.android, statement: true, inline: true,
    lines: [[{ en: 'save %2 under key %1', pt: 'salvar %2 na chave %1', es: 'guardar %2 en la clave %1' }, [val('KEY'), val('VALUE')]]],
    tooltip: { en: 'Keeps a text on the phone (SharedPreferences).', pt: 'Guarda um texto no celular (SharedPreferences).', es: 'Guarda un texto en el teléfono.' },
  }, function (block) {
    java.addImport('android.content.Context');
    return 'form.getSharedPreferences(' + java.quote(java.ownerClass(block)) + ', Context.MODE_PRIVATE).edit()\n' + java.INDENT +
      '.putString(String.valueOf(' + java.valueOr(block, 'KEY', O.NONE, '""') + '), String.valueOf(' + java.valueOr(block, 'VALUE', O.NONE, '""') + ')).apply();\n';
  });

  def('java_prefs_load', {
    colour: C.android, output: 'String', inline: true,
    lines: [[{ en: 'saved value of key %1 or %2', pt: 'valor salvo da chave %1 ou %2', es: 'valor guardado de la clave %1 o %2' }, [val('KEY'), val('DEFAULT')]]],
  }, function (block) {
    java.addImport('android.content.Context');
    return ['form.getSharedPreferences(' + java.quote(java.ownerClass(block)) + ', Context.MODE_PRIVATE).getString(String.valueOf(' +
      java.valueOr(block, 'KEY', O.NONE, '""') + '), String.valueOf(' + java.valueOr(block, 'DEFAULT', O.NONE, '""') + '))', O.POSTFIX];
  });

  def('java_device_info', {
    colour: C.android, output: null,
    lines: [[{ en: 'device %1', pt: 'aparelho: %1', es: 'dispositivo: %1' }, [dd('INFO', () => [
      [{ en: 'model', pt: 'modelo', es: 'modelo' }, 'Build.MODEL'],
      [{ en: 'manufacturer', pt: 'fabricante', es: 'fabricante' }, 'Build.MANUFACTURER'],
      [{ en: 'brand', pt: 'marca', es: 'marca' }, 'Build.BRAND'],
      [{ en: 'Android version', pt: 'versão do Android', es: 'versión de Android' }, 'Build.VERSION.RELEASE'],
      [{ en: 'API level (int)', pt: 'nível da API (int)', es: 'nivel de API (int)' }, 'Build.VERSION.SDK_INT'],
      [{ en: 'language', pt: 'idioma', es: 'idioma' }, 'Locale.getDefault().getLanguage()'],
    ])]]],
  }, function (block) {
    const v = block.getFieldValue('INFO');
    if (v.startsWith('Build')) java.addImport('android.os.Build');
    else java.addImport('java.util.Locale');
    return [v, O.POSTFIX];
  });

  def('java_time', {
    colour: C.android, output: null,
    lines: [[{ en: '%1', pt: '%1', es: '%1' }, [dd('OP', () => [
      [{ en: 'current time in milliseconds', pt: 'hora atual em milissegundos', es: 'hora actual en milisegundos' }, 'System.currentTimeMillis()'],
      [{ en: 'time since boot in milliseconds', pt: 'tempo desde a inicialização em ms', es: 'tiempo desde el arranque en ms' }, 'android.os.SystemClock.elapsedRealtime()'],
    ])]]],
  }, (b) => [b.getFieldValue('OP'), O.POSTFIX]);

  def('java_date_format', {
    colour: C.android, output: 'String', inline: true,
    lines: [[{ en: 'date %1 formatted as %2', pt: 'data %1 no formato %2', es: 'fecha %1 con formato %2' }, [val('MILLIS'), val('PATTERN')]]],
    tooltip: { en: 'Pattern like "dd/MM/yyyy HH:mm".', pt: 'Formato como "dd/MM/yyyy HH:mm".', es: 'Formato como "dd/MM/yyyy HH:mm".' },
  }, function (block) {
    java.addImport('java.text.SimpleDateFormat');
    java.addImport('java.util.Date');
    java.addImport('java.util.Locale');
    return ['new SimpleDateFormat(String.valueOf(' + java.valueOr(block, 'PATTERN', O.NONE, '"dd/MM/yyyy"') +
      '), Locale.getDefault()).format(new Date((long) (' + java.valueOr(block, 'MILLIS', O.NONE, 'System.currentTimeMillis()') + ')))', O.POSTFIX];
  });

  def('java_form', {
    colour: C.android, output: null,
    lines: [[{ en: 'screen (Context)', pt: 'tela (Context)', es: 'pantalla (Context)' }, []]],
    tooltip: { en: 'The screen (form). Use it where Android asks for a Context or Activity.', pt: 'A tela (form). Use onde o Android pede um Context ou Activity.', es: 'La pantalla (form).' },
  }, () => ['form', O.ATOMIC]);

  def('java_http_get', {
    colour: C.android, output: 'String', inline: true,
    lines: [[{ en: 'download text from %1', pt: 'baixar texto de %1', es: 'descargar texto de %1' }, [val('URL')]]],
    tooltip: {
      en: 'Blocks until done and can fail: use inside "run in the background" and "try". Needs INTERNET.',
      pt: 'Espera terminar e pode falhar: use dentro de "executar em segundo plano" e "tentar". Precisa de INTERNET.',
      es: 'Espera a terminar y puede fallar: úsalo dentro de "ejecutar en segundo plano" e "intentar".',
    },
  }, function (block) {
    java.addHelper('httpGet', 'private static String httpGet(String address) throws IOException {\n' +
      '    HttpURLConnection connection = (HttpURLConnection) new URL(address).openConnection();\n' +
      '    connection.setConnectTimeout(15000);\n    connection.setReadTimeout(15000);\n' +
      '    try {\n        InputStream in = connection.getResponseCode() >= 400\n' +
      '            ? connection.getErrorStream() : connection.getInputStream();\n' +
      '        BufferedReader reader = new BufferedReader(new InputStreamReader(in, "UTF-8"));\n' +
      '        StringBuilder out = new StringBuilder();\n        String line;\n' +
      '        while ((line = reader.readLine()) != null) {\n            out.append(line).append(\'\\n\');\n        }\n' +
      '        reader.close();\n        return out.toString().trim();\n    } finally {\n        connection.disconnect();\n    }\n}',
    ['java.io.BufferedReader', 'java.io.IOException', 'java.io.InputStream', 'java.io.InputStreamReader', 'java.net.HttpURLConnection', 'java.net.URL']);
    return ['httpGet(String.valueOf(' + java.valueOr(block, 'URL', O.NONE, '""') + '))', O.POSTFIX];
  });

  def('java_json_get', {
    colour: C.android, output: null, inline: true,
    lines: [[{ en: 'from JSON %1 get %2', pt: 'do JSON %1 pegar %2', es: 'del JSON %1 obtener %2' }, [val('JSON'), val('KEY')]]],
    tooltip: { en: 'Reads a top-level key of a JSON object. Use inside "try".', pt: 'Lê uma chave do objeto JSON. Use dentro de "tentar".', es: 'Lee una clave del objeto JSON. Úsalo dentro de "intentar".' },
  }, function (block) {
    java.addImport('org.json.JSONObject');
    return ['new JSONObject(String.valueOf(' + java.valueOr(block, 'JSON', O.NONE, '"{}"') + ')).opt(String.valueOf(' +
      java.valueOr(block, 'KEY', O.NONE, '""') + '))', O.POSTFIX];
  });

  // =====================================================================
  // Objects and raw Java
  // =====================================================================
  const newArgs = argsMixin(ARG);
  def('java_new', {
    colour: C.objects, output: null,
    lines: [[{ en: 'new %1 with %2 arguments', pt: 'novo %1 com %2 argumentos', es: 'nuevo %1 con %2 argumentos' }, [tf('TYPE', 'StringBuilder'), num('N', 0, 0, 20)]]],
    extraInit: newArgs.extraInit, mixin: newArgs.mixin,
  }, (b) => ['new ' + (b.getFieldValue('TYPE') || 'Object').trim() + '(' + argsCode(b) + ')', O.POSTFIX]);

  const onArgs = argsMixin(ARG);
  def('java_call_on', {
    colour: C.objects, statement: true,
    lines: [[{ en: 'on %1 call %2 with %3 arguments', pt: 'em %1 chamar %2 com %3 argumentos', es: 'en %1 llamar %2 con %3 argumentos' }, [val('TARGET'), tf('METHOD', 'append'), num('N', 1, 0, 20)]]],
    extraInit: onArgs.extraInit, mixin: onArgs.mixin,
  }, (b) => java.valueOr(b, 'TARGET', O.MEMBER, 'this') + '.' + (b.getFieldValue('METHOD') || 'toString').trim() + '(' + argsCode(b) + ');\n');

  const onArgs2 = argsMixin(ARG);
  def('java_call_on_expr', {
    colour: C.objects, output: null,
    lines: [[{ en: 'on %1 call %2 with %3 arguments', pt: 'em %1 chamar %2 com %3 argumentos', es: 'en %1 llamar %2 con %3 argumentos' }, [val('TARGET'), tf('METHOD', 'toString'), num('N', 0, 0, 20)]]],
    extraInit: onArgs2.extraInit, mixin: onArgs2.mixin,
  }, (b) => [java.valueOr(b, 'TARGET', O.MEMBER, 'this') + '.' + (b.getFieldValue('METHOD') || 'toString').trim() + '(' + argsCode(b) + ')', O.POSTFIX]);

  def('java_get_member', {
    colour: C.objects, output: null, inline: true,
    lines: [[{ en: '%1 . %2', pt: '%1 . %2', es: '%1 . %2' }, [val('TARGET'), tf('NAME', 'length')]]],
  }, (b) => [java.valueOr(b, 'TARGET', O.MEMBER, 'this') + '.' + (b.getFieldValue('NAME') || '').trim(), O.MEMBER]);

  def('java_this', {
    colour: C.objects, output: null,
    lines: [['this', []]],
  }, () => ['this', O.ATOMIC]);

  def('java_instanceof', {
    colour: C.objects, output: 'Boolean', inline: true,
    lines: [[{ en: '%1 is a %2', pt: '%1 é um %2', es: '%1 es un %2' }, [val('VALUE'), tf('TYPE', 'String')]]],
  }, (b) => [java.valueOr(b, 'VALUE', O.RELATIONAL, 'null') + ' instanceof ' + (b.getFieldValue('TYPE') || 'Object').trim(), O.RELATIONAL]);

  def('java_cast_to', {
    colour: C.objects, output: null, inline: true,
    lines: [[{ en: '%1 as %2', pt: '%1 como %2', es: '%1 como %2' }, [val('VALUE'), tf('TYPE', 'String')]]],
  }, (b) => ['((' + (b.getFieldValue('TYPE') || 'Object').trim() + ') ' + java.valueOr(b, 'VALUE', O.CAST, 'null') + ')', O.ATOMIC]);

  def('java_raw_statement', {
    colour: C.advanced, statement: true,
    lines: [[{ en: 'Java %1', pt: 'Java %1', es: 'Java %1' }, [tf('CODE', 'System.out.println("Hi");')]]],
    tooltip: { en: 'A line of Java written by hand.', pt: 'Uma linha de Java escrita à mão.', es: 'Una línea de Java escrita a mano.' },
  }, (b) => {
    const c = (b.getFieldValue('CODE') || '').trim();
    return c ? c + (/[;}]$/.test(c) ? '' : ';') + '\n' : '';
  });

  def('java_raw_expr', {
    colour: C.advanced, output: null,
    lines: [[{ en: 'Java %1', pt: 'Java %1', es: 'Java %1' }, [tf('CODE', 'Math.PI')]]],
  }, (b) => ['(' + ((b.getFieldValue('CODE') || '').trim() || 'null') + ')', O.ATOMIC]);

  def('java_raw_member', {
    colour: C.advanced, member: true,
    lines: [[{ en: 'Java member %1', pt: 'membro Java %1', es: 'miembro Java %1' }, [tf('CODE', 'private static final String TAG = "MyExtension";')]]],
  }, (b) => {
    const c = (b.getFieldValue('CODE') || '').trim();
    return c ? c + '\n\n' : '';
  });

  def('java_comment', {
    colour: C.comments, statement: true,
    lines: [[{ en: '// %1', pt: '// %1', es: '// %1' }, [tf('TEXT', 'note')]]],
  }, (b) => '// ' + (b.getFieldValue('TEXT') || '') + '\n');

  def('java_comment_member', {
    colour: C.comments, member: true,
    lines: [[{ en: '// %1', pt: '// %1', es: '// %1' }, [tf('TEXT', 'note')]]],
  }, (b) => '// ' + (b.getFieldValue('TEXT') || '') + '\n');

  root.CC_TYPES = { BLOCK_TYPES, JAVA_TYPES };
})(typeof window !== 'undefined' ? window : globalThis);
