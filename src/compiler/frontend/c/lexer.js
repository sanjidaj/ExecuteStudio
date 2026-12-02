
const keywords = [
  'int', 'float', 'double', 'char', 'void',
  'if', 'else', 'while', 'for', 'do',
  'return', 'break', 'continue',
  'switch', 'case', 'default',
  'const', 'long', 'short', 'unsigned',
  'signed', 'struct'
]

const operators = [
  '==', '!=', '<=', '>=',
  '++', '--', '+=', '-=',
  '*=', '/=', '&&', '||',
  '+', '-', '*', '/', '%',
  '=', '<', '>', '!', '&', '|'
]

const punctuators = [';', ',',':', '(', ')', '{', '}', '[', ']']

const tokenizeC = (code) => {
  const tokens = []
  const errors = []

  let position = 0
  let line = 1
  let column = 1

  const addToken = (type, value, tokenLine, tokenColumn) => {
    tokens.push({
      type,
      value,
      line: tokenLine,
      column: tokenColumn
    })
  }

  const advance = () => {
    if (code[position] === '\n') {
      line++
      column = 1
    } else {
      column++
    }

    position++
  }

  while (position < code.length) {
    const char = code[position]

    // Ignore whitespace
    if (/\s/.test(char)) {
      advance()
      continue
    }

    const tokenLine = line
    const tokenColumn = column

    // Preprocessor directives
    if (char === '#') {
      let value = ''

      while (position < code.length && code[position] !== '\n') {
        value += code[position]
        advance()
      }

      addToken('PREPROCESSOR', value, tokenLine, tokenColumn)
      continue
    }

    // Single-line comments
    if (code.slice(position, position + 2) === '//') {
      let value = ''

      while (position < code.length && code[position] !== '\n') {
        value += code[position]
        advance()
      }

      addToken('COMMENT', value, tokenLine, tokenColumn)
      continue
    }

    // Multi-line comments
    if (code.slice(position, position + 2) === '/*') {
      let value = '/*'

      advance()
      advance()

      let closed = false

      while (position < code.length) {
        if (code.slice(position, position + 2) === '*/') {
          value += '*/'
          advance()
          advance()
          closed = true
          break
        }

        value += code[position]
        advance()
      }

      if (closed) {
        addToken('COMMENT', value, tokenLine, tokenColumn)
      } else {
        errors.push({
          message: 'Unterminated multi-line comment',
          line: tokenLine,
          column: tokenColumn
        })
      }

      continue
    }

    // Identifiers and keywords
    if (/[a-zA-Z_]/.test(char)) {
      let value = ''

      while (
        position < code.length &&
        /[a-zA-Z0-9_]/.test(code[position])
      ) {
        value += code[position]
        advance()
      }

      if (keywords.includes(value)) {
        addToken('KEYWORD', value, tokenLine, tokenColumn)
      } else if (['printf', 'scanf'].includes(value)) {
        addToken('BUILT_IN_FUNCTION', value, tokenLine, tokenColumn)
      } else {
        addToken('IDENTIFIER', value, tokenLine, tokenColumn)
      }

      continue
    }

    // Numbers
    if (/[0-9]/.test(char)) {
      let value = ''

      while (
        position < code.length &&
        /[0-9]/.test(code[position])
      ) {
        value += code[position]
        advance()
      }

      if (code[position] === '.' && /[0-9]/.test(code[position + 1])) {
        value += '.'
        advance()

        while (
          position < code.length &&
          /[0-9]/.test(code[position])
        ) {
          value += code[position]
          advance()
        }
      }

      addToken('NUMBER', value, tokenLine, tokenColumn)
      continue
    }

    // String literals
    if (char === '"') {
      let value = '"'
      advance()

      let closed = false

      while (position < code.length) {
        if (code[position] === '\\') {
          value += code[position]
          advance()

          if (position < code.length) {
            value += code[position]
            advance()
          }

          continue
        }

        if (code[position] === '"') {
          value += '"'
          advance()
          closed = true
          break
        }

        if (code[position] === '\n') break

        value += code[position]
        advance()
      }

      if (closed) {
        addToken('STRING', value, tokenLine, tokenColumn)
      } else {
        errors.push({
          message: 'Unterminated string literal',
          line: tokenLine,
          column: tokenColumn
        })
      }

      continue
    }

    // Character literals
    if (char === "'") {
      let value = "'"
      advance()

      let closed = false

      while (position < code.length && code[position] !== '\n') {
        if (code[position] === '\\') {
          value += code[position]
          advance()

          if (position < code.length) {
            value += code[position]
            advance()
          }

          continue
        }

        if (code[position] === "'") {
          value += "'"
          advance()
          closed = true
          break
        }

        value += code[position]
        advance()
      }

      if (closed) {
        addToken('CHARACTER', value, tokenLine, tokenColumn)
      } else {
        errors.push({
          message: 'Unterminated character literal',
          line: tokenLine,
          column: tokenColumn
        })
      }

      continue
    }

    // Operators (check two-character operators first)
    const twoCharOperator = code.slice(position, position + 2)

    if (operators.includes(twoCharOperator)) {
      addToken('OPERATOR', twoCharOperator, tokenLine, tokenColumn)
      advance()
      advance()
      continue
    }

    if (operators.includes(char)) {
      addToken('OPERATOR', char, tokenLine, tokenColumn)
      advance()
      continue
    }

      // Punctuators
      if (punctuators.includes(char)) {
          addToken('PUNCTUATOR', char, tokenLine, tokenColumn)
          advance()
          continue
      }

    // Unknown character
    errors.push({
      message: `Invalid character: ${char}`,
      line: tokenLine,
      column: tokenColumn
    })

    advance()
  }

  return { tokens, errors }
}

export default tokenizeC
