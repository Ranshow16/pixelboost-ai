import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand({ footer = false }) {
  return (
    <Link className={`brand${footer ? " brand--footer" : ""}`} to="/" aria-label="PixelBoost AI home">
      <span className="brand__mark" aria-hidden="true">
        <Sparkles size={18} strokeWidth={2.5} />
      </span>
      <span>PixelBoost <b>AI</b></span>
    </Link>
  );
}
