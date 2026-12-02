
import {
  FilePlus,
  Files,
  Settings,
} from 'lucide-react'

const Sidebar = () => {
  const iconButtonStyle =
    "group relative p-2.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"

  const tooltipStyle =
    "absolute left-14 top-1/2 -translate-y-1/2 z-50 px-3 py-2 rounded-md bg-slate-800 border border-slate-700 text-xs text-white whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all"

  return (
    <aside className="w-[60px] min-w-[60px] h-full bg-slate-900 border-r border-slate-800 flex flex-col items-center py-4">

      {/* Top Options */}
      <div className="flex flex-col items-center gap-4">

        {/* New File */}
        <button className={iconButtonStyle}>
          <FilePlus size={25} />

          <span className={tooltipStyle}>
            New File
          </span>
        </button>

        {/* Explorer */}
        <button className={iconButtonStyle}>
          <Files size={25} />

          <span className={tooltipStyle}>
            Explorer
          </span>
        </button>

      </div>

      {/* Settings */}
      <div className="mt-auto">
        <button className={iconButtonStyle}>
          <Settings size={25} />

          <span className={tooltipStyle}>
            Settings
          </span>
        </button>
      </div>

    </aside>
  )
}

export default Sidebar
