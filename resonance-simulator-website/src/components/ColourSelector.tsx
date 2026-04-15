import { useState } from "react";
import { ShadeSlider, Wheel } from "@uiw/react-color";

const ColourSelector = () => {
  const [wheelColour, setWheelColour] = useState({ h: 0, s: 0, v: 100, a: 1 });
  const [shadeColour, setShadeColour] = useState({ h: 0, s: 0, v: 100, a: 1 });

  return (
    <>
      <Wheel
        color={wheelColour}
        onChange={(color) => {
          const newColor = { ...wheelColour, ...color.hsva };
          setWheelColour(newColor);
          setShadeColour(newColor);
        }}
      />

      <div className="pt-5" />

      <ShadeSlider
        hsva={shadeColour}
        style={{ width: 210 }}
        onChange={(newShade) => {
          setShadeColour((prev) => ({ ...prev, ...newShade }));
        }}
      />
    </>
  )
}

export default ColourSelector