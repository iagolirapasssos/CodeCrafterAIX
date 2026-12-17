/*
 * CodeCrafter AIX - ready-made examples.
 * Each example builds its blocks with the CCB helpers (example-builder.js).
 * Author: Francisco Iago Lira Passos. MIT License.
 */
(function (root) {
  'use strict';

  const CATEGORIES = [
    { id: 'all', icon: 'apps', label: { pt: 'Todos', en: 'All', es: 'Todos' } },
    { id: 'basics', icon: 'school', label: { pt: 'Primeiros passos', en: 'Basics', es: 'Primeros pasos' } },
    { id: 'math', icon: 'calculate', label: { pt: 'Matemática', en: 'Math', es: 'Matemáticas' } },
    { id: 'text', icon: 'text_fields', label: { pt: 'Texto', en: 'Text', es: 'Texto' } },
    { id: 'lists', icon: 'format_list_bulleted', label: { pt: 'Listas e dicionários', en: 'Lists and dictionaries', es: 'Listas y diccionarios' } },
    { id: 'device', icon: 'smartphone', label: { pt: 'Aparelho', en: 'Device', es: 'Dispositivo' } },
    { id: 'time', icon: 'schedule', label: { pt: 'Tempo', en: 'Time', es: 'Tiempo' } },
    { id: 'web', icon: 'language', label: { pt: 'Internet e dados', en: 'Web and data', es: 'Internet y datos' } },
    { id: 'advanced', icon: 'code', label: { pt: 'Avançado', en: 'Advanced', es: 'Avanzado' } },
  ];

  const T = (pt, en, es) => ({ pt, en, es: es || en });

  // Each entry: id, cat, icon, title, desc, name (class), permissions, build(B) -> top blocks
  const LIST = [
    {
      id: 'hello', cat: 'basics', icon: 'waving_hand',
      title: T('Olá, mundo', 'Hello world', 'Hola, mundo'),
      desc: T('Uma função que devolve uma saudação com o nome recebido.', 'A function that returns a greeting with the given name.', 'Una función que devuelve un saludo con el nombre recibido.'),
      name: 'HelloWorld',
      build: (B) => [B.ext('HelloWorld', 'Says hello', [
        B.fn('Greet', 'String', 'Returns a greeting for the given name.', [['name', 'String']], [
          B.ret(B.join('Hello, ', B.get('name'), '!')),
        ]),
      ])],
    },
    {
      id: 'greeter', cat: 'basics', icon: 'badge',
      title: T('Saudação com propriedade', 'Greeter with a property', 'Saludo con propiedad'),
      desc: T('Uma propriedade de designer guarda o nome, e a função usa esse valor.', 'A designer property stores the name and the function uses it.', 'Una propiedad de diseñador guarda el nombre y la función la usa.'),
      name: 'Greeter',
      build: (B) => [B.ext('Greeter', 'Greets the person set in the Designer', [
        B.prop('PersonName', 'String', 'Maria', 'Name used by Greet.', { category: 'BEHAVIOR' }),
        B.prop('Excited', 'boolean', 'true', 'Adds an exclamation mark.', { category: 'BEHAVIOR' }),
        B.fn('Greet', 'String', 'Greets PersonName.', [], [
          B.decl('message', 'String', B.join('Hello, ', B.pget('PersonName'))),
          B.iff([[B.pget('Excited'), [B.chg('message', '+=', '!')]]]),
          B.ret(B.get('message')),
        ]),
      ])],
    },
    {
      id: 'counter', cat: 'basics', icon: 'exposure_plus_1',
      title: T('Contador com evento', 'Counter with an event', 'Contador con evento'),
      desc: T('Soma um passo a cada chamada e dispara um evento ao chegar ao limite.', 'Adds a step on each call and fires an event when it reaches the limit.', 'Suma un paso en cada llamada y dispara un evento al llegar al límite.'),
      name: 'Counter',
      build: (B) => [B.ext('Counter', 'A counter that fires an event at a limit', [
        B.prop('Step', 'int', 1, 'How much each Increment adds.', {}),
        B.prop('Limit', 'int', 10, 'Value that fires LimitReached.', {}),
        B.field('private', 'count', 'int', 0),
        B.fn('Increment', 'int', 'Adds Step and returns the new value.', [], [
          B.chg('count', '+=', B.pget('Step')),
          B.iff([[B.cmp(B.get('count'), 'GTE', B.pget('Limit')), [B.fire('LimitReached', B.get('count'))]]]),
          B.ret(B.get('count')),
        ]),
        B.fn('Reset', 'void', 'Goes back to zero.', [], [B.set('count', 0)]),
        B.getter('Value', 'int', 'Current value.', [], B.get('count')),
        B.ev('LimitReached', 'Fired when the counter reaches Limit.', [['value', 'int']]),
      ])],
    },
    {
      id: 'calculator', cat: 'math', icon: 'calculate',
      title: T('Calculadora', 'Calculator', 'Calculadora'),
      desc: T('As quatro operações, com aviso de erro na divisão por zero.', 'The four operations, with an error report on division by zero.', 'Las cuatro operaciones, con aviso de error al dividir por cero.'),
      name: 'Calculator',
      build: (B) => [B.ext('Calculator', 'Basic arithmetic', [
        B.fn('Add', 'double', 'a + b', [['a', 'double'], ['b', 'double']], [B.ret(B.add(B.get('a'), B.get('b')))]),
        B.fn('Subtract', 'double', 'a - b', [['a', 'double'], ['b', 'double']], [B.ret(B.sub(B.get('a'), B.get('b')))]),
        B.fn('Multiply', 'double', 'a * b', [['a', 'double'], ['b', 'double']], [B.ret(B.mul(B.get('a'), B.get('b')))]),
        B.fn('Divide', 'double', 'a / b. Reports an error when b is zero.', [['a', 'double'], ['b', 'double']], [
          B.iff([[B.cmp(B.get('b'), 'EQ', 0), [B.err('Divide', 'Cannot divide by zero'), B.ret(0)]]]),
          B.ret(B.div(B.get('a'), B.get('b'))),
        ]),
        B.fn('Power', 'double', 'base raised to exponent', [['base', 'double'], ['exponent', 'double']], [B.ret(B.pow(B.get('base'), B.get('exponent')))]),
        B.fn('SquareRoot', 'double', 'Square root', [['value', 'double']], [B.ret(B.single('ROOT', B.get('value')))]),
      ])],
    },
    {
      id: 'temperature', cat: 'math', icon: 'device_thermostat',
      title: T('Conversor de temperatura', 'Temperature converter', 'Conversor de temperatura'),
      desc: T('Celsius, Fahrenheit e Kelvin.', 'Celsius, Fahrenheit and Kelvin.', 'Celsius, Fahrenheit y Kelvin.'),
      name: 'Temperature',
      build: (B) => [B.ext('Temperature', 'Converts temperatures', [
        B.fn('CelsiusToFahrenheit', 'double', '', [['celsius', 'double']], [B.ret(B.add(B.div(B.mul(B.get('celsius'), 9), 5), 32))]),
        B.fn('FahrenheitToCelsius', 'double', '', [['fahrenheit', 'double']], [B.ret(B.div(B.mul(B.sub(B.get('fahrenheit'), 32), 5), 9))]),
        B.fn('CelsiusToKelvin', 'double', '', [['celsius', 'double']], [B.ret(B.add(B.get('celsius'), 273.15))]),
      ])],
    },
    {
      id: 'bmi', cat: 'math', icon: 'monitor_weight',
      title: T('Calculadora de IMC', 'BMI calculator', 'Calculadora de IMC'),
      desc: T('Calcula o IMC e devolve a faixa em texto.', 'Calculates the BMI and returns its range as text.', 'Calcula el IMC y devuelve el rango en texto.'),
      name: 'BmiCalculator',
      build: (B) => [B.ext('BmiCalculator', 'Body mass index', [
        B.fn('Bmi', 'double', 'weight (kg) / height (m) squared', [['weight', 'double'], ['height', 'double']], [
          B.iff([[B.cmp(B.get('height'), 'LTE', 0), [B.err('Bmi', 'Height must be greater than zero'), B.ret(0)]]]),
          B.ret(B.div(B.get('weight'), B.mul(B.get('height'), B.get('height')))),
        ]),
        B.fn('Category', 'String', 'Range name for a BMI value', [['bmi', 'double']], [
          B.iff([
            [B.cmp(B.get('bmi'), 'LT', 18.5), [B.ret('Underweight')]],
            [B.cmp(B.get('bmi'), 'LT', 25), [B.ret('Normal')]],
            [B.cmp(B.get('bmi'), 'LT', 30), [B.ret('Overweight')]],
          ], [B.ret('Obesity')]),
        ]),
        B.fn('BmiText', 'String', 'BMI with two decimals', [['weight', 'double'], ['height', 'double']], [
          B.ret(B.fmt(B.callE('Bmi', B.get('weight'), B.get('height')), 2)),
        ]),
      ])],
    },
    {
      id: 'primes', cat: 'math', icon: 'filter_9_plus',
      title: T('Números primos', 'Prime numbers', 'Números primos'),
      desc: T('Testa se um número é primo e lista os primos até um limite.', 'Checks whether a number is prime and lists primes up to a limit.', 'Comprueba si un número es primo y lista los primos hasta un límite.'),
      name: 'Primes',
      build: (B) => [B.ext('Primes', 'Prime number tools', [
        B.fn('IsPrime', 'boolean', '', [['number', 'int']], [B.ret(B.numprop('PRIME', B.get('number')))]),
        B.fn('PrimesUpTo', 'YailList', 'All primes from 2 to limit', [['limit', 'int']], [
          B.decl('result', 'List<Object>', B.lnew()),
          B.forr('i', 2, B.get('limit'), 1, [
            B.iff([[B.numprop('PRIME', B.get('i')), [B.ladd(B.get('result'), B.get('i'))]]]),
          ]),
          B.ret(B.toYail(B.get('result'))),
        ]),
        B.fn('IsEven', 'boolean', '', [['number', 'int']], [B.ret(B.numprop('EVEN', B.get('number')))]),
      ])],
    },
    {
      id: 'sequences', cat: 'math', icon: 'functions',
      title: T('Fatorial e Fibonacci', 'Factorial and Fibonacci', 'Factorial y Fibonacci'),
      desc: T('Laços com contador para calcular fatorial e Fibonacci.', 'Counting loops that calculate factorial and Fibonacci.', 'Bucles con contador para factorial y Fibonacci.'),
      name: 'Sequences',
      build: (B) => [B.ext('Sequences', 'Factorial and Fibonacci', [
        B.fn('Factorial', 'long', 'n! (n up to 20)', [['n', 'int']], [
          B.decl('result', 'long', 1),
          B.forr('i', 2, B.get('n'), 1, [B.chg('result', '*=', B.get('i'))]),
          B.ret(B.get('result')),
        ]),
        B.fn('Fibonacci', 'long', 'n-th Fibonacci number', [['n', 'int']], [
          B.decl('a', 'long', 0),
          B.decl('b', 'long', 1),
          B.rep(B.get('n'), [
            B.decl('next', 'long', B.add(B.get('a'), B.get('b'))),
            B.set('a', B.get('b')),
            B.set('b', B.get('next')),
          ]),
          B.ret(B.get('a')),
        ]),
      ])],
    },
    {
      id: 'random', cat: 'math', icon: 'casino',
      title: T('Dados e sorteios', 'Dice and draws', 'Dados y sorteos'),
      desc: T('Rola dados, sorteia números e dispara um evento quando sai o máximo.', 'Rolls dice, draws numbers and fires an event on the top value.', 'Tira dados, sortea números y dispara un evento con el valor máximo.'),
      name: 'Dice',
      build: (B) => [B.ext('Dice', 'Random numbers', [
        B.fn('Roll', 'int', 'Rolls one die', [['sides', 'int']], [
          B.decl('value', 'int', B.rnd(1, B.get('sides'))),
          B.iff([[B.cmp(B.get('value'), 'EQ', B.get('sides')), [B.fire('TopValue', B.get('value'))]]]),
          B.ret(B.get('value')),
        ]),
        B.fn('RollMany', 'YailList', 'Rolls several dice', [['count', 'int'], ['sides', 'int']], [
          B.decl('rolls', 'List<Object>', B.lnew()),
          B.rep(B.get('count'), [B.ladd(B.get('rolls'), B.rnd(1, B.get('sides')))]),
          B.ret(B.toYail(B.get('rolls'))),
        ]),
        B.fn('RandomBetween', 'int', '', [['from', 'int'], ['to', 'int']], [B.ret(B.rnd(B.get('from'), B.get('to')))]),
        B.fn('Chance', 'boolean', 'True with the given probability (0 to 1)', [['probability', 'double']], [B.ret(B.cmp(B.rndf(), 'LT', B.get('probability')))]),
        B.ev('TopValue', 'A die showed its highest face.', [['value', 'int']]),
      ])],
    },
    {
      id: 'units', cat: 'math', icon: 'straighten',
      title: T('Conversor de unidades', 'Unit converter', 'Conversor de unidades'),
      desc: T('Quilômetros, milhas, quilos e libras, com arredondamento.', 'Kilometres, miles, kilograms and pounds, with rounding.', 'Kilómetros, millas, kilos y libras, con redondeo.'),
      name: 'Units',
      build: (B) => [B.ext('Units', 'Converts units', [
        B.fn('KmToMiles', 'double', '', [['km', 'double']], [B.ret(B.mul(B.get('km'), 0.621371))]),
        B.fn('MilesToKm', 'double', '', [['miles', 'double']], [B.ret(B.div(B.get('miles'), 0.621371))]),
        B.fn('KgToPounds', 'double', '', [['kg', 'double']], [B.ret(B.mul(B.get('kg'), 2.20462))]),
        B.fn('PoundsToKg', 'double', '', [['pounds', 'double']], [B.ret(B.div(B.get('pounds'), 2.20462))]),
        B.fn('Rounded', 'String', 'Number as text with fixed decimals', [['value', 'double']], [B.ret(B.fmt(B.get('value'), 2))]),
      ])],
    },
    {
      id: 'geometry', cat: 'math', icon: 'change_history',
      title: T('Geometria', 'Geometry', 'Geometría'),
      desc: T('Área do círculo, hipotenusa e graus em radianos.', 'Circle area, hypotenuse and degrees to radians.', 'Área del círculo, hipotenusa y grados a radianes.'),
      name: 'Geometry',
      build: (B) => [B.ext('Geometry', 'Geometry formulas', [
        B.fn('CircleArea', 'double', '', [['radius', 'double']], [B.ret(B.mul(B.konst('PI'), B.pow(B.get('radius'), 2)))]),
        B.fn('Hypotenuse', 'double', '', [['a', 'double'], ['b', 'double']], [B.ret(B.single('ROOT', B.add(B.mul(B.get('a'), B.get('a')), B.mul(B.get('b'), B.get('b')))))]),
        B.fn('Sine', 'double', 'Sine of an angle in degrees', [['degrees', 'double']], [B.ret(B.trig('SIN', B.get('degrees')))]),
        B.fn('Larger', 'double', '', [['a', 'double'], ['b', 'double']], [B.ret(B.minmax('max', B.get('a'), B.get('b')))]),
      ])],
    },
    {
      id: 'text-tools', cat: 'text', icon: 'text_format',
      title: T('Ferramentas de texto', 'Text tools', 'Herramientas de texto'),
      desc: T('Inverter, maiúsculas, palíndromo e trocar trechos.', 'Reverse, change case, palindrome check and replace.', 'Invertir, mayúsculas, palíndromo y reemplazar.'),
      name: 'TextTools',
      build: (B) => [B.ext('TextTools', 'Everyday text helpers', [
        B.fn('Reverse', 'String', '', [['text', 'String']], [B.ret(B.ttr('reverse', B.get('text')))]),
        B.fn('Upper', 'String', '', [['text', 'String']], [B.ret(B.ttr('upper', B.get('text')))]),
        B.fn('TitleCase', 'String', '', [['text', 'String']], [B.ret(B.ttr('title', B.get('text')))]),
        B.fn('IsPalindrome', 'boolean', 'Ignores spaces and case', [['text', 'String']], [
          B.decl('clean', 'String', B.ttr('lower', B.trep(B.get('text'), ' ', ''))),
          B.ret(B.tchk(B.get('clean'), 'equals', B.ttr('reverse', B.get('clean')))),
        ]),
        B.fn('Replace', 'String', '', [['text', 'String'], ['find', 'String'], ['replacement', 'String']], [B.ret(B.trep(B.get('text'), B.get('find'), B.get('replacement')))]),
      ])],
    },
    {
      id: 'word-count', cat: 'text', icon: 'spellcheck',
      title: T('Contar palavras e vogais', 'Count words and vowels', 'Contar palabras y vocales'),
      desc: T('Percorre o texto letra por letra e palavra por palavra.', 'Walks through the text letter by letter and word by word.', 'Recorre el texto letra por letra y palabra por palabra.'),
      name: 'WordCounter',
      build: (B) => [B.ext('WordCounter', 'Counts words, vowels and occurrences', [
        B.fn('CountWords', 'int', '', [['text', 'String']], [
          B.decl('total', 'int', 0),
          B.each('word', 'String', 'list', B.tsplit(B.ttr('trim', B.get('text')), ' '), [
            B.iff([[B.not(B.tempty(B.get('word'))), [B.chg('total', '++')]]]),
          ]),
          B.ret(B.get('total')),
        ]),
        B.fn('CountVowels', 'int', '', [['text', 'String']], [
          B.decl('total', 'int', 0),
          B.each('letter', 'String', 'text', B.ttr('lower', B.get('text')), [
            B.iff([[B.tchk('aeiou', 'contains', B.get('letter')), [B.chg('total', '++')]]]),
          ]),
          B.ret(B.get('total')),
        ]),
        B.fn('CountOccurrences', 'int', 'How many times find appears in text', [['text', 'String'], ['find', 'String']], [B.ret(B.tcount(B.get('find'), B.get('text')))]),
      ])],
    },
    {
      id: 'validators', cat: 'text', icon: 'fact_check',
      title: T('Validadores', 'Validators', 'Validadores'),
      desc: T('E-mail, número e telefone com expressões regulares e try/catch.', 'Email, number and phone checks with regex and try/catch.', 'Correo, número y teléfono con regex y try/catch.'),
      name: 'Validators',
      build: (B) => [B.ext('Validators', 'Checks user input', [
        B.fn('IsEmail', 'boolean', '', [['text', 'String']], [B.ret(B.tchk(B.ttr('trim', B.get('text')), 'matches', '^[\\w.+-]+@[\\w-]+(\\.[\\w-]+)+$'))]),
        B.fn('IsNumber', 'boolean', '', [['text', 'String']], [
          B.tryc([B.decl('value', 'double', B.cast(B.get('text'), 'parseDouble')), B.ret(true)], 'NumberFormatException', 'e', [B.ret(false)]),
        ]),
        B.fn('IsPhone', 'boolean', '10 or 11 digits, symbols ignored', [['text', 'String']], [
          B.decl('digits', 'String', B.rawE('String.valueOf(text).replaceAll("[^0-9]", "")')),
          B.ret(B.and(B.cmp(B.tlen(B.get('digits')), 'GTE', 10), B.cmp(B.tlen(B.get('digits')), 'LTE', 11))),
        ]),
        B.fn('IsBlank', 'boolean', '', [['text', 'String']], [B.ret(B.tempty(B.ttr('trim', B.get('text'))))]),
      ])],
    },
    {
      id: 'password', cat: 'text', icon: 'password',
      title: T('Gerador de senhas', 'Password generator', 'Generador de contraseñas'),
      desc: T('Monta uma senha aleatória com letras, números e símbolos.', 'Builds a random password with letters, digits and symbols.', 'Crea una contraseña aleatoria con letras, números y símbolos.'),
      name: 'PasswordGenerator',
      build: (B) => [B.ext('PasswordGenerator', 'Random passwords', [
        B.fn('Generate', 'String', '', [['length', 'int'], ['useSymbols', 'boolean']], [
          B.decl('chars', 'String', 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'),
          B.iff([[B.get('useSymbols'), [B.chg('chars', '+=', '!@#$%&*?')]]]),
          B.decl('password', 'String', ''),
          B.rep(B.get('length'), [
            B.chg('password', '+=', B.tchar(B.get('chars'), B.rnd(0, B.sub(B.tlen(B.get('chars')), 1)))),
          ]),
          B.ret(B.get('password')),
        ]),
        B.fn('Strength', 'String', 'weak, medium or strong', [['password', 'String']], [
          B.decl('score', 'int', 0),
          B.iff([[B.cmp(B.tlen(B.get('password')), 'GTE', 8), [B.chg('score', '++')]]]),
          B.iff([[B.tchk(B.get('password'), 'matches', '.*[0-9].*'), [B.chg('score', '++')]]]),
          B.iff([[B.tchk(B.get('password'), 'matches', '.*[A-Z].*'), [B.chg('score', '++')]]]),
          B.iff([[B.tchk(B.get('password'), 'matches', '.*[^A-Za-z0-9].*'), [B.chg('score', '++')]]]),
          B.iff([[B.cmp(B.get('score'), 'LTE', 1), [B.ret('weak')]], [B.cmp(B.get('score'), 'LTE', 3), [B.ret('medium')]]], [B.ret('strong')]),
        ]),
      ])],
    },
    {
      id: 'base64', cat: 'text', icon: 'lock',
      title: T('Base64 e SHA-256', 'Base64 and SHA-256', 'Base64 y SHA-256'),
      desc: T('Codifica textos e calcula um hash, usando Java direto onde precisa.', 'Encodes text and calculates a hash, using plain Java where needed.', 'Codifica textos y calcula un hash, con Java directo donde hace falta.'),
      name: 'Encoder',
      build: (B) => [B.ext('Encoder', 'Base64 and hashes', [
        B.fn('ToBase64', 'String', '', [['text', 'String']], [
          B.ret(B.rawE('android.util.Base64.encodeToString(String.valueOf(text).getBytes(java.nio.charset.Charset.forName("UTF-8")), android.util.Base64.NO_WRAP)')),
        ]),
        B.fn('FromBase64', 'String', '', [['text', 'String']], [
          B.tryc([
            B.ret(B.rawE('new String(android.util.Base64.decode(text, android.util.Base64.NO_WRAP), java.nio.charset.Charset.forName("UTF-8"))')),
          ], 'Exception', 'e', [B.err('FromBase64', 'Invalid Base64 text'), B.ret('')]),
        ]),
        B.fn('Sha256', 'String', 'Hex SHA-256 hash', [['text', 'String']], [
          B.tryc([
            B.rawS('byte[] hash = java.security.MessageDigest.getInstance("SHA-256").digest(String.valueOf(text).getBytes(java.nio.charset.Charset.forName("UTF-8")));'),
            B.decl('out', 'String', ''),
            B.rawS('for (byte value : hash) out += String.format("%02x", value);'),
            B.ret(B.get('out')),
          ], 'Exception', 'e', [B.err('Sha256', B.onE(B.get('e'), 'getMessage')), B.ret('')]),
        ]),
      ])],
    },
    {
      id: 'switch', cat: 'text', icon: 'calendar_month',
      title: T('Escolha com switch', 'Choice with switch', 'Elección con switch'),
      desc: T('Converte o número do dia no nome do dia.', 'Turns a day number into the day name.', 'Convierte el número del día en su nombre.'),
      name: 'DayNames',
      build: (B) => [B.ext('DayNames', 'Day of week names', [
        B.fn('DayName', 'String', '1 = Sunday ... 7 = Saturday', [['day', 'int']], [
          B.sw(B.get('day'), [
            B.cas(1, [B.ret('Sunday')]), B.cas(2, [B.ret('Monday')]), B.cas(3, [B.ret('Tuesday')]),
            B.cas(4, [B.ret('Wednesday')]), B.cas(5, [B.ret('Thursday')]), B.cas(6, [B.ret('Friday')]),
            B.cas(7, [B.ret('Saturday')]), B.cas('default', [B.ret('')]),
          ]),
        ]),
        B.fn('IsWeekend', 'boolean', '', [['day', 'int']], [B.ret(B.or(B.cmp(B.get('day'), 'EQ', 1), B.cmp(B.get('day'), 'EQ', 7)))]),
      ])],
    },
    {
      id: 'list-stats', cat: 'lists', icon: 'bar_chart',
      title: T('Estatística de listas', 'List statistics', 'Estadística de listas'),
      desc: T('Soma, média, maior e menor valor de uma lista do App Inventor.', 'Sum, average, largest and smallest value of an App Inventor list.', 'Suma, media, mayor y menor valor de una lista de App Inventor.'),
      name: 'ListStats',
      build: (B) => [B.ext('ListStats', 'Statistics for number lists', [
        B.fn('Sum', 'double', '', [['numbers', 'YailList']], [
          B.decl('total', 'double', 0),
          B.each('value', 'double', 'yail', B.get('numbers'), [B.chg('total', '+=', B.get('value'))]),
          B.ret(B.get('total')),
        ]),
        B.fn('Average', 'double', '', [['numbers', 'YailList']], [
          B.iff([[B.cmp(B.onE(B.get('numbers'), 'size'), 'EQ', 0), [B.ret(0)]]]),
          B.ret(B.div(B.callE('Sum', B.get('numbers')), B.onE(B.get('numbers'), 'size'))),
        ]),
        B.fn('Largest', 'double', '', [['numbers', 'YailList']], [
          B.decl('best', 'double', B.rawE('Double.NEGATIVE_INFINITY')),
          B.each('value', 'double', 'yail', B.get('numbers'), [B.set('best', B.minmax('max', B.get('best'), B.get('value')))]),
          B.ret(B.get('best')),
        ]),
        B.fn('Smallest', 'double', '', [['numbers', 'YailList']], [
          B.decl('best', 'double', B.rawE('Double.POSITIVE_INFINITY')),
          B.each('value', 'double', 'yail', B.get('numbers'), [B.set('best', B.minmax('min', B.get('best'), B.get('value')))]),
          B.ret(B.get('best')),
        ]),
      ])],
    },
    {
      id: 'list-tools', cat: 'lists', icon: 'sort',
      title: T('Ordenar e juntar listas', 'Sort and join lists', 'Ordenar y unir listas'),
      desc: T('Ordena, embaralha, junta em texto e divide texto em lista.', 'Sorts, shuffles, joins into text and splits text into a list.', 'Ordena, mezcla, une en texto y divide texto en lista.'),
      name: 'ListTools',
      build: (B) => [B.ext('ListTools', 'List helpers', [
        B.fn('Sort', 'YailList', 'Numbers by value, text alphabetically', [['items', 'YailList'], ['descending', 'boolean']], [
          B.decl('copy', 'List<Object>', B.fromYail(B.get('items'))),
          B.iff([[B.get('descending'), [B.lsort(B.get('copy'), 'DESC')]]], [B.lsort(B.get('copy'), 'ASC')]),
          B.ret(B.toYail(B.get('copy'))),
        ]),
        B.fn('Shuffle', 'YailList', '', [['items', 'YailList']], [
          B.decl('copy', 'List<Object>', B.fromYail(B.get('items'))),
          B.rawS('java.util.Collections.shuffle(copy);'),
          B.ret(B.toYail(B.get('copy'))),
        ]),
        B.fn('Join', 'String', '', [['items', 'YailList'], ['separator', 'String']], [B.ret(B.ljoin(B.fromYail(B.get('items')), B.get('separator')))]),
        B.fn('Split', 'YailList', '', [['text', 'String'], ['separator', 'String']], [B.ret(B.toYail(B.tsplit(B.get('text'), B.get('separator'))))]),
        B.fn('RandomItem', 'Object', 'Empty text when the list is empty', [['items', 'YailList']], [
          B.decl('copy', 'List<Object>', B.fromYail(B.get('items'))),
          B.iff([[B.linfo('isEmpty', B.get('copy')), [B.ret('')]]]),
          B.ret(B.lget(B.get('copy'), B.rnd(0, B.sub(B.linfo('size', B.get('copy')), 1)))),
        ]),
      ])],
    },
    {
      id: 'word-frequency', cat: 'lists', icon: 'dictionary',
      title: T('Frequência de palavras', 'Word frequency', 'Frecuencia de palabras'),
      desc: T('Monta um dicionário com quantas vezes cada palavra aparece.', 'Builds a dictionary with how many times each word appears.', 'Crea un diccionario con cuántas veces aparece cada palabra.'),
      name: 'WordFrequency',
      build: (B) => [B.ext('WordFrequency', 'Counts each word', [
        B.fn('Count', 'YailDictionary', '', [['text', 'String']], [
          B.decl('counts', 'YailDictionary', B.dnew()),
          B.each('word', 'String', 'list', B.tsplit(B.ttr('lower', B.get('text')), ' '), [
            B.iff([[B.not(B.tempty(B.get('word'))), [
              B.dput(B.get('counts'), B.get('word'), B.cast(B.add(B.toNum(B.dget(B.get('counts'), B.get('word'), 0)), 1), 'int')),
            ]]]),
          ]),
          B.ret(B.get('counts')),
        ]),
        B.fn('Keys', 'YailList', 'All keys of a dictionary', [['dictionary', 'YailDictionary']], [B.ret(B.toYail(B.dinfo('keys', B.get('dictionary'))))]),
        B.fn('HasKey', 'boolean', '', [['dictionary', 'YailDictionary'], ['key', 'String']], [B.ret(B.dhas(B.get('dictionary'), B.get('key')))]),
      ])],
    },
    {
      id: 'shopping-cart', cat: 'lists', icon: 'shopping_cart',
      title: T('Carrinho de compras', 'Shopping cart', 'Carrito de compras'),
      desc: T('Guarda itens e preços num dicionário e calcula o total.', 'Keeps items and prices in a dictionary and works out the total.', 'Guarda artículos y precios en un diccionario y calcula el total.'),
      name: 'ShoppingCart',
      build: (B) => [B.ext('ShoppingCart', 'A small shopping cart', [
        B.field('private final', 'items', 'YailDictionary', B.dnew()),
        B.fn('AddItem', 'void', 'Adds or replaces an item', [['name', 'String'], ['price', 'double']], [
          B.dput(B.get('items'), B.get('name'), B.get('price')),
          B.fire('CartChanged', B.onE(B.get('items'), 'size')),
        ]),
        B.fn('RemoveItem', 'void', '', [['name', 'String']], [
          B.drem(B.get('items'), B.get('name')),
          B.fire('CartChanged', B.onE(B.get('items'), 'size')),
        ]),
        B.fn('Total', 'double', '', [], [
          B.decl('total', 'double', 0),
          B.each('price', 'double', 'list', B.dinfo('values', B.get('items')), [B.chg('total', '+=', B.get('price'))]),
          B.ret(B.get('total')),
        ]),
        B.fn('Items', 'YailDictionary', '', [], [B.ret(B.get('items'))]),
        B.ev('CartChanged', 'Fired after any change.', [['itemCount', 'int']]),
      ])],
    },
    {
      id: 'toast', cat: 'device', icon: 'chat_bubble',
      title: T('Mensagem rápida (Toast)', 'Quick message (Toast)', 'Mensaje rápido (Toast)'),
      desc: T('Mostra um aviso curto ou longo na tela.', 'Shows a short or long notice on screen.', 'Muestra un aviso corto o largo en pantalla.'),
      name: 'QuickToast',
      build: (B) => [B.ext('QuickToast', 'Shows toast messages', [
        B.fn('ShowShort', 'void', '', [['message', 'String']], [B.toast(B.get('message'), 'SHORT')]),
        B.fn('ShowLong', 'void', '', [['message', 'String']], [B.toast(B.get('message'), 'LONG')]),
        B.fn('ShowAndLog', 'void', 'Toast and Logcat', [['message', 'String']], [B.toast(B.get('message')), B.log(B.get('message'), 'QuickToast')]),
      ])],
    },
    {
      id: 'vibrate', cat: 'device', icon: 'vibration',
      title: T('Vibrar', 'Vibrate', 'Vibrar'),
      desc: T('Vibra o aparelho por alguns milissegundos (permissão VIBRATE).', 'Vibrates the phone for some milliseconds (VIBRATE permission).', 'Hace vibrar el teléfono (permiso VIBRATE).'),
      name: 'Haptics',
      permissions: ['android.permission.VIBRATE'],
      build: (B) => [B.ext('Haptics', 'Vibration', [
        B.fn('Vibrate', 'void', '', [['milliseconds', 'int']], [B.vib(B.get('milliseconds'))]),
        B.fn('Pulse', 'void', 'Three short pulses', [], [
          B.vib(150), B.delay(300, [B.vib(150)]), B.delay(600, [B.vib(150)]),
        ]),
      ])],
    },
    {
      id: 'clipboard', cat: 'device', icon: 'content_paste',
      title: T('Área de transferência', 'Clipboard', 'Portapapeles'),
      desc: T('Copia e cola texto.', 'Copies and pastes text.', 'Copia y pega texto.'),
      name: 'Clipboard',
      build: (B) => [B.ext('Clipboard', 'Copy and paste', [
        B.fn('Copy', 'void', '', [['text', 'String']], [B.clip(B.get('text')), B.toast('Copied')]),
        B.fn('Paste', 'String', '', [], [B.ret(B.clipGet())]),
      ])],
    },
    {
      id: 'device-info', cat: 'device', icon: 'perm_device_information',
      title: T('Informações do aparelho', 'Device information', 'Información del dispositivo'),
      desc: T('Modelo, fabricante, versão do Android e idioma.', 'Model, manufacturer, Android version and language.', 'Modelo, fabricante, versión de Android e idioma.'),
      name: 'DeviceInfo',
      build: (B) => [B.ext('DeviceInfo', 'Information about the phone', [
        B.getter('Model', 'String', '', [], B.dev('Build.MODEL')),
        B.getter('Manufacturer', 'String', '', [], B.dev('Build.MANUFACTURER')),
        B.getter('AndroidVersion', 'String', '', [], B.dev('Build.VERSION.RELEASE')),
        B.getter('ApiLevel', 'int', '', [], B.dev('Build.VERSION.SDK_INT')),
        B.getter('Language', 'String', '', [], B.dev('Locale.getDefault().getLanguage()')),
        B.fn('Summary', 'String', '', [], [B.ret(B.join(B.dev('Build.MANUFACTURER'), ' ', B.dev('Build.MODEL'), ', Android ', B.dev('Build.VERSION.RELEASE')))]),
      ])],
    },
    {
      id: 'share', cat: 'device', icon: 'share',
      title: T('Compartilhar e abrir links', 'Share and open links', 'Compartir y abrir enlaces'),
      desc: T('Abre o menu de compartilhar e o navegador.', 'Opens the share sheet and the browser.', 'Abre el menú de compartir y el navegador.'),
      name: 'Sharer',
      build: (B) => [B.ext('Sharer', 'Share text and open pages', [
        B.fn('ShareText', 'void', '', [['text', 'String']], [B.share(B.get('text'), 'Share with')]),
        B.fn('OpenUrl', 'void', '', [['url', 'String']], [
          B.iff([[B.not(B.tchk(B.get('url'), 'startsWith', 'http')), [B.set('url', B.join('https://', B.get('url')))]]]),
          B.url(B.get('url')),
        ]),
      ])],
    },
    {
      id: 'screen', cat: 'device', icon: 'light_mode',
      title: T('Tela sempre ligada', 'Keep screen on', 'Pantalla siempre encendida'),
      desc: T('Usa Java direto para manter a tela acesa.', 'Uses plain Java to keep the screen awake.', 'Usa Java directo para mantener la pantalla encendida.'),
      name: 'ScreenAwake',
      build: (B) => [B.ext('ScreenAwake', 'Keeps the screen on', [
        B.fn('KeepScreenOn', 'void', '', [['enabled', 'boolean']], [
          B.iff([[B.get('enabled'), [B.rawS('form.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);')]]],
            [B.rawS('form.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);')]),
        ]),
        B.fn('SetBrightness', 'void', '0 to 1, only for this screen', [['level', 'double']], [
          B.rawS('android.view.WindowManager.LayoutParams params = form.getWindow().getAttributes();'),
          B.rawS('params.screenBrightness = (float) Math.max(0.01, Math.min(1, level));'),
          B.rawS('form.getWindow().setAttributes(params);'),
        ]),
      ])],
    },
    {
      id: 'storage', cat: 'device', icon: 'save',
      title: T('Guardar dados', 'Store data', 'Guardar datos'),
      desc: T('Salva e lê valores que continuam depois de fechar o app.', 'Saves and reads values that remain after the app closes.', 'Guarda y lee valores que siguen al cerrar la app.'),
      name: 'Storage',
      build: (B) => [B.ext('Storage', 'Simple key/value storage', [
        B.fn('Save', 'void', '', [['key', 'String'], ['value', 'String']], [B.psave(B.get('key'), B.get('value'))]),
        B.fn('Load', 'String', '', [['key', 'String'], ['fallback', 'String']], [B.ret(B.pload(B.get('key'), B.get('fallback')))]),
        B.fn('LaunchCount', 'int', 'Counts how many times it was called, across sessions', [], [
          B.decl('count', 'int', B.add(B.cast(B.pload('launches', '0'), 'parseInt'), 1)),
          B.psave('launches', B.tstr(B.get('count'))),
          B.ret(B.get('count')),
        ]),
      ])],
    },
    {
      id: 'colors', cat: 'device', icon: 'palette',
      title: T('Cores', 'Colors', 'Colores'),
      desc: T('Cria cores, separa os canais e converte para hexadecimal.', 'Builds colors, splits channels and converts to hex.', 'Crea colores, separa canales y convierte a hexadecimal.'),
      name: 'Colors',
      build: (B) => [B.ext('Colors', 'Color helpers', [
        B.prop('Accent', 'color', '2196F3', 'A color set in the Designer.', { category: 'APPEARANCE' }),
        B.fn('MakeColor', 'int', '', [['red', 'int'], ['green', 'int'], ['blue', 'int']], [B.ret(B.crgb(255, B.get('red'), B.get('green'), B.get('blue')))]),
        B.fn('FromHex', 'int', 'Like #FF5722', [['hex', 'String']], [B.ret(B.chex(B.get('hex')))]),
        B.fn('ToHex', 'String', '', [['color', 'int']], [B.ret(B.c2hex(B.get('color')))]),
        B.fn('Red', 'int', '', [['color', 'int']], [B.ret(B.cpart('red', B.get('color')))]),
        B.fn('Darker', 'int', 'Half as bright', [['color', 'int']], [
          B.ret(B.crgb(B.cpart('alpha', B.get('color')), B.div(B.cpart('red', B.get('color')), 2),
            B.div(B.cpart('green', B.get('color')), 2), B.div(B.cpart('blue', B.get('color')), 2))),
        ]),
        B.fn('AccentColor', 'int', 'Returns Accent', [], [B.ret(B.pget('Accent'))]),
      ])],
    },
    {
      id: 'datetime', cat: 'time', icon: 'event',
      title: T('Data e hora', 'Date and time', 'Fecha y hora'),
      desc: T('Hora atual, datas formatadas e diferença em dias.', 'Current time, formatted dates and days between dates.', 'Hora actual, fechas con formato y días entre fechas.'),
      name: 'DateTime',
      build: (B) => [B.ext('DateTime', 'Dates and times', [
        B.fn('Now', 'long', 'Milliseconds since 1970', [], [B.ret(B.now())]),
        B.fn('Today', 'String', '', [], [B.ret(B.datef(B.now(), 'dd/MM/yyyy'))]),
        B.fn('Format', 'String', 'Pattern like dd/MM/yyyy HH:mm', [['millis', 'long'], ['pattern', 'String']], [B.ret(B.datef(B.get('millis'), B.get('pattern')))]),
        B.fn('DaysBetween', 'int', '', [['startMillis', 'long'], ['endMillis', 'long']], [
          B.ret(B.cast(B.div(B.sub(B.get('endMillis'), B.get('startMillis')), 86400000), 'int')),
        ]),
      ])],
    },
    {
      id: 'timer', cat: 'time', icon: 'timer',
      title: T('Temporizador', 'Timer', 'Temporizador'),
      desc: T('Espera um tempo e dispara um evento, sem travar a tela.', 'Waits some time and fires an event without freezing the screen.', 'Espera un tiempo y dispara un evento sin congelar la pantalla.'),
      name: 'SimpleTimer',
      build: (B) => [B.ext('SimpleTimer', 'One-shot timer', [
        B.fn('Start', 'void', 'Fires Finished after the given milliseconds', [['milliseconds', 'int'], ['tag', 'String']], [
          B.delay(B.get('milliseconds'), [B.fire('Finished', B.get('tag'))]),
        ]),
        B.ev('Finished', 'The time is up.', [['tag', 'String']]),
      ])],
    },
    {
      id: 'stopwatch', cat: 'time', icon: 'avg_pace',
      title: T('Cronômetro', 'Stopwatch', 'Cronómetro'),
      desc: T('Campos privados guardam o início e a pausa.', 'Private fields keep the start and pause times.', 'Campos privados guardan el inicio y la pausa.'),
      name: 'Stopwatch',
      build: (B) => [B.ext('Stopwatch', 'Measures elapsed time', [
        B.field('private', 'startedAt', 'long', 0),
        B.field('private', 'elapsed', 'long', 0),
        B.field('private', 'running', 'boolean', false),
        B.fn('Start', 'void', '', [], [
          B.iff([[B.not(B.get('running')), [B.set('startedAt', B.now()), B.set('running', true)]]]),
        ]),
        B.fn('Stop', 'void', '', [], [
          B.iff([[B.get('running'), [B.chg('elapsed', '+=', B.sub(B.now(), B.get('startedAt'))), B.set('running', false)]]]),
        ]),
        B.fn('Reset', 'void', '', [], [B.set('elapsed', 0), B.set('running', false)]),
        B.getter('ElapsedMillis', 'long', '', [], B.tern(B.get('running'), B.add(B.get('elapsed'), B.sub(B.now(), B.get('startedAt'))), B.get('elapsed'))),
        B.getter('Running', 'boolean', '', [], B.get('running')),
      ])],
    },
    {
      id: 'background', cat: 'time', icon: 'sync',
      title: T('Tarefa em segundo plano', 'Background task', 'Tarea en segundo plano'),
      desc: T('Faz uma conta longa fora da tela e volta com um evento.', 'Runs a long calculation off the screen and comes back with an event.', 'Hace un cálculo largo fuera de la pantalla y vuelve con un evento.'),
      name: 'BackgroundSum',
      build: (B) => [B.ext('BackgroundSum', 'Background work', [
        B.fn('SumUpTo', 'void', 'Adds 1 + 2 + ... + n without freezing the app', [['n', 'int']], [
          B.bg([
            B.decl('total', 'long', 0),
            B.forr('i', 1, B.get('n'), 1, [B.chg('total', '+=', B.get('i'))]),
            B.decl('result', 'long', B.get('total')),
            B.ui([B.fire('Finished', B.get('result'))]),
          ]),
        ]),
        B.ev('Finished', 'The sum is ready.', [['result', 'long']]),
      ])],
    },
    {
      id: 'lifecycle', cat: 'time', icon: 'autorenew',
      title: T('Ciclo de vida do app', 'App lifecycle', 'Ciclo de vida de la app'),
      desc: T('Avisa quando o app é pausado e retomado.', 'Reports when the app is paused and resumed.', 'Avisa cuando la app se pausa y se reanuda.'),
      name: 'AppState',
      build: (B) => [B.ext('AppState', 'Lifecycle events', [
        B.field('private', 'pausedAt', 'long', 0),
        B.life('Pause', [B.set('pausedAt', B.now()), B.fire('Paused')]),
        B.life('Resume', [B.iff([[B.cmp(B.get('pausedAt'), 'GT', 0), [B.fire('Resumed', B.sub(B.now(), B.get('pausedAt')))]]])]),
        B.ev('Paused', 'The app went to the background.', []),
        B.ev('Resumed', 'The app came back.', [['awayMillis', 'long']]),
      ])],
    },
    {
      id: 'http', cat: 'web', icon: 'cloud_download',
      title: T('Baixar texto da internet', 'Download text from the web', 'Descargar texto de internet'),
      desc: T('Faz um GET em segundo plano, com tratamento de erro (permissão INTERNET).', 'Does a GET in the background with error handling (INTERNET permission).', 'Hace un GET en segundo plano con manejo de errores (permiso INTERNET).'),
      name: 'WebText',
      permissions: ['android.permission.INTERNET'],
      build: (B) => [B.ext('WebText', 'Simple HTTP GET', [
        B.fn('Get', 'void', 'Downloads the page and fires GotText or Failed', [['url', 'String']], [
          B.bg([
            B.tryc([
              B.decl('body', 'String', B.http(B.get('url'))),
              B.ui([B.fire('GotText', B.get('body'))]),
            ], 'IOException', 'e', [
              B.decl('message', 'String', B.tstr(B.onE(B.get('e'), 'getMessage'))),
              B.ui([B.fire('Failed', B.get('message'))]),
            ]),
          ]),
        ]),
        B.ev('GotText', 'The download finished.', [['text', 'String']]),
        B.ev('Failed', 'The download failed.', [['message', 'String']]),
      ])],
    },
    {
      id: 'json', cat: 'web', icon: 'data_object',
      title: T('Ler JSON', 'Read JSON', 'Leer JSON'),
      desc: T('Pega um valor de um texto JSON com try/catch.', 'Gets a value from JSON text with try/catch.', 'Obtiene un valor de un texto JSON con try/catch.'),
      name: 'JsonReader',
      build: (B) => [B.ext('JsonReader', 'Reads JSON objects', [
        B.fn('GetValue', 'String', 'Value of key, or empty text', [['json', 'String'], ['key', 'String']], [
          B.tryc([B.ret(B.tstr(B.jget(B.get('json'), B.get('key'))))], 'JSONException', 'e', [
            B.err('GetValue', 'Invalid JSON'), B.ret(''),
          ]),
        ]),
        B.fn('IsValid', 'boolean', '', [['json', 'String']], [
          B.tryc([B.rawS('new org.json.JSONObject(json);'), B.ret(true)], 'JSONException', 'e', [B.ret(false)]),
        ]),
      ])],
    },
    {
      id: 'weather', cat: 'web', icon: 'partly_cloudy_day',
      title: T('Clima pela internet', 'Weather from the web', 'Clima por internet'),
      desc: T('Junta HTTP e JSON: busca a temperatura atual na API Open-Meteo.', 'Combines HTTP and JSON: gets the current temperature from the Open-Meteo API.', 'Une HTTP y JSON: obtiene la temperatura actual de la API Open-Meteo.'),
      name: 'Weather',
      permissions: ['android.permission.INTERNET'],
      build: (B) => [B.ext('Weather', 'Current temperature from Open-Meteo', [
        B.fn('GetTemperature', 'void', '', [['latitude', 'double'], ['longitude', 'double']], [
          B.decl('url', 'String', B.join('https://api.open-meteo.com/v1/forecast?current_weather=true&latitude=', B.get('latitude'), '&longitude=', B.get('longitude'))),
          B.bg([
            B.tryc([
              B.decl('body', 'String', B.http(B.get('url'))),
              B.decl('current', 'String', B.tstr(B.jget(B.get('body'), 'current_weather'))),
              B.decl('temperature', 'double', B.toNum(B.jget(B.get('current'), 'temperature'))),
              B.ui([B.fire('GotTemperature', B.get('temperature'))]),
            ], 'Exception', 'e', [
              B.decl('message', 'String', B.tstr(B.onE(B.get('e'), 'getMessage'))),
              B.ui([B.err('GetTemperature', B.get('message'))]),
            ]),
          ]),
        ]),
        B.ev('GotTemperature', 'Temperature in Celsius.', [['celsius', 'double']]),
      ])],
    },
    {
      id: 'uuid', cat: 'web', icon: 'fingerprint',
      title: T('Identificadores únicos', 'Unique identifiers', 'Identificadores únicos'),
      desc: T('Gera UUIDs e códigos curtos.', 'Generates UUIDs and short codes.', 'Genera UUIDs y códigos cortos.'),
      name: 'Identifiers',
      build: (B) => [B.ext('Identifiers', 'IDs and codes', [
        B.fn('NewUuid', 'String', '', [], [B.ret(B.rawE('java.util.UUID.randomUUID().toString()'))]),
        B.fn('ShortCode', 'String', 'First characters of a UUID, uppercase', [['length', 'int']], [
          B.decl('id', 'String', B.trep(B.callE('NewUuid'), '-', '')),
          B.ret(B.ttr('upper', B.tsub(B.get('id'), 0, B.minmax('min', B.get('length'), 32)))),
        ]),
      ])],
    },
    {
      id: 'helper-class', cat: 'advanced', icon: 'account_tree',
      title: T('Classe auxiliar', 'Helper class', 'Clase auxiliar'),
      desc: T('Uma segunda classe Java (Point) usada pela extensão.', 'A second Java class (Point) used by the extension.', 'Una segunda clase Java (Point) usada por la extensión.'),
      name: 'Distance',
      build: (B) => [
        B.ext('Distance', 'Distance between points', [
          B.fn('Between', 'double', '', [['x1', 'double'], ['y1', 'double'], ['x2', 'double'], ['y2', 'double']], [
            B.declC('a', 'Point', B.nnew('Point', B.get('x1'), B.get('y1'))),
            B.declC('b', 'Point', B.nnew('Point', B.get('x2'), B.get('y2'))),
            B.ret(B.onE(B.get('a'), 'distanceTo', B.get('b'))),
          ]),
        ]),
        B.cls('Point', [
          B.field('private final', 'x', 'double'),
          B.field('private final', 'y', 'double'),
          B.jctor('Point', [['px', 'double'], ['py', 'double']], [B.set('x', B.get('px')), B.set('y', B.get('py'))]),
          B.method('public', 'distanceTo', 'double', [['other', 'Object']], [
            B.declC('p', 'Point', B.as(B.get('other'), 'Point')),
            B.ret(B.single('ROOT', B.add(B.pow(B.sub(B.get('x'), B.mem(B.get('p'), 'x')), 2), B.pow(B.sub(B.get('y'), B.mem(B.get('p'), 'y')), 2)))),
          ]),
        ]),
      ],
    },
    {
      id: 'errors', cat: 'advanced', icon: 'error',
      title: T('Relatar erros', 'Report errors', 'Informar errores'),
      desc: T('Usa o evento Screen.ErrorOccurred, como os componentes oficiais.', 'Uses the Screen.ErrorOccurred event, like the built-in components.', 'Usa el evento Screen.ErrorOccurred, como los componentes oficiales.'),
      name: 'AgeChecker',
      build: (B) => [B.ext('AgeChecker', 'Validates ages', [
        B.fn('CheckAge', 'boolean', 'Reports an error for values out of range', [['age', 'int']], [
          B.iff([[B.or(B.cmp(B.get('age'), 'LT', 0), B.cmp(B.get('age'), 'GT', 130)), [
            B.err('CheckAge', B.join('Invalid age: ', B.get('age'))), B.ret(false),
          ]]]),
          B.ret(true),
        ]),
        B.fn('IsAdult', 'boolean', '', [['age', 'int']], [B.ret(B.and(B.callE('CheckAge', B.get('age')), B.cmp(B.get('age'), 'GTE', 18)))]),
        B.fn('Strict', 'int', 'Throws an error that stops the block', [['age', 'int']], [
          B.iff([[B.cmp(B.get('age'), 'LT', 0), [B.throwE('Age cannot be negative')]]]),
          B.ret(B.get('age')),
        ]),
      ])],
    },
    {
      id: 'methods', cat: 'advanced', icon: 'build',
      title: T('Métodos privados', 'Private methods', 'Métodos privados'),
      desc: T('Separa a lógica em métodos internos que o App Inventor não vê.', 'Splits logic into internal methods that App Inventor does not see.', 'Divide la lógica en métodos internos que App Inventor no ve.'),
      name: 'Grades',
      build: (B) => [B.ext('Grades', 'School grades', [
        B.method('private', 'clamp', 'double', [['value', 'double']], [B.ret(B.minmax('max', 0, B.minmax('min', 10, B.get('value'))))]),
        B.fn('FinalGrade', 'double', 'Average of two grades from 0 to 10', [['first', 'double'], ['second', 'double']], [
          B.ret(B.div(B.add(B.callE('clamp', B.get('first')), B.callE('clamp', B.get('second'))), 2)),
        ]),
        B.fn('Passed', 'boolean', '', [['first', 'double'], ['second', 'double'], ['minimum', 'double']], [
          B.ret(B.cmp(B.callE('FinalGrade', B.get('first'), B.get('second')), 'GTE', B.get('minimum'))),
        ]),
      ])],
    },
    {
      id: 'component', cat: 'advanced', icon: 'widgets',
      title: T('Mexer em componentes', 'Work with components', 'Trabajar con componentes'),
      desc: T('Recebe um componente visível e muda a cor de fundo dele.', 'Takes a visible component and changes its background color.', 'Recibe un componente visible y cambia su color de fondo.'),
      name: 'ViewTools',
      build: (B) => [B.ext('ViewTools', 'Changes Android views', [
        B.fn('SetBackground', 'void', '', [['component', 'AndroidViewComponent'], ['color', 'int']], [
          B.on(B.onE(B.get('component'), 'getView'), 'setBackgroundColor', B.get('color')),
        ]),
        B.fn('SetRotation', 'void', 'Degrees', [['component', 'AndroidViewComponent'], ['degrees', 'double']], [
          B.on(B.onE(B.get('component'), 'getView'), 'setRotation', B.cast(B.get('degrees'), 'float')),
        ]),
        B.fn('SetAlpha', 'void', '0 to 1', [['component', 'AndroidViewComponent'], ['alpha', 'double']], [
          B.on(B.onE(B.get('component'), 'getView'), 'setAlpha', B.cast(B.get('alpha'), 'float')),
        ]),
      ])],
    },
  ];

  const byId = {};
  LIST.forEach((e) => { byId[e.id] = e; });

  function packageFor(e) {
    return 'com.example.' + e.name.toLowerCase();
  }

  /** Returns a project object ready for the app to load. */
  function project(id) {
    const e = byId[id];
    if (!e) return null;
    return {
      format: 'codecrafter-aix',
      version: 2,
      name: e.name,
      package: packageFor(e),
      versionName: '1.0.0',
      minSdk: 21,
      permissions: (e.permissions || []).slice(),
      deps: [],
      blocks: root.CCB.workspace(e.build(root.CCB)),
    };
  }

  root.CC_EXAMPLES = { CATEGORIES, LIST, project, packageFor };
})(typeof window !== 'undefined' ? window : globalThis);
