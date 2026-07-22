import { Download, Palette, RefreshCw, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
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
import { canvasToBlob, createCanvasFromImage, downloadBlob, humanizeError, loadImage, makeOutputName, STANDARD_LIMITS } from "../utils/image";

const labels = { "image/jpeg": "JPG", "image/png": "PNG", "image/webp": "WebP" };

export default function Convert() {
  const { asset, error, setError, selectFile, clear } = useImageFile(STANDARD_LIMITS);
  const { url: resultUrl, setBlob, clearUrl } = useObjectUrl();
  const [format, setFormat] = useState("image/webp");
  const [background, setBackground] = useState("#ffffff");
  const [quality, setQuality] = useState(90);
  const [resultBlob, setResultBlob] = useState(null);
  const [busy, setBusy] = useState(false);
  const { credits, completeCredits, refundCredits, reserveCredits } = useCredits();

  const availableFormats = useMemo(() => Object.entries(labels).filter(([type]) => type !== asset?.file.type), [asset]);

  useEffect(() => {
    if (!asset) return;
    setFormat(asset.file.type === "image/png" ? "image/webp" : "image/png");
  }, [asset]);

  const clearResult = () => { clearUrl(); setResultBlob(null); };
  const reset = () => { clear(); clearResult(); setError(""); };
  const chooseFile = async (file) => { reset(); await selectFile(file); };

  const convert = async () => {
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
    setBusy(true); setError(""); clearResult();
    try {
      const image = await loadImage(asset.url);
      const canvas = createCanvasFromImage(image, asset.width, asset.height, { background: format === "image/jpeg" ? background : null });
      const blob = await canvasToBlob(canvas, format, quality / 100);
      setResultBlob(blob); setBlob(blob);
      await completeCredits(reservation);
      canvas.width = 0; canvas.height = 0;
    } catch (processingError) {
      await refundCredits(reservation);
      setError(humanizeError(processingError, "Conversion failed. Try a smaller image."));
    } finally { setBusy(false); }
  };

  return (
    <>
      <Seo title="Image Converter" description="Convert JPG, PNG, and WebP images locally in your browser, including safe transparent-to-JPG backgrounds." path="/image-converter" />
      <PageHero eyebrow="Format freedom" title="Image Converter" description="Switch between JPG, PNG, and WebP in seconds, with transparent-image controls and no uploads." icon={RefreshCw} />
      <section className="container tool-workspace">
        {!asset ? <UploadZone onFile={chooseFile} error={error} /> : (
          <div className="workspace-card">
            <div className="workspace-card__top"><div><span className="eyebrow">Conversion studio</span><h2>{labels[asset.file.type]} to a new format</h2></div><button className="button button--ghost button--small" type="button" onClick={reset}><RotateCcw size={17} /> Start over</button></div>
            <ImageDetails asset={asset} />
            <div className="editor-grid">
              <div className="image-preview checkerboard"><img src={resultUrl || asset.url} alt={resultUrl ? "Converted image preview" : "Source image preview"} /><span>{resultUrl ? `${labels[format]} result` : `${labels[asset.file.type]} source`}</span></div>
              <div className="control-card">
                <div className="control-card__title"><RefreshCw size={19} /><b>Convert to</b></div>
                <div className="format-buttons" role="group" aria-label="Output format">{availableFormats.map(([type, label]) => <button key={type} type="button" className={format === type ? "active" : ""} onClick={() => { setFormat(type); clearResult(); }}>{label}</button>)}</div>
                {format === "image/jpeg" && <label className="color-control" htmlFor="jpg-background"><Palette size={17} /> Background for transparency <span><input id="jpg-background" type="color" value={background} onChange={(event) => { setBackground(event.target.value); clearResult(); }} /><code>{background.toUpperCase()}</code></span></label>}
                {format !== "image/png" && <label htmlFor="convert-quality">Output quality <span>{quality}%</span><input id="convert-quality" type="range" min="50" max="100" value={quality} onChange={(event) => { setQuality(Number(event.target.value)); clearResult(); }} /></label>}
                {resultUrl ? <button className="button" type="button" onClick={() => downloadBlob(resultBlob, makeOutputName(asset.file.name, "converted", format))}><Download size={18} /> Download {labels[format]}</button> : <button className="button" type="button" disabled={busy} onClick={convert}><RefreshCw size={18} /> {busy ? "Converting…" : <>Convert to {labels[format]} <span className="button-credit">{CREDIT_COSTS.standard} credit</span></>}</button>}
              </div>
            </div>
            {error && <div className="error-message" role="alert">{error}</div>}
          </div>
        )}
      </section>
      <AdPlaceholder slot={import.meta.env.VITE_ADSENSE_SLOT_TOOL} />
      <ToolContent title="The right format for every destination" intro="Use JPG for compact photos, PNG for lossless graphics and transparency, or WebP for modern web delivery." steps={[{ title: "Open your source", text: "Choose any supported JPG, PNG, or WebP image." }, { title: "Pick the destination", text: "Only valid alternate formats are offered, with quality controls where useful." }, { title: "Export privately", text: "The converted file is created in browser memory and downloaded directly." }]} note="JPEG cannot contain transparent pixels. Pick a background color before converting transparent PNG or WebP images to JPG." />
    </>
  );
}
