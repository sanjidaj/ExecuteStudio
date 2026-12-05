
const generateIntermediateCode = (ast) => {
  const instructions = []

  let temporaryCount = 0
  let labelCount = 0

  // Generate temporary variable names
  const newTemporary = () => {
    temporaryCount++
    return `t${temporaryCount}`
  }

  // Generate labels for conditions and loops
  const newLabel = () => {
    labelCount++
    return `L${labelCount}`
  }

  // Generate code for expressions
  const generateExpression = (node) => {
    if (!node) return ''

    switch (node.type) {
      case 'NumberLiteral':
      case 'StringLiteral':
      case 'CharacterLiteral':
        return String(node.value)

      case 'Identifier':
        return node.name

      case 'UnaryExpression': {
        const argument = generateExpression(node.argument)
        const temp = newTemporary()

        instructions.push(
          `${temp} = ${node.operator}${argument}`
        )

        return temp
      }

      case 'BinaryExpression': {
        const left = generateExpression(node.left)
        const right = generateExpression(node.right)

        const temp = newTemporary()

        instructions.push(
          `${temp} = ${left} ${node.operator} ${right}`
        )

        return temp
      }

      default:
        return ''
    }
  }

  // Generate code for statements
  const generateStatement = (node) => {
    if (!node) return

    switch (node.type) {
      case 'VariableDeclaration': {
        if (node.initializer) {
          const value = generateExpression(node.initializer)

          instructions.push(
            `${node.name} = ${value}`
          )
        } else {
          instructions.push(
            `${node.name} = 0`
          )
        }

        break
      }

      case 'AssignmentExpression': {
        const value = generateExpression(node.value)

        if (node.operator === '=') {
          instructions.push(
            `${node.name} = ${value}`
          )
        } else {
          const operator = node.operator.slice(0, -1)

          instructions.push(
            `${node.name} = ${node.name} ${operator} ${value}`
          )
        }

        break
      }

      case 'UpdateExpression': {
        const operator = node.operator === '++' ? '+' : '-'

        instructions.push(
          `${node.name} = ${node.name} ${operator} 1`
        )

        break
      }

      case 'PrintStatement': {
        node.arguments.forEach((argument) => {
          const value = generateExpression(argument)

          instructions.push(`PRINT ${value}`)
        })

        break
      }

      case 'ReturnStatement': {
        const value = generateExpression(node.value)

        instructions.push(`RETURN ${value}`)

        break
      }

      case 'BlockStatement': {
        node.body.forEach(generateStatement)
        break
      }

      case 'IfStatement': {
        const condition = generateExpression(node.condition)

        const elseLabel = newLabel()
        const endLabel = newLabel()

        instructions.push(
          `IF_FALSE ${condition} GOTO ${elseLabel}`
        )

        generateStatement(node.consequent)

        if (node.alternate) {
          instructions.push(`GOTO ${endLabel}`)
          instructions.push(`${elseLabel}:`)

          generateStatement(node.alternate)

          instructions.push(`${endLabel}:`)
        } else {
          instructions.push(`${elseLabel}:`)
        }

        break
      }

      case 'WhileStatement': {
        const startLabel = newLabel()
        const endLabel = newLabel()

        instructions.push(`${startLabel}:`)

        const condition = generateExpression(node.condition)

        instructions.push(
          `IF_FALSE ${condition} GOTO ${endLabel}`
        )

        generateStatement(node.body)

        instructions.push(`GOTO ${startLabel}`)
        instructions.push(`${endLabel}:`)

        break
      }

      case 'ForStatement': {
        const startLabel = newLabel()
        const endLabel = newLabel()

        generateStatement(node.initializer)

        instructions.push(`${startLabel}:`)

        const condition = generateExpression(node.condition)

        if (condition) {
          instructions.push(
            `IF_FALSE ${condition} GOTO ${endLabel}`
          )
        }

        generateStatement(node.body)

        if (node.update) {
          generateStatement(node.update)
        }

        instructions.push(`GOTO ${startLabel}`)
        instructions.push(`${endLabel}:`)

        break
      }

      default:
        break
    }
  }

  // Generate code for the complete program
  if (ast?.type === 'Program') {
    ast.functions.forEach((func) => {
      instructions.push(`FUNCTION ${func.name}:`)

      func.body.forEach(generateStatement)

      instructions.push(`END FUNCTION ${func.name}`)
    })
  }

  return instructions
}

export default generateIntermediateCode
