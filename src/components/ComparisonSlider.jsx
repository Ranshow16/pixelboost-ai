import { useState } from "react";

export default function ComparisonSlider({ before, after, beforeLabel = "Original", afterLabel = "Enhanced", zoom = 1 }) {
  const [position, setPosition] = useState(50);
  return (
    <div className="comparison">
      <div className="comparison__stage" style={{ "--compare": `${position}%`, "--zoom": zoom }}>
        <img src={after} alt={`${afterLabel} result`} />
        <div className="comparison__before"><img src={before} alt={`${beforeLabel} preview`} /></div>
        <span className="comparison__label comparison__label--before">{beforeLabel}</span>
        <span className="comparison__label comparison__label--after">{afterLabel}</span>
        <i className="comparison__line" aria-hidden="true" />
      </div>
      <label className="sr-only" htmlFor="comparison-range">Show more or less of the original image</label>
      <input
        id="comparison-range"
        className="comparison__range"
        type="range"
        min="0"
        max="100"
        value={position}
        onChange={(event) => setPosition(Number(event.target.value))}
      />
    </div>
  );
}
