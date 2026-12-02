import { useState } from 'react'
import Sidebar from './components/Sidebar'
import EditorPanel from './components/EditorPanel'
import PhaseTabs from './components/PhaseTabs'
import Terminal from './components/Terminal'

function App() {
  const [language, setLanguage] = useState('c')

  return (
    <div className="h-screen flex bg-slate-950 text-white overflow-hidden">
      <Sidebar />

      <main className="flex-1 flex flex-col min-w-0">
        <EditorPanel
          language={language}
          setLanguage={setLanguage}
        />

        <PhaseTabs />

        <Terminal />
      </main>
    </div>
  )
}

export default App