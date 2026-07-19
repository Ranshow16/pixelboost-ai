export default function ProgressBar({ value, label }) {
  const safeValue = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div className="progress-wrap" role="status" aria-live="polite">
      <div className="progress-copy"><span>{label}</span><b>{safeValue}%</b></div>
      <div className="progress-track" aria-hidden="true"><i style={{ width: `${safeValue}%` }} /></div>
      <small>Keep this tab open while your device works.</small>
    </div>
  );
}
