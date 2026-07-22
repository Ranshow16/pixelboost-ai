import { Download, Link2, Link2Off, Maximize2, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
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
import { downloadBlob, humanizeError, loadImage, makeOutputName, STANDARD_LIMITS } from "../utils/image";

const maxOutputPixels = 40_000_000;

export default function Resize() {
  const { asset, error, setError, selectFile, clear } = useImageFile(STANDARD_LIMITS);
  const { url: resultUrl, setBlob, clearUrl } = useObjectUrl();
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [percent, setPercent] = useState(100);
  const [mode, setMode] = useState("dimensions");
  const [locked, setLocked] = useState(true);
  const [resultBlob, setResultBlob] = useState(null);
  const [busy, setBusy] = useState(false);
  const { credits, completeCredits, refundCredits, reserveCredits } = useCredits();

  useEffect(() => {
    if (asset) { setWidth(asset.width); setHeight(asset.height); setPercent(100); }
  }, [asset]);

  const clearResult = () => { clearUrl(); setResultBlob(null); };
  const reset = () => { clear(); clearResult(); setError(""); };
  const chooseFile = async (file) => { reset(); await selectFile(file); };
  const setWidthValue = (value) => { const next = Math.max(1, Number(value)); setWidth(next); if (locked && asset) setHeight(Math.max(1, Math.round(next * asset.height / asset.width))); clearResult(); };
  const setHeightValue = (value) => { const next = Math.max(1, Number(value)); setHeight(next); if (locked && asset) setWidth(Math.max(1, Math.round(next * asset.width / asset.height))); clearResult(); };
  const setPercentValue = (value) => { const next = Math.max(1, Math.min(400, Number(value))); setPercent(next); if (asset) { setWidth(Math.max(1, Math.round(asset.width * next / 100))); setHeight(Math.max(1, Math.round(asset.height * next / 100))); } clearResult(); };

  const resize = async () => {
    if (!asset || busy) return;
    if (!width || !height || width * height > maxOutputPixels || Math.max(width, height) > 12000) {
      setError("Choose an output up to 40 megapixels and 12,000px on either side."); return;
    }
    let reservation;
    try {
      reservation = await reserveCredits(CREDIT_COSTS.standard);
    } catch {
      setError("We could not check your account credits. Please try again."); return;
    }
    if (!reservation) {
      setError(`You have ${credits} credits left. Your free balance resets automatically each day.`); return;
    }
    setBusy(true); setError(""); clearResult();
    try {
      const [{ default: createPica }, image] = await Promise.all([import("pica"), loadImage(asset.url)]);
      const canvas = document.createElement("canvas"); canvas.width = width; canvas.height = height;
      const pica = createPica();
      await pica.resize(image, canvas, { quality: 3, alpha: true });
      const type = asset.file.type;
      const blob = await pica.toBlob(canvas, type, type === "image/png" ? undefined : 0.92);
      if (!blob) throw new Error("Your browser could not export the resized image.");
      setResultBlob(blob); setBlob(blob); canvas.width = 0; canvas.height = 0;
      await completeCredits(reservation);
    } catch (processingError) {
      await refundCredits(reservation);
      setError(humanizeError(processingError, "Resize failed. Try smaller dimensions."));
    } finally { setBusy(false); }
  };

  return (
    <>
      <Seo title="Resize Image" description="Resize JPG, PNG, and WebP images with high-quality Pica resampling, entirely in your browser." path="/resize-image" />
      <PageHero eyebrow="Precision resizing" title="Resize Image" description="Set exact dimensions or resize by percentage with high-quality Pica resampling and full privacy." icon={Maximize2} />
      <section className="container tool-workspace">
        {!asset ? <UploadZone onFile={chooseFile} error={error} /> : (
          <div className="workspace-card">
            <div className="workspace-card__top"><div><span className="eyebrow">Resize studio</span><h2>Choose the new dimensions</h2></div><button className="button button--ghost button--small" type="button" onClick={reset}><RotateCcw size={17} /> Start over</button></div>
            <ImageDetails asset={asset} output={{ width, height }} />
            <div className="editor-grid">
              <div className="image-preview checkerboard"><img src={resultUrl || asset.url} alt={resultUrl ? "Resized image preview" : "Original image preview"} /><span>{resultUrl ? `${width} × ${height} result` : "Original preview"}</span></div>
              <div className="control-card">
                <div className="segmented" role="group" aria-label="Resize mode"><button type="button" className={mode === "dimensions" ? "active" : ""} onClick={() => setMode("dimensions")}>Pixels</button><button type="button" className={mode === "percent" ? "active" : ""} onClick={() => setMode("percent")}>Percentage</button></div>
                {mode === "dimensions" ? <div className="dimension-row"><label htmlFor="resize-width">Width<input id="resize-width" type="number" min="1" max="12000" value={width} onChange={(event) => setWidthValue(event.target.value)} /></label><button className="lock-button" type="button" onClick={() => setLocked((value) => !value)} aria-label={locked ? "Unlock aspect ratio" : "Lock aspect ratio"}>{locked ? <Link2 size={19} /> : <Link2Off size={19} />}</button><label htmlFor="resize-height">Height<input id="resize-height" type="number" min="1" max="12000" value={height} onChange={(event) => setHeightValue(event.target.value)} /></label></div> : <label htmlFor="resize-percent">Resize percentage <span>{percent}%</span><input id="resize-percent" type="range" min="10" max="400" value={percent} onChange={(event) => setPercentValue(event.target.value)} /></label>}
                <div className="preset-row"><span>Quick presets</span>{[25, 50, 100, 200].map((value) => <button key={value} type="button" onClick={() => { setMode("percent"); setPercentValue(value); }}>{value}%</button>)}</div>
                <div className="dimension-summary"><span>Output dimensions</span><strong>{width.toLocaleString()} × {height.toLocaleString()} px</strong><small>{((width * height) / 1_000_000).toFixed(2)} megapixels</small></div>
                {resultUrl ? <button className="button" type="button" onClick={() => downloadBlob(resultBlob, makeOutputName(asset.file.name, `${width}x${height}`, asset.file.type))}><Download size={18} /> Download resized image</button> : <button className="button" type="button" disabled={busy} onClick={resize}><Maximize2 size={18} /> {busy ? "Resizing…" : <>Resize image <span className="button-credit">{CREDIT_COSTS.standard} credit</span></>}</button>}
              </div>
            </div>
            {error && <div className="error-message" role="alert">{error}</div>}
          </div>
        )}
      </section>
      <AdPlaceholder slot={import.meta.env.VITE_ADSENSE_SLOT_TOOL} />
      <ToolContent title="Exact dimensions, clean results" intro="Pica uses carefully tuned resampling instead of a basic browser stretch, which keeps resized edges and textures cleaner." steps={[{ title: "Upload once", text: "Read the original resolution immediately without sending the file away." }, { title: "Stay proportional", text: "Lock the aspect ratio, enter exact pixels, or pick a percentage preset." }, { title: "Export in place", text: "Keep the source format and download the result from browser memory." }]} note="Very large outputs can exhaust device memory, so PixelBoost AI limits exports to 40 megapixels and 12,000px per side." />
    </>
  );
}
