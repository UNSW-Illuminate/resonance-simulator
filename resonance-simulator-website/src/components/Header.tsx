import logo from "../assets/Resonance Logo.png"

function Header() {
  return (
    <div className='flex flex-col gap-4 p-0'>
      <div className='flex items-center gap-3'>
        <img src={logo} className="base" width="30" height="30" />
        <div className='flex flex-col flex items-start'>
          <p className='text-4xl text-black'>Resonance 2026</p>
          <p className='text-s text-black'>Illuminate UNSW</p>
        </div>
      </div>

      <div className='flex flex-col items-start gap-1 pl-10 pt-0'>
        <p className='text-s'><span className='font-bold'>14</span> Active Bushes</p>
        <p className='text-s'><span className='font-bold'>182</span> Interactions Today</p>
        <p className='text-s'>Scene: <span className='font-bold'>Morning</span></p>
      </div>
    </div>
  )
}

export default Header