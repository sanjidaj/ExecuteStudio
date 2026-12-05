
import {
  ScanSearch,
  GitBranch,
  ShieldCheck,
  Workflow,
  Sparkles,
  Cpu,
} from 'lucide-react'

const phases = [
  {
    id: 'lexical',
    name: 'Lexical Analysis',
    fullName: 'Lexical Analysis',
    icon: ScanSearch,
    description: 'Convert source code into tokens.'
  },
  {
    id: 'syntax',
    name: 'Syntax Analysis',
    fullName: 'Syntax Analysis',
    icon: GitBranch,
    description: 'Check whether tokens follow the C grammar rules.'
  },
  {
    id: 'semantic',
    name: 'Semantic Analysis',
    fullName: 'Semantic Analysis',
    icon: ShieldCheck,
    description: 'Check types, variables and scope.'
  },
  {
    id: 'intermediate',
    name: 'Intermediate Code Generation',
    fullName: 'Intermediate Code Generation',
    icon: Workflow,
    description: 'Generate Three Address Code.'
  },
  {
    id: 'optimization',
    name: 'Code Optimization',
    fullName: 'Code Optimization',
    icon: Sparkles,
    description: 'Optimize the intermediate code.'
  },
  {
    id: 'codegen',
    name: 'Code Generation',
    fullName: 'Code Generation',
    icon: Cpu,
    description: 'Generate target pseudo assembly.'
  },
]

const PhaseTabs = ({
  activePhase,
  setActivePhase,
  tokens,
  syntaxErrors = [],
  semanticErrors = [],
  intermediateCode = [],
  hasCompiled,
}) => {
  const selectedPhase = phases.find(
    (phase) => phase.id === activePhase
  )

  const SelectedIcon = selectedPhase.icon

  return (
    <section className="h-full w-full bg-slate-900 flex flex-col">

      {/* Phase Heading */}
      <div className="p-4 border-b border-slate-800">
        <h2 className="text-sm font-semibold text-white">
          Compilation Stages
        </h2>

        <p className="text-xs text-slate-400 mt-1">
          Select a stage to view its result
        </p>
      </div>

      {/* Six Phase Buttons */}
      <div className="grid grid-cols-3 grid-rows-2 gap-2 p-3 border-b border-slate-800">

        {phases.map((phase, index) => {
          const Icon = phase.icon
          const isActive = activePhase === phase.id

          return (
            <button
              key={phase.id}
              onClick={() => setActivePhase(phase.id)}
              className={`min-w-0 min-h-[76px] flex flex-col items-center justify-center gap-2 p-2 rounded-md transition ${isActive
                ? 'bg-[#C94A6F]/20 text-[#C94A6F] border border-[#C94A6F]/40'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
                }`}
            >
              <Icon size={20} />

              <span className="text-[10px] font-medium text-center leading-tight">
                {index + 1}. {phase.name}
              </span>
            </button>
          )
        })}

      </div>

      {/* Selected Phase Result */}
      <div className="flex-1 min-h-0 p-4 overflow-auto">

        <div className="flex items-center gap-2 mb-3">
          <SelectedIcon size={20} className="text-[#C94A6F]" />

          <h3 className="text-sm font-semibold text-white">
            {selectedPhase.fullName}
          </h3>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          {selectedPhase.description}
        </p>

        {/* Lexical Analysis */}
        {activePhase === 'lexical' && (
          <>
            {!hasCompiled ? (
              <p className="text-xs text-slate-500">
                Click Compile to generate tokens.
              </p>
            ) : (
              <>
                <div className="bg-slate-800 rounded-lg p-3 mb-4">
                  <p className="text-xs text-slate-400">
                    Total Tokens
                  </p>

                  <p className="text-2xl font-semibold text-[#C94A6F]">
                    {tokens.length}
                  </p>
                </div>

                <h4 className="text-xs font-semibold text-slate-300 mb-3">
                  Token Table
                </h4>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-400 bg-slate-800">
                      <tr>
                        <th className="p-2">Type</th>
                        <th className="p-2">Value</th>
                        <th className="p-2">Line</th>
                      </tr>
                    </thead>

                    <tbody>
                      {tokens.map((token, index) => (
                        <tr
                          key={index}
                          className="border-b border-slate-800"
                        >
                          <td className="p-2 text-[#C94A6F] whitespace-nowrap">
                            {token.type}
                          </td>

                          <td className="p-2 text-green-400 break-all">
                            {token.value}
                          </td>

                          <td className="p-2 text-slate-400">
                            {token.line}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        {/* Syntax Analysis */}
        {activePhase === 'syntax' && (
          <>
            {!hasCompiled ? (
              <p className="text-xs text-slate-500">
                Click Compile to start syntax analysis.
              </p>
            ) : syntaxErrors.length > 0 ? (
              <div className="space-y-3">
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <p className="text-sm font-semibold text-red-400">
                    Syntax Errors Found
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    {syntaxErrors.length} error(s) detected.
                  </p>
                </div>

                {syntaxErrors.map((error, index) => (
                  <div
                    key={index}
                    className="bg-slate-800 rounded-lg p-3 border-l-2 border-red-500"
                  >
                    <p className="text-xs text-red-400 font-medium">
                      Error {index + 1}
                    </p>

                    <p className="text-xs text-slate-300 mt-1">
                      {error.message}
                    </p>

                    <p className="text-[10px] text-slate-500 mt-2">
                      Line: {error.line} | Column: {error.column}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-slate-800 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck size={20} className="text-green-400" />

                  <p className="text-sm font-semibold text-green-400">
                    Syntax Analysis Successful
                  </p>
                </div>

                <p className="text-xs text-slate-300">
                  No syntax errors found. The source code follows
                  the supported grammar rules.
                </p>
              </div>
            )}
          </>
        )}
        {/* Semantic Analysis Results */}
        {activePhase === 'semantic' && (
          <div className="mt-5">
            {!hasCompiled ? (
              <p className="text-sm text-slate-400">
                Click Compile to start semantic analysis.
              </p>
            ) : semanticErrors.length > 0 ? (
              <div className="p-4 rounded-lg border border-red-500/30 bg-red-500/10">
                <h3 className="text-sm font-semibold text-red-400">
                  Semantic Errors Found
                </h3>

                <p className="text-xs text-slate-400 mt-1">
                  {semanticErrors.length} semantic error(s) detected.
                </p>

                <div className="mt-4 space-y-2">
                  {semanticErrors.map((error, index) => (
                    <div
                      key={index}
                      className="p-3 rounded-md bg-slate-900 border border-slate-700"
                    >
                      <p className="text-sm text-red-300">
                        {error.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/10">
                <h3 className="text-sm font-semibold text-green-400">
                  Semantic Analysis Successful
                </h3>

                <p className="text-xs text-slate-300 mt-2">
                  No semantic errors found. Variables are declared and used correctly.
                </p>
              </div>
            )}
          </div>
        )}

{/* Intermediate Code Generation Results */}
{activePhase === 'intermediate' && (
  <div className="mt-5">
    {!hasCompiled ? (
      <p className="text-sm text-slate-400">
        Click Compile to generate intermediate code.
      </p>
    ) : (
      <div className="rounded-lg border border-slate-700 bg-slate-900 overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-slate-700">
          <h3 className="text-sm font-semibold text-white">
            Three Address Code
          </h3>

          <p className="text-xs text-slate-400 mt-1">
            {intermediateCode.length} instruction(s) generated
          </p>
        </div>

        {/* Generated Instructions */}
        <div className="p-4 font-mono text-sm space-y-2">
          {intermediateCode.length > 0 ? (
            intermediateCode.map((instruction, index) => (
              <div key={index} className="flex gap-4">
                <span className="text-slate-600 w-6 text-right shrink-0">
                  {index + 1}
                </span>

                <span className="text-cyan-300">
                  {instruction}
                </span>
              </div>
            ))
          ) : (
            <p className="text-slate-400">
              No intermediate instructions generated.
            </p>
          )}
        </div>
      </div>
    )}
  </div>
)}


        {/* Other Phases */}
        {activePhase !== 'lexical' &&
          activePhase !== 'syntax' &&
          activePhase !== 'semantic' && 
          activePhase !== 'intermediate' && (
            <div className="mt-5 p-4 rounded-lg border border-dashed border-slate-700">
              <p className="text-xs text-slate-500">
                {hasCompiled
                  ? `${selectedPhase.fullName} will be implemented next.`
                  : 'Click Compile to start the compilation process.'}
              </p>
            </div>
          )}

      </div>
    </section>
  )
}

export default PhaseTabs
