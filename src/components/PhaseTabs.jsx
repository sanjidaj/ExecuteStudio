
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
    name: 'Lexical',
    fullName: 'Lexical Analysis',
    icon: ScanSearch,
    description: 'Convert source code into tokens.'
  },
  {
    id: 'syntax',
    name: 'Syntax',
    fullName: 'Syntax Analysis',
    icon: GitBranch,
    description: 'Check grammar and build the AST.'
  },
  {
    id: 'semantic',
    name: 'Semantic',
    fullName: 'Semantic Analysis',
    icon: ShieldCheck,
    description: 'Check types, variables and scope.'
  },
  {
    id: 'intermediate',
    name: 'Intermediate',
    fullName: 'Intermediate Code',
    icon: Workflow,
    description: 'Generate Three Address Code.'
  },
  {
    id: 'optimization',
    name: 'Optimize',
    fullName: 'Optimization',
    icon: Sparkles,
    description: 'Optimize the intermediate code.'
  },
  {
    id: 'codegen',
    name: 'Code Gen',
    fullName: 'Code Generation',
    icon: Cpu,
    description: 'Generate target pseudo assembly.'
  },
]

const PhaseTabs = ({
  activePhase,
  setActivePhase,
  tokens,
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
          Compiler Pipeline
        </h2>

        <p className="text-xs text-slate-400 mt-1">
          Select a phase to view its result
        </p>
      </div>

      {/* Six Phase Buttons */}
      <div className="grid grid-cols-6 gap-1 p-2 border-b border-slate-800">

        {phases.map((phase, index) => {
          const Icon = phase.icon
          const isActive = activePhase === phase.id

          return (
            <button
              key={phase.id}
              onClick={() => setActivePhase(phase.id)}
              title={phase.fullName}
              className={`min-w-0 flex flex-col items-center justify-center gap-2 py-3 px-1 rounded-md transition ${
                isActive
                  ? 'bg-blue-600/20 text-blue-400 border-b-2 border-blue-500'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={19} />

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
          <SelectedIcon size={20} className="text-blue-400" />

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

                  <p className="text-2xl font-semibold text-blue-400">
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
                          <td className="p-2 text-blue-400 whitespace-nowrap">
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

        {/* Other Phases */}
        {activePhase !== 'lexical' && (
          <div className="mt-5 p-4 rounded-lg border border-dashed border-slate-700">
            <p className="text-xs text-slate-500">
              {hasCompiled
                ? `${selectedPhase.fullName} will be implemented next.`
                : 'Click Compile to start the compiler pipeline.'}
            </p>
          </div>
        )}

      </div>
    </section>
  )
}

export default PhaseTabs
