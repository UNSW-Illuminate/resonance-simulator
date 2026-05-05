import SceneSelection from './components/SceneSelection.tsx'
import Header from './components/Header.tsx'
//import Grid from './components/Grid.tsx'
import './App.css'
import InteractiveCanvas from './components/InteractiveCanvas.tsx'

function App() {
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">

      <div className="flex flex-1 overflow-hidden">
        
        <aside className="w-85 bg-white flex-shrink-0 p-4">
          <Header />
          <SceneSelection/>
        </aside>

        <main className="flex-1 relative flex items-center justify-center p-4">
          <div>
            <InteractiveCanvas />
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
