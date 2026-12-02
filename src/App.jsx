
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Topbar from './components/Topbar'
import EditorPanel, { defaultCode } from './components/EditorPanel'
import PhaseTabs from './components/PhaseTabs'
import Terminal from './components/Terminal'
import tokenizeC from './compiler/frontend/c/lexer'

const App = () => {
  const [code, setCode] = useState(defaultCode)

  const [output, setOutput] = useState(
    'Execute Studio Terminal\nReady for compilation...'
  )

  const [tokens, setTokens] = useState([])
  const [activePhase, setActivePhase] = useState('lexical')
  const [hasCompiled, setHasCompiled] = useState(false)
  const [showPhases, setShowPhases] = useState(false)

  const handleCompile = () => {
    const result = tokenizeC(code)

    setTokens(result.tokens)
    setActivePhase('lexical')
    setHasCompiled(true)

    setOutput(
      'Execute Studio Compiler\n' +
      '------------------------\n' +
      'Language: C\n' +
      'Phase 1: Lexical Analysis\n\n' +
      `Total Tokens: ${result.tokens.length}\n\n` +
      'Lexical analysis completed.'
    )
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
