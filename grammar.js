const comma = (rule) => seq(rule, repeat(seq(',', rule)));

export default grammar({
  name: "t",

  extras: $ => [/\s/, $.comment],
  word: $ => $.identifier,

  rules: {
    program: $ => repeat(choice(
      seq('import', $.string, ';'),
      $.function,
    )),

    function: $ => seq(
      'fn',
      $.identifier,
      optional(seq('<', comma(field('type_parameter', $.identifier)), '>')),
      '(',
      optional(comma(seq($.identifier, ':', $.type))),
      ')',
      optional(seq(':', $.type)),
      $.statement,
    ),

    type: $ => choice(
      seq('[', ']', $.type),
      seq('*', $.type),
      seq('?', $.type),
      $.identifier,
    ),

    statement: $ => choice(
      $._statement_block,
      $._statement_if,
      $._statement_while,
      seq('break', ';'),
      seq('continue', ';'),
      seq('return', optional($.expression), ';'),
      seq('var', $.identifier, ':', $.type, '=', $.expression, ';'),
      seq($.expression, '=', $.expression, ';'),
      seq($.expression, ';'),
    ),
    _statement_block: $ => seq('{', repeat($.statement), '}'),
    _statement_if: $ => seq(
      'if',
      '(',
      $.expression,
      ')',
      $._statement_block,
      optional(seq('else', choice($._statement_block, $._statement_if))),
    ),
    _statement_while: $ => seq('while', '(', $.expression, ')', $._statement_block),

    expression: $ => choice(
      seq('(', $.expression, ')'),

      'null',
      'false',
      'true',
      $.integer,
      $.string,
      $.identifier,
      $.builtin,

      prec(5, seq($.expression, choice(
        seq(optional(seq('.', '<', comma($.type), '>')), '(', optional(comma($.expression)), ')'),
        seq('[', $.expression, ']'),
        seq('.', '*'),
        '!',
        '?',
      ))),

      prec(4, seq(choice('-', '&'), $.expression)),

      prec.left(3, seq($.expression, choice('*', '/'), $.expression)),
      prec.left(2, seq($.expression, choice('+', '-'), $.expression)),
      prec.left(1, seq($.expression, choice('==', '!=', '<', '<=', '>', '>='), $.expression)),
    ),

    builtin: $ => choice(
      seq(field('name', seq('@', 'as')), '(', $.type, ',', $.expression, ')'),
      seq(field('name', seq('@', 'len')), '(', $.expression, ')'),
      seq(field('name', seq('@', 'sizeof')), '(', $.type, ')'),
      seq(field('name', seq('@', 'slice')), '(', $.type, ',', $.expression, ',', $.expression, ')'),
      seq(field('name', seq('@', 'syscall')), '(', comma($.expression), ')'),
    ),

    identifier: _ => token(/[A-Za-z_][A-Za-z0-9_]*/),
    string: _ => token(seq('"', repeat(choice(/[^"\\\n]/, /\\./)), '"')),
    integer: _ => token(/[0-9]+/),
    comment: _ => token(seq('//', /[^\n]*/)),
  },
});
