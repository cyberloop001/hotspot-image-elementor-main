// src/components/ImageHotspot.js

import React, { useState } from "react";
import "./ImageHotspot.css";

const ImageHotspot = ({ src, hotspots, onPressHotspot }) => {
  const [activeHotspot, setActiveHotspot] = useState(null);

  const handleHotspotClick = (hotspot) => {
    setActiveHotspot(hotspot);
    onPressHotspot(hotspot);
  };

  return (
    <div className="image-hotspot-container">
      <img
        src={src}
        alt="Hotspot Image"
        style={{ width: "100%", objectFit: "fill", height: "100%" }}
        className="responsive-image"
      />
      {hotspots.map((hotspot, index) => (
        <div
          key={index}
          className="hotspot"
          style={{ top: `${hotspot.y}%`, left: `${hotspot.x}%` }}
          onClick={() => handleHotspotClick(hotspot)}
        >
          {/* {hotspot.content} */}
        </div>
      ))}

      {/* {activeHotspot && (
        <div
          className="hotspot-info"
          style={{ top: `${activeHotspot.y}%`, left: `${activeHotspot.x}%` }}
        >
          Test
        </div>
      )} */}
    </div>
  );
};

export default ImageHotspot;
