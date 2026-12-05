
import Editor from '@monaco-editor/react'
import {
  Play,
  FileCode,
  ChevronDown,
  Loader2,
  Workflow,
} from 'lucide-react'
import { useState } from 'react'

const defaultCode = `#include <stdio.h>

int main() {
    int a = 10;
    int b = 20;

    int sum = a + b;

    printf("Sum = %d", sum);

    return 0;
}`

const EditorPanel = ({
  code,
  setCode,
  onCompile,
  showPhases,
  onTogglePhases,
}) => {
  const [isCompiling, setIsCompiling] = useState(false)

  const handleCompile = async () => {
    setIsCompiling(true)

    try {
      await onCompile()
    } finally {
      setIsCompiling(false)
    }
  }

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-slate-950">

      {/* Editor Toolbar */}
      <div className="h-12 shrink-0 flex items-center justify-between px-4 bg-slate-900 border-b border-slate-800">

        <div className="flex items-center gap-2 text-sm text-slate-300">
          <FileCode size={17} className="text-[#C94A6F]" />
          <span>main.c</span>
          <span className="text-slate-500">●</span>
        </div>

        <div className="flex items-center gap-2">

          <div className="flex items-center gap-1 text-sm text-slate-400 mr-2">
            C
            <ChevronDown size={15} />
          </div>

          <button
            onClick={onTogglePhases}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium transition ${
              showPhases
                ? 'bg-[#C94A6F]/20 text-[#C94A6F] border border-[#C94A6F]/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            }`}
          >
            <Workflow size={15} />
            {showPhases ? 'Hide Phases' : 'Compiler Phases'}
          </button>

          <button
            onClick={handleCompile}
            disabled={isCompiling}
            className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#C94A6F] hover:bg-[#B63D60]disabled:opacity-60 text-white text-xs font-medium transition"
          >
            {isCompiling ? (
              <Loader2 size={15} className="animate-spin" />
            ) : (
              <Play size={15} />
            )}

            {isCompiling ? 'Compiling...' : 'Compile'}
          </button>

        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language="c"
          theme="vs-dark"
          value={code}
          onChange={(value) => setCode(value || '')}
          options={{
            fontSize: 15,
            minimap: { enabled: true },
            lineNumbers: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            tabSize: 4,
            padding: { top: 16 },
          }}
        />
      </div>

    </div>
  )
}

export { defaultCode }
export default EditorPanel
