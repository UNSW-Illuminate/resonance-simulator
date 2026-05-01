import SceneSelection from './components/SceneSelection.tsx'
import Header from './components/Header.tsx'
//import Grid from './components/Grid.tsx'
import './App.css'
import InteractiveCanvas from './components/InteractiveCanvas.tsx'

function App() {
  return (
    <>
      <div className="flex h-screen w-full bg-white justify-between pl-10 pr-10 pt-10">
        <main>
          <Header />
          <p className='text-2xl'>Installation Grid</p>
          <InteractiveCanvas />
        </main>
        <aside>
          <SceneSelection/>
        </aside>
      </div>
    </>
  )
}

export default App
