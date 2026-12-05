
import { useState } from 'react'
import {
  Terminal as TerminalIcon,
  Trash2,
  Keyboard,
} from 'lucide-react'

const Terminal = ({ output, setOutput }) => {
  const [input, setInput] = useState('')

  const clearTerminal = () => {
    setOutput('')
  }

  const sendInput = () => {
    if (!input.trim()) return

    setOutput((previous) =>
      `${previous}\nInput: ${input}`
    )

    setInput('')
  }

  return (
    <section className="h-52 shrink-0 bg-slate-950 border-t border-slate-800 flex flex-col">

      {/* Header */}
      <div className="h-11 shrink-0 flex items-center justify-between px-5 bg-slate-900 border-b border-slate-800">

        <div className="flex items-center gap-2 text-sm text-slate-300">
          <TerminalIcon size={17} className="text-[#C94A6F]" />
          <span className="font-medium">Terminal</span>
          <span className="text-xs text-slate-500">Output</span>
        </div>

        <button
          onClick={clearTerminal}
          className="flex items-center gap-2 text-xs text-slate-400 hover:text-red-400 transition"
        >
          <Trash2 size={15} />
          Clear
        </button>

      </div>

      {/* Output */}
      <div className="flex-1 min-h-0 p-4 overflow-auto font-mono text-xs">
        <pre className="whitespace-pre-wrap text-green-400">
          {output || 'Terminal cleared.'}
        </pre>
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-slate-800 px-4 py-2 flex items-center gap-3">

        <div className="flex items-center gap-2 text-slate-400">
          <Keyboard size={16} />
          <span className="text-xs">stdin</span>
        </div>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') sendInput()
          }}
          placeholder="Enter program input..."
          className="flex-1 min-w-0 bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
        />

        <button
          onClick={sendInput}
          className="bg-[#C94A6F] hover:bg-[#B63D60] px-3 py-2 rounded-md text-xs text-white transition"
        >
          Send
        </button>

      </div>

    </section>
  )
}

export default Terminal
