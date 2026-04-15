import SceneSelection from './components/SceneSelection.tsx'
import Header from './components/Header.tsx'
import './App.css'

function App() {
  return (
    <>
      <div className="flex h-screen w-full bg-white justify-between pl-10 pr-10 pt-10">
        <main>
          <Header />
        </main>
        <aside>
          <SceneSelection/>
        </aside>
      </div>
    </>
  )
}

export default App
