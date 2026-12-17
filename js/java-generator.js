/*
 * CodeCrafter AIX - Java code generator for Blockly 13.
 * Author: Francisco Iago Lira Passos. MIT License.
 *
 * Every top-level class block (extension or helper class) becomes one .java
 * file. Member and statement blocks register the imports, interfaces,
 * constructor lines and helper methods they need while code is generated.
 */
(function (root) {
  'use strict';
  const Blockly = root.Blockly;

  const Order = {
    ATOMIC: 0,
    MEMBER: 1,
    POSTFIX: 2,
    UNARY: 3,
    CAST: 3.5,
    MULTIPLICATIVE: 4,
    ADDITIVE: 5,
    SHIFT: 6,
    RELATIONAL: 7,
    EQUALITY: 8,
    BITWISE_AND: 9,
    BITWISE_XOR: 10,
    BITWISE_OR: 11,
    LOGICAL_AND: 12,
    LOGICAL_OR: 13,
    CONDITIONAL: 14,
    ASSIGNMENT: 15,
    LAMBDA: 16,
    NONE: 99,
  };

  const RUNTIME = 'com.google.appinventor.components.runtime.';
  const ANNOT = 'com.google.appinventor.components.annotations.';

  /** Java type name -> imports it needs. */
  const TYPE_IMPORTS = {
    YailList: [RUNTIME + 'util.YailList'],
    YailDictionary: [RUNTIME + 'util.YailDictionary'],
    Component: [RUNTIME + 'Component'],
    AndroidViewComponent: [RUNTIME + 'AndroidViewComponent'],
    'List<Object>': ['java.util.List', 'java.util.ArrayList'],
    'Map<String, Object>': ['java.util.Map', 'java.util.HashMap'],
    Calendar: ['java.util.Calendar'],
    Context: ['android.content.Context'],
    View: ['android.view.View'],
    Random: ['java.util.Random'],
  };

  /** Default values used when a method must return something. */
  const DEFAULTS = {
    int: '0', long: '0L', short: '0', byte: '0', float: '0f', double: '0',
    boolean: 'false', char: "' '", String: '""',
  };

  const java = new Blockly.CodeGenerator('Java');
  java.Order = Order;
  java.INDENT = '    ';
  java.RUNTIME = RUNTIME;
  java.ANNOT = ANNOT;
  java.addReservedWords(
    'abstract,assert,boolean,break,byte,case,catch,char,class,const,continue,' +
    'default,do,double,else,enum,extends,final,finally,float,for,goto,if,' +
    'implements,import,instanceof,int,interface,long,native,new,package,' +
    'private,protected,public,return,short,static,strictfp,super,switch,' +
    'synchronized,this,throw,throws,transient,try,void,volatile,while,true,' +
    'false,null,var,record,yield');

  java.resetClassState = function () {
    this.imports_ = new Set();
    this.interfaces_ = new Set();
    this.ctorLines_ = [];
    this.helpers_ = new Map();
    this.warnings_ = [];
  };

  java.init = function (workspace) {
    Blockly.CodeGenerator.prototype.init.call(this, workspace);
    this.resetClassState();
    this.isInitialized = true;
  };

  java.finish = function (code) {
    return code;
  };

  java.scrub_ = function (block, code, thisOnly) {
    let comment = '';
    if (!block.outputConnection || !block.outputConnection.targetConnection) {
      const text = block.getCommentText && block.getCommentText();
      if (text) comment = this.prefixLines(text, '// ') + '\n';
    }
    const next = block.nextConnection && block.nextConnection.targetBlock();
    const nextCode = thisOnly ? '' : this.blockToCode(next);
    return comment + code + nextCode;
  };

  java.scrubNakedValue = function (line) {
    return line + ';\n';
  };

  java.addImport = function (name) {
    if (name && this.imports_) this.imports_.add(name);
  };

  java.useType = function (type) {
    const base = String(type || '').trim();
    (TYPE_IMPORTS[base] || []).forEach((i) => this.addImport(i));
    if (/^(List|ArrayList)\b/.test(base)) {
      this.addImport('java.util.List');
      this.addImport('java.util.ArrayList');
    }
    if (/^(Map|HashMap)\b/.test(base)) {
      this.addImport('java.util.Map');
      this.addImport('java.util.HashMap');
    }
    return base;
  };

  java.addInterface = function (name, importName) {
    this.interfaces_.add(name);
    if (importName) this.addImport(importName);
  };

  java.addCtorLine = function (line) {
    if (!this.ctorLines_.includes(line)) this.ctorLines_.push(line);
  };

  /** Adds a private helper method once per class. */
  java.addHelper = function (name, code, imports) {
    (imports || []).forEach((i) => this.addImport(i));
    if (!this.helpers_.has(name)) this.helpers_.set(name, code);
    return name;
  };

  java.warn = function (msg) {
    if (this.warnings_ && !this.warnings_.includes(msg)) this.warnings_.push(msg);
  };

  java.quote = function (text) {
    return '"' + String(text == null ? '' : text)
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\r/g, '')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t') + '"';
  };

  /** Makes a valid Java identifier from free text. */
  java.ident = function (text, fallback) {
    let s = String(text == null ? '' : text).trim()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9_$]/g, '_');
    if (!s) s = fallback || 'value';
    if (/^[0-9]/.test(s)) s = '_' + s;
    return s;
  };

  java.pascal = function (text, fallback) {
    const id = this.ident(text, fallback);
    return id.charAt(0).toUpperCase() + id.slice(1);
  };

  java.camel = function (text, fallback) {
    const id = this.ident(text, fallback);
    return id.charAt(0).toLowerCase() + id.slice(1);
  };

  java.defaultValue = function (type) {
    return Object.prototype.hasOwnProperty.call(DEFAULTS, type) ? DEFAULTS[type] : 'null';
  };

  java.valueOr = function (block, name, order, fallback) {
    const code = this.valueToCode(block, name, order);
    return code === '' ? fallback : code;
  };

  /** Generates the code of every block chained in a statement input. */
  java.chain = function (block, name) {
    return this.statementToCode(block, name);
  };

  /** Returns the name of the class block that holds this block. */
  java.ownerClass = function (block) {
    const rootBlock = block.getRootBlock();
    if (rootBlock && (rootBlock.type === 'ext_class' || rootBlock.type === 'java_class')) {
      return rootBlock.getFieldValue('NAME');
    }
    return 'Extension';
  };

  /** Collects parameters "Type name" from a chain of ext_param blocks. */
  java.params = function (block, inputName) {
    const out = [];
    let p = block.getInputTargetBlock(inputName);
    while (p) {
      if (p.type === 'ext_param' && p.isEnabled()) {
        const type = this.useType(p.getFieldValue('TYPE'));
        const name = this.camel(p.getFieldValue('NAME'), 'param' + out.length);
        out.push({ type, name, asset: p.getFieldValue('ASSET') === 'TRUE' });
      }
      p = p.getNextBlock();
    }
    return out;
  };

  java.indentBlock = function (code, prefix) {
    return code.split('\n').map((l) => (l ? prefix + l : l)).join('\n');
  };

  function sortImports(imports) {
    const groups = [[], [], [], []];
    [...imports].sort().forEach((i) => {
      if (i.startsWith('com.google.appinventor')) groups[0].push(i);
      else if (i.startsWith('android')) groups[1].push(i);
      else if (i.startsWith('java')) groups[2].push(i);
      else groups[3].push(i);
    });
    return groups.filter((g) => g.length)
      .map((g) => g.map((i) => 'import ' + i + ';').join('\n')).join('\n\n');
  }

  /**
   * Generates every Java file of a workspace.
   * project: {package}
   * returns {files: [{name, className, kind, code, blockId}], warnings: []}
   */
  java.generateFiles = function (workspace, project) {
    const pkg = (project && project.package) || 'com.example.extension';
    const files = [];
    const warnings = [];
    this.init(workspace);
    const tops = workspace.getTopBlocks(true);
    const classes = tops.filter((b) => (b.type === 'ext_class' || b.type === 'java_class') && b.isEnabled());
    const loose = tops.filter((b) => !classes.includes(b) && b.isEnabled() && !b.isShadow());
    if (loose.length) warnings.push({ key: 'warn_loose', count: loose.length });
    const seen = new Set();
    classes.forEach((block) => {
      this.resetClassState();
      const body = this.blockToCode(block, true);
      const name = this.pascal(block.getFieldValue('NAME'), 'MyExtension');
      if (seen.has(name)) warnings.push({ key: 'warn_dup_class', name });
      seen.add(name);
      const code = 'package ' + pkg + ';\n\n' +
        ((this.imports_.size ? sortImports(this.imports_) + '\n\n' : '') + body).replace(/[ \t]+$/gm, '');
      files.push({
        name: name + '.java',
        className: name,
        kind: block.type === 'ext_class' ? 'extension' : 'helper',
        code,
        blockId: block.id,
      });
      this.imports_.forEach((imp) => {
        if (imp.split('.').pop() === name) warnings.push({ key: 'warn_clash', name, imp });
      });
      this.warnings_.forEach((w) => warnings.push({ key: 'warn_text', text: name + ': ' + w }));
    });
    if (!files.some((f) => f.kind === 'extension')) warnings.push({ key: 'warn_no_ext' });
    return { files, warnings };
  };

  root.javaGenerator = java;
})(typeof window !== 'undefined' ? window : globalThis);
