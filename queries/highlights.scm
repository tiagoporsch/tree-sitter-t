(comment) @comment
(integer) @number @constant.numeric
(string) @string
(type) @type
(identifier) @variable
(type (identifier) @type)
(function type_parameter: (identifier) @type)
(builtin name: _ @function.builtin)
[
  "else"
  "false"
  "fn"
  "if"
  "import"
  "null"
  "return"
  "true"
  "var"
] @keyword
