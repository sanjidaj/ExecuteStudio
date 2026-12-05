
const createParser = (tokens) => {
  let position = 0
  const errors = []

  // ==============================
  // 1. TOKEN NAVIGATION
  // ==============================

  const currentToken = () => tokens[position] || null

  const advance = () => {
    if (position < tokens.length) {
      position++
    }
  }

  const check = (value) => {
    return currentToken()?.value === value
  }

  const match = (value) => {
    if (check(value)) {
      advance()
      return true
    }

    return false
  }

  const reportError = (message) => {
    const token = currentToken()

    errors.push({
      message,
      line: token?.line || 'EOF',
      column: token?.column || '-',
    })
  }

  const expect = (value, message) => {
    if (match(value)) return true

    reportError(message)
    return false
  }

  const isDataType = () => {
    return [
      'int', 'float', 'double',
      'char', 'void', 'long', 'short'
    ].includes(currentToken()?.value)
  }

  // ==============================
  // 2. EXPRESSIONS
  // ==============================

  // Primary expressions: numbers, identifiers, strings, parentheses
  const parsePrimary = () => {
    const token = currentToken()

    if (!token) {
      reportError('Expected an expression')
      return null
    }

    if (token.type === 'NUMBER') {
      advance()
      return {
        type: 'NumberLiteral',
        value: token.value,
      }
    }

    if (token.type === 'IDENTIFIER') {
      advance()
      return {
        type: 'Identifier',
        name: token.value,
      }
    }

    if (token.type === 'STRING') {
      advance()
      return {
        type: 'StringLiteral',
        value: token.value,
      }
    }

    if (token.type === 'CHARACTER') {
      advance()
      return {
        type: 'CharacterLiteral',
        value: token.value,
      }
    }

    if (match('(')) {
      const expression = parseExpression()
      expect(')', "Expected ')' after expression")
      return expression
    }

    reportError('Invalid expression')
    advance()
    return null
  }

  // Unary expressions: -a, !a
  const parseUnary = () => {
    if (check('!') || check('-') || check('+')) {
      const operator = currentToken().value
      advance()

      return {
        type: 'UnaryExpression',
        operator,
        argument: parseUnary(),
      }
    }

    return parsePrimary()
  }

  // Multiplication, division and remainder
  const parseMultiplication = () => {
    let left = parseUnary()

    while (check('*') || check('/') || check('%')) {
      const operator = currentToken().value
      advance()

      const right = parseUnary()

      left = {
        type: 'BinaryExpression',
        operator,
        left,
        right,
      }
    }

    return left
  }

  // Addition and subtraction
  const parseAddition = () => {
    let left = parseMultiplication()

    while (check('+') || check('-')) {
      const operator = currentToken().value
      advance()

      const right = parseMultiplication()

      left = {
        type: 'BinaryExpression',
        operator,
        left,
        right,
      }
    }

    return left
  }

  // Comparison operators
  const parseComparison = () => {
    let left = parseAddition()

    while (
      check('<') || check('>') ||
      check('<=') || check('>=')
    ) {
      const operator = currentToken().value
      advance()

      const right = parseAddition()

      left = {
        type: 'BinaryExpression',
        operator,
        left,
        right,
      }
    }

    return left
  }

  // Equality operators
  const parseEquality = () => {
    let left = parseComparison()

    while (check('==') || check('!=')) {
      const operator = currentToken().value
      advance()

      const right = parseComparison()

      left = {
        type: 'BinaryExpression',
        operator,
        left,
        right,
      }
    }

    return left
  }

  // Logical AND
  const parseLogicalAnd = () => {
    let left = parseEquality()

    while (match('&&')) {
      const right = parseEquality()

      left = {
        type: 'BinaryExpression',
        operator: '&&',
        left,
        right,
      }
    }

    return left
  }

  // Logical OR
  const parseLogicalOr = () => {
    let left = parseLogicalAnd()

    while (match('||')) {
      const right = parseLogicalAnd()

      left = {
        type: 'BinaryExpression',
        operator: '||',
        left,
        right,
      }
    }

    return left
  }

  const parseExpression = () => {
    return parseLogicalOr()
  }

  // ==============================
  // 3. VARIABLE DECLARATION
  // ==============================

  const parseVariableDeclaration = (consumeSemicolon = true) => {
    const dataType = currentToken().value
    advance()

    const variableName = currentToken()

    if (!variableName || variableName.type !== 'IDENTIFIER') {
      reportError('Expected a variable name')
      return null
    }

    advance()

    let initializer = null

    if (match('=')) {
      initializer = parseExpression()
    }

    if (consumeSemicolon) {
      expect(';', "Expected ';' after variable declaration")
    }

    return {
      type: 'VariableDeclaration',
      dataType,
      name: variableName.value,
      initializer,
    }
  }

  // ==============================
  // 4. ASSIGNMENT
  // ==============================

  const parseAssignment = (consumeSemicolon = true) => {
    const variableName = currentToken().value
    advance()

    const operator = currentToken().value
    advance()

    const value = parseExpression()

    if (consumeSemicolon) {
      expect(';', "Expected ';' after assignment")
    }

    return {
      type: 'AssignmentExpression',
      name: variableName,
      operator,
      value,
    }
  }

  // ==============================
  // 5. PRINT STATEMENT
  // ==============================

  const parsePrintStatement = () => {
    advance()

    expect('(', "Expected '(' after printf")

    const argumentsList = []

    if (!check(')')) {
      argumentsList.push(parseExpression())

      while (match(',')) {
        argumentsList.push(parseExpression())
      }
    }

    expect(')', "Expected ')' after printf arguments")
    expect(';', "Expected ';' after printf statement")

    return {
      type: 'PrintStatement',
      arguments: argumentsList,
    }
  }

  // ==============================
  // 6. RETURN STATEMENT
  // ==============================

  const parseReturnStatement = () => {
    advance()

    let value = null

    if (!check(';')) {
      value = parseExpression()
    }

    expect(';', "Expected ';' after return statement")

    return {
      type: 'ReturnStatement',
      value,
    }
  }

  // ==============================
  // 7. IF-ELSE STATEMENT
  // ==============================

  const parseIfStatement = () => {
    advance()

    expect('(', "Expected '(' after if")

    const condition = parseExpression()

    expect(')', "Expected ')' after if condition")

    const consequent = parseStatement()

    let alternate = null

    if (match('else')) {
      alternate = parseStatement()
    }

    return {
      type: 'IfStatement',
      condition,
      consequent,
      alternate,
    }
  }

  // ==============================
  // 8. WHILE LOOP
  // ==============================

  const parseWhileStatement = () => {
    advance()

    expect('(', "Expected '(' after while")

    const condition = parseExpression()

    expect(')', "Expected ')' after while condition")

    const body = parseStatement()

    return {
      type: 'WhileStatement',
      condition,
      body,
    }
  }

  // ==============================
  // 9. FOR LOOP
  // ==============================

  const parseForStatement = () => {
    advance()

    expect('(', "Expected '(' after for")

    let initializer = null

    if (!check(';')) {
      if (isDataType()) {
        initializer = parseVariableDeclaration()
      } else {
        initializer = parseAssignment()
      }
    } else {
      advance()
    }

    let condition = null

    if (!check(';')) {
      condition = parseExpression()
    }

    expect(';', "Expected ';' after for condition")

    let update = null

    if (!check(')')) {
      if (
        currentToken()?.type === 'IDENTIFIER' &&
        ['=', '+=', '-=', '*=', '/='].includes(tokens[position + 1]?.value)
      ) {
        update = parseAssignment(false)
      } else if (
        currentToken()?.type === 'IDENTIFIER' &&
        ['++', '--'].includes(tokens[position + 1]?.value)
      ) {
        const name = currentToken().value
        advance()

        const operator = currentToken().value
        advance()

        update = {
          type: 'UpdateExpression',
          name,
          operator,
        }
      } else {
        update = parseExpression()
      }
    }

    expect(')', "Expected ')' after for clauses")

    const body = parseStatement()

    return {
      type: 'ForStatement',
      initializer,
      condition,
      update,
      body,
    }
  }

  // ==============================
  // 10. BLOCK STATEMENT
  // ==============================

  const parseBlock = () => {
    expect('{', "Expected '{' before block")

    const body = []

    while (currentToken() && !check('}')) {
      const previousPosition = position
      const statement = parseStatement()

      if (statement) {
        body.push(statement)
      }

      if (position === previousPosition) {
        advance()
      }
    }

    expect('}', "Expected '}' after block")

    return {
      type: 'BlockStatement',
      body,
    }
  }

  // ==============================
  // 11. STATEMENT PARSER
  // ==============================

  const parseStatement = () => {
    if (!currentToken()) return null

    if (isDataType()) {
      return parseVariableDeclaration()
    }

    if (check('return')) {
      return parseReturnStatement()
    }

    if (check('printf')) {
      return parsePrintStatement()
    }

    if (check('if')) {
      return parseIfStatement()
    }

    if (check('while')) {
      return parseWhileStatement()
    }

    if (check('for')) {
      return parseForStatement()
    }

    if (check('{')) {
      return parseBlock()
    }

    if (
      currentToken()?.type === 'IDENTIFIER' &&
      ['=', '+=', '-=', '*=', '/='].includes(tokens[position + 1]?.value)
    ) {
      return parseAssignment()
    }

    if (
      currentToken()?.type === 'IDENTIFIER' &&
      ['++', '--'].includes(tokens[position + 1]?.value)
    ) {
      const name = currentToken().value
      advance()

      const operator = currentToken().value
      advance()

      expect(';', "Expected ';' after update")

      return {
        type: 'UpdateExpression',
        name,
        operator,
      }
    }

    reportError('Unexpected token in statement')
    advance()
    return null
  }

  // ==============================
  // 12. FUNCTION DECLARATION
  // ==============================

  const parseFunction = () => {
    if (!isDataType()) {
      reportError('Expected a function return type')
      return null
    }

    const returnType = currentToken().value
    advance()

    const functionName = currentToken()

    if (!functionName || functionName.type !== 'IDENTIFIER') {
      reportError('Expected a function name')
      return null
    }

    advance()

    if (!expect('(', "Expected '(' after function name")) {
      return null
    }

    if (!expect(')', "Expected ')' after function parameters")) {
      return null
    }

    if (!check('{')) {
      reportError("Expected '{' before function body")
      return null
    }

    const block = parseBlock()

    return {
      type: 'FunctionDeclaration',
      returnType,
      name: functionName.value,
      body: block.body,
    }
  }
 // Skip preprocessor directives and comments
const skipIgnoredTokens = () => {
  while (
    currentToken() &&
    ['PREPROCESSOR', 'COMMENT'].includes(currentToken().type)
  ) {
    advance()
  }
}
  // ==============================
  // 13. COMPLETE PROGRAM
  // ==============================

// Parse complete program
const parseProgram = () => {
  const functions = []

  skipIgnoredTokens()

  while (currentToken()) {
    const previousPosition = position
    const functionNode = parseFunction()

    if (functionNode) {
      functions.push(functionNode)
    }

    skipIgnoredTokens()

    // Prevent infinite loops
    if (position === previousPosition) {
      advance()
    }
  }

  return {
    type: 'Program',
    functions,
  }
}

  return {
    currentToken,
    advance,
    check,
    match,
    expect,
    reportError,
    parseExpression,
    parseStatement,
    parseFunction,
    parseProgram,
    errors,
  }
}

export default createParser
