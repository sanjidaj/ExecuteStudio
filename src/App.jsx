
import { useState } from 'react'

import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import EditorPanel, { defaultCode } from './components/EditorPanel'
import PhaseTabs from './components/PhaseTabs'
import Terminal from './components/Terminal'

import tokenizeC from './compiler/frontend/c/lexer'
import createParser from './compiler/frontend/c/parser'
import analyzeSemantics from './compiler/frontend/c/semanticAnalyzer'
import generateIntermediateCode from './compiler/intermediateCodeGenerator'

const App = () => {
  const [code, setCode] = useState(defaultCode)

  const [output, setOutput] = useState(
    'Execute Studio Terminal\nReady for compilation...'
  )

  // Compiler results
  const [tokens, setTokens] = useState([])
  const [syntaxErrors, setSyntaxErrors] = useState([])
  const [semanticErrors, setSemanticErrors] = useState([])
  const [intermediateCode, setIntermediateCode] = useState([])

  // UI states
  const [activePhase, setActivePhase] = useState('lexical')
  const [hasCompiled, setHasCompiled] = useState(false)
  const [showPhases, setShowPhases] = useState(false)

  // Run all implemented compiler phases
  const handleCompile = () => {
    // Reset previous results
    setSyntaxErrors([])
    setSemanticErrors([])
    setIntermediateCode([])
    setOutput('')

    // Phase 1: Lexical Analysis
    const lexicalResult = tokenizeC(code)

    setTokens(lexicalResult.tokens)
    setHasCompiled(true)

    // Stop if lexical analysis has errors
    if (lexicalResult.errors.length > 0) {
      setActivePhase('lexical')

      setOutput(
        lexicalResult.errors
          .map(
            (error) =>
              `Line ${error.line}, Column ${error.column}: ${error.message}`
          )
          .join('\n')
      )

      return
    }

    // Phase 2: Syntax Analysis
    const parser = createParser(lexicalResult.tokens)
    const syntaxTree = parser.parseProgram()

    setSyntaxErrors([...parser.errors])

    // Stop if syntax analysis has errors
    if (parser.errors.length > 0) {
      setActivePhase('syntax')

      setOutput(
        parser.errors
          .map(
            (error) =>
              `Line ${error.line}, Column ${error.column}: ${error.message}`
          )
          .join('\n')
      )

      return
    }

    // Phase 3: Semantic Analysis
    const semanticResult = analyzeSemantics(syntaxTree)

    setSemanticErrors(semanticResult)

    // Stop if semantic analysis has errors
    if (semanticResult.length > 0) {
      setActivePhase('semantic')

      setOutput(
        semanticResult
          .map((error) => error.message)
          .join('\n')
      )

      return
    }

    // Phase 4: Intermediate Code Generation
    const generatedCode = generateIntermediateCode(syntaxTree)

    setIntermediateCode(generatedCode)
    setActivePhase('intermediate')

    setOutput('')
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-white overflow-hidden">
      <Topbar />

      <div className="flex flex-1 min-h-0">
        <Sidebar />

        <main className="flex-1 min-w-0 flex">
          <div className="flex-1 min-w-0 flex flex-col">
            <EditorPanel
              code={code}
              setCode={setCode}
              onCompile={handleCompile}
              showPhases={showPhases}
              onTogglePhases={() => setShowPhases(!showPhases)}
            />

            <Terminal
              output={output}
              setOutput={setOutput}
            />
          </div>

          {showPhases && (
            <div className="w-[520px] shrink-0 border-l border-slate-800">
              <PhaseTabs
                activePhase={activePhase}
                setActivePhase={setActivePhase}
                tokens={tokens}
                syntaxErrors={syntaxErrors}
                semanticErrors={semanticErrors}
                intermediateCode={intermediateCode}
                hasCompiled={hasCompiled}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
