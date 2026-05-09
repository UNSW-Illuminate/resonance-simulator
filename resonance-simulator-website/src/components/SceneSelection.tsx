import ColourSelector from './ColourSelector.tsx'
// import { Separator } from "@/components/ui/separator"
import SceneItem from "./SceneItem.tsx"

function SceneSelection() {
  return (
    <>
      <p className="text-s font-bold text-black text-left pl-3 mb-5 pt-10">Scenes</p>

      {/* <Separator /> */}

      <div className="space-y-2 p-2 pt-5 pb-1">
        {/* for item in scene list loop*/ }
        <SceneItem label="Morning" active={true} colour="bg-radial from-pink-500 to-yellow-100" />
        <SceneItem label="Sunset" colour="bg-radial from-red-500 to-orange-300" />
        <SceneItem label="Evening" colour="bg-radial from-violet-800 to-pink-500" />
      </div>

      {/* <Separator /> */}

      <div className="p-3" />

      <ColourSelector />
    </>
  )
}

export default SceneSelection