import { useState } from "react";
import { ShadeSlider, Wheel } from "@uiw/react-color";

const ColourSelector = () => {
  const [wheelColour, setWheelColour] = useState({ h: 0, s: 0, v: 100, a: 1 });
  const [shadeColour, setShadeColour] = useState({ h: 0, s: 0, v: 100, a: 1 });

  return (
    <>
    <div className="flex flex-col items-start gap-2 pl-10">
      <Wheel
        color={wheelColour}
        onChange={(color) => {
          const newColor = { ...wheelColour, ...color.hsva };
          setWheelColour(newColor);
          setShadeColour(newColor);
        }}
      />
      </div>

      <div className="pt-5" />

      <ShadeSlider
        hsva={shadeColour}
        style={{ width: 210 }}
        onChange={(newShade) => {
          setShadeColour((prev) => ({ ...prev, ...newShade }));
        }}
      />

      <div className="pt-2" />

      <div className="flex flex-col items-start gap-2 pl-2">
        <div className="flex items-center justify-start gap-3">
          <div className="w-6 h-6 rounded-full bg-pink-500" />
          <p className='font-xs'>Primary Colour</p>
        </div>

        <div className="flex items-center justify-start gap-3">
          <div className="w-6 h-6 rounded-full bg-yellow-100" />
          <p className='font-xs'>Secondary Colour</p>
        </div>
      </div>

    </>
  )
}

export default ColourSelector