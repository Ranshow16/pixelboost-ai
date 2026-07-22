import { Download, Gauge, RotateCcw, Settings2 } from "lucide-react";
import { useState } from "react";
import AdPlaceholder from "../components/AdPlaceholder";
import ImageDetails from "../components/ImageDetails";
import PageHero from "../components/PageHero";
import Seo from "../components/Seo";
import ToolContent from "../components/ToolContent";
import UploadZone from "../components/UploadZone";
import useImageFile from "../hooks/useImageFile";
import useObjectUrl from "../hooks/useObjectUrl";
import { CREDIT_COSTS } from "../context/credits";
import useCredits from "../context/useCredits";
import { canvasToBlob, createCanvasFromImage, downloadBlob, formatBytes, humanizeError, loadImage, makeOutputName, STANDARD_LIMITS } from "../utils/image";

const formats = [
  ["WebP", "image/webp"],
  ["JPEG", "image/jpeg"],
  ["PNG", "image/png"],
];

export default function Compress() {
  const { asset, error, setError, selectFile, clear } = useImageFile(STANDARD_LIMITS);
  const { url: resultUrl, setBlob, clearUrl } = useObjectUrl();
  const [quality, setQuality] = useState(78);
  const [format, setFormat] = useState("image/webp");
  const [resultBlob, setResultBlob] = useState(null);
  const [busy, setBusy] = useState(false);
  const { credits, completeCredits, refundCredits, reserveCredits } = useCredits();

  const reset = () => { clear(); clearUrl(); setResultBlob(null); setError(""); };
  const chooseFile = async (file) => { reset(); await selectFile(file); };

  const compress = async () => {
    if (!asset || busy) return;
    let reservation;
    try {
      reservation = await reserveCredits(CREDIT_COSTS.standard);
    } catch {
      setError("We could not check your account credits. Please try again."); return;
    }
    if (!reservation) {
      setError(`You have ${credits} credits left. Your free balance resets automatically each day.`); return;
    }
    setBusy(true); setError(""); clearUrl(); setResultBlob(null);
    try {
      const image = await loadImage(asset.url);
      const background = format === "image/jpeg" ? "#ffffff" : null;
      const canvas = createCanvasFromImage(image, asset.width, asset.height, { background });
      const blob = await canvasToBlob(canvas, format, quality / 100);
      setResultBlob(blob); setBlob(blob);
      await completeCredits(reservation);
      canvas.width = 0; canvas.height = 0;
    } catch (processingError) {
      await refundCredits(reservation);
      setError(humanizeError(processingError, "Compression failed. Try a smaller image."));
    } finally { setBusy(false); }
  };

  const saved = resultBlob ? ((asset.file.size - resultBlob.size) / asset.file.size) * 100 : 0;
  const suffix = `compressed-${quality}`;

  return (
    <>
      <Seo title="Image Compressor" description="Compress JPG, PNG, and WebP images privately in your browser with live quality controls." path="/image-compressor" />
      <PageHero eyebrow="Smaller files, same privacy" title="Image Compressor" description="Reduce image file size with adjustable quality and modern formats. Nothing is uploaded." icon={Gauge} />
      <section className="container tool-workspace">
        {!asset ? <UploadZone onFile={chooseFile} error={error} /> : (
          <div className="workspace-card">
            <div className="workspace-card__top"><div><span className="eyebrow">Compression studio</span><h2>Balance size and quality</h2></div><button className="button button--ghost button--small" type="button" onClick={reset}><RotateCcw size={17} /> Start over</button></div>
            <ImageDetails asset={asset} />
            <div className="editor-grid">
              <div className="image-preview"><img src={resultUrl || asset.url} alt={resultUrl ? "Compressed result preview" : "Original image preview"} /><span>{resultUrl ? "Compressed preview" : "Original preview"}</span></div>
              <div className="control-card">
                <div className="control-card__title"><Settings2 size={19} /><b>Output settings</b></div>
                <label htmlFor="compress-format">Output format<select id="compress-format" value={format} onChange={(event) => { setFormat(event.target.value); clearUrl(); setResultBlob(null); }}>{formats.map(([label, value]) => <option value={value} key={value}>{label}</option>)}</select></label>
                <label htmlFor="compress-quality">Quality <span>{quality}%</span><input id="compress-quality" type="range" min="20" max="95" value={quality} disabled={format === "image/png"} onChange={(event) => { setQuality(Number(event.target.value)); clearUrl(); setResultBlob(null); }} /><small>{format === "image/png" ? "PNG is lossless; browser export ignores the quality setting." : "Lower quality creates a smaller file."}</small></label>
                {resultBlob && <div className="savings-card"><div><span>Original</span><b>{formatBytes(asset.file.size)}</b></div><div><span>Compressed</span><b>{formatBytes(resultBlob.size)}</b></div><strong className={saved < 0 ? "is-negative" : ""}>{saved >= 0 ? `${saved.toFixed(1)}% smaller` : `${Math.abs(saved).toFixed(1)}% larger`}</strong></div>}
                {resultUrl ? <button className="button" type="button" onClick={() => downloadBlob(resultBlob, makeOutputName(asset.file.name, suffix, format))}><Download size={18} /> Download {formats.find((item) => item[1] === format)?.[0]}</button> : <button className="button" type="button" disabled={busy} onClick={compress}><Gauge size={18} /> {busy ? "Compressing…" : <>Compress image <span className="button-credit">{CREDIT_COSTS.standard} credit</span></>}</button>}
              </div>
            </div>
            {error && <div className="error-message" role="alert">{error}</div>}
          </div>
        )}
      </section>
      <AdPlaceholder slot={import.meta.env.VITE_ADSENSE_SLOT_TOOL} />
      <ToolContent title="Useful compression without a server" intro="Canvas encoding happens locally. WebP usually provides the best balance for websites, while PNG preserves lossless pixels and transparency." steps={[{ title: "Select an image", text: "JPG, PNG, and WebP files up to 20 MB are supported." }, { title: "Tune the output", text: "Choose a format and adjust lossy quality with a clear preview." }, { title: "Keep control", text: "See the exact size change before downloading the result." }]} note="Transparent pixels are preserved in PNG and WebP. JPEG does not support transparency, so transparent areas are filled white." />
    </>
  );
}
