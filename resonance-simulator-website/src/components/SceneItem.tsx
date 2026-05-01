import { Play, Square } from 'lucide-react';

function SceneItem({ label, active = false, colour } : { label: string, active?: boolean, colour: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-6 h-6 rounded-full ${colour} shadow-sm`} />
        <span className={`text-xs uppercase text-black ${active ? '' : 'font-bold'}`}>{label}</span>
      </div>
      {active ? <Square size={15} color="black" fill='black' /> : <Play size={15} color="black" fill='black'/>}
    </div>
  )
}

export default SceneItem