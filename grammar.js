// One or more `rule`, separated by commas.
const comma = (rule) => seq(rule, repeat(seq(',', rule)));

export default grammar({
  name: "t",

  extras: $ => [/\s/, $.comment],
  word: $ => $.identifier,

  rules: {
    program: $ => repeat(choice($.import, $.function)),

    import: $ => seq('import', $.string, ';'),

    function: $ => seq(
      'fn',
      $.identifier,
      '(',
      optional(comma($.parameter)),
      ')',
      optional(seq(':', $.type)),
      $.statement,
    ),

    parameter: $ => seq($.identifier, ':', $.type),

    type: $ => $._type,
    _type: $ => choice(
      seq('*', $._type),
      seq('[', ']', $._type),
      'i8', 'i16', 'i32', 'i64',
      'u8', 'u16', 'u32', 'u64',
    ),

    statement: $ => choice(
      seq('{', repeat($.statement), '}'),
      seq('return', optional($.expression), ';'),
      seq('var', $.identifier, ':', $.type, '=', $.expression, ';'),
      seq($.expression, '=', $.expression, ';'),
      seq($.expression, ';'),
    ),

    expression: $ => $._expression_additive,
    _expression_additive: $ => seq(
      $._expression_multiplicative,
      repeat(seq(
        choice('+', '-'),
        $._expression_multiplicative,
      )),
    ),
    _expression_multiplicative: $ => seq(
      $._expression_unary,
      repeat(seq(
        choice('*', '/'),
        $._expression_unary,
      )),
    ),
    _expression_unary: $ => choice(
      seq('-', $._expression_unary),
      seq('&', $._expression_unary),
      $._expression_postfix,
    ),
    _expression_postfix: $ => seq(
      $._expression_primary,
      repeat(choice(
        seq('.', '*'),
        seq('[', $.expression, ']'),
        seq('(', optional(comma($.expression)), ')'),
      )),
    ),
    _expression_primary: $ => choice(
      seq('(', $.expression, ')'),
      seq('@', $.identifier, '(', comma(choice($.type, $.expression)), ')'),
      $.identifier,
      $.string,
      $.integer,
    ),

    identifier: _ => token(/[A-Za-z_][A-Za-z0-9_]*/),
    string: _ => token(seq('"', repeat(choice(/[^"\\\n]/, /\\./)), '"')),
    integer: _ => token(/[0-9]+/),
    comment: _ => token(seq('//', /[^\n]*/)),
  },
});
