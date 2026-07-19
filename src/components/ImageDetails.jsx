import { FileImage, Maximize2 } from "lucide-react";
import { formatBytes } from "../utils/image";

export default function ImageDetails({ asset, output, compact = false }) {
  if (!asset) return null;
  return (
    <div className={`image-details${compact ? " image-details--compact" : ""}`}>
      <div><FileImage size={17} /><span><b>{asset.file.name}</b><small>{formatBytes(asset.file.size)}</small></span></div>
      <div><Maximize2 size={17} /><span><b>{asset.width} × {asset.height}</b><small>{output ? `Output: ${output.width} × ${output.height}` : "Original resolution"}</small></span></div>
    </div>
  );
}
