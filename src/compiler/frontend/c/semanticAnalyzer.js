
const analyzeSemantics = (ast) => {
  const errors = []
  const scopes = []

  // Create a new scope
  const enterScope = () => {
    scopes.push(new Map())
  }

  // Remove the current scope
  const exitScope = () => {
    scopes.pop()
  }

  // Find a variable's data type
  const getVariableType = (name) => {
    for (let i = scopes.length - 1; i >= 0; i--) {
      if (scopes[i].has(name)) {
        return scopes[i].get(name)
      }
    }

    return null
  }

  // Check whether two types are compatible
  const areTypesCompatible = (targetType, valueType) => {
    const numericTypes = ['int', 'float', 'double', 'char']

    if (targetType === valueType) {
      return true
    }

    // Allow numeric type conversions
    if (
      numericTypes.includes(targetType) &&
      numericTypes.includes(valueType)
    ) {
      return true
    }

    return false
  }

  // Determine the data type of an expression
  const getExpressionType = (node) => {
    if (!node) return null

    switch (node.type) {
      case 'NumberLiteral': {
        const value = String(node.value)

        return value.includes('.') ? 'float' : 'int'
      }

      case 'StringLiteral':
        return 'string'

      case 'CharacterLiteral':
        return 'char'

      case 'Identifier':
        return getVariableType(node.name)

      case 'UnaryExpression':
        return getExpressionType(node.argument)

      case 'BinaryExpression': {
        const leftType = getExpressionType(node.left)
        const rightType = getExpressionType(node.right)

        if (!leftType || !rightType) return null

        if (['==', '!=', '<', '>', '<=', '>=', '&&', '||'].includes(node.operator)) {
          return 'int'
        }

        return leftType
      }

      default:
        return null
    }
  }

  // Check expressions for undeclared variables
  const analyzeExpression = (node) => {
    if (!node) return

    switch (node.type) {
      case 'Identifier':
        if (!getVariableType(node.name)) {
          errors.push({
            message: `Variable '${node.name}' is not declared.`
          })
        }
        break

      case 'BinaryExpression':
        analyzeExpression(node.left)
        analyzeExpression(node.right)
        break

      case 'UnaryExpression':
        analyzeExpression(node.argument)
        break

      default:
        break
    }
  }

  // Declare a variable and check its initializer
  const declareVariable = (node) => {
    const currentScope = scopes[scopes.length - 1]

    if (currentScope.has(node.name)) {
      errors.push({
        message: `Variable '${node.name}' is already declared.`
      })
      return
    }

    analyzeExpression(node.initializer)

    if (node.initializer) {
      const valueType = getExpressionType(node.initializer)

      if (
        valueType &&
        !areTypesCompatible(node.dataType, valueType)
      ) {
        errors.push({
          message: `Cannot assign '${valueType}' to variable '${node.name}' of type '${node.dataType}'.`
        })
      }
    }

    currentScope.set(node.name, node.dataType)
  }

  // Analyze statements
  const analyzeStatement = (node) => {
    if (!node) return

    switch (node.type) {
      case 'VariableDeclaration':
        declareVariable(node)
        break

      case 'AssignmentExpression': {
        const variableType = getVariableType(node.name)

        if (!variableType) {
          errors.push({
            message: `Variable '${node.name}' is not declared.`
          })
        }

        analyzeExpression(node.value)

        const valueType = getExpressionType(node.value)

        if (
          variableType &&
          valueType &&
          !areTypesCompatible(variableType, valueType)
        ) {
          errors.push({
            message: `Cannot assign '${valueType}' to variable '${node.name}' of type '${variableType}'.`
          })
        }

        break
      }

      case 'UpdateExpression':
        if (!getVariableType(node.name)) {
          errors.push({
            message: `Variable '${node.name}' is not declared.`
          })
        }
        break

      case 'PrintStatement':
        node.arguments.forEach(analyzeExpression)
        break

      case 'ReturnStatement':
        analyzeExpression(node.value)
        break

      case 'IfStatement':
        analyzeExpression(node.condition)
        analyzeStatement(node.consequent)
        analyzeStatement(node.alternate)
        break

      case 'WhileStatement':
        analyzeExpression(node.condition)
        analyzeStatement(node.body)
        break

      case 'ForStatement':
        enterScope()

        analyzeStatement(node.initializer)
        analyzeExpression(node.condition)

        if (node.update?.type === 'AssignmentExpression' ||
            node.update?.type === 'UpdateExpression') {
          analyzeStatement(node.update)
        } else {
          analyzeExpression(node.update)
        }

        analyzeStatement(node.body)
        exitScope()
        break

      case 'BlockStatement':
        enterScope()
        node.body.forEach(analyzeStatement)
        exitScope()
        break

      default:
        break
    }
  }

  // Analyze the program
  if (ast?.type === 'Program') {
    ast.functions.forEach((func) => {
      enterScope()
      func.body.forEach(analyzeStatement)
      exitScope()
    })
  }

  return errors
}

export default analyzeSemantics
