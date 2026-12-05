
import { MonitorCog, ChevronDown, Sun } from 'lucide-react'

const Topbar = () => {
  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6">

      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg 	bg-[#C94A6F] flex items-center justify-center">
          <MonitorCog  size={20} />
        </div>

        <div>
          <h1 className="text-lg font-bold text-white">
            Execute Studio
          </h1>
          <p className="text-[10px] tracking-wider text-slate-400">
            Online Compiler
          </p>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-5">

        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          C
          <ChevronDown size={15} />
        </div>

        <div className="hidden sm:block text-xs text-slate-400 bg-slate-800 px-3 py-2 rounded-md">
          Stage 1 · C Compiler
        </div>

        <div className="text-slate-300">
          <Sun size={19} />
        </div>

      </div>
    </header>
  )
}

export default Topbar
