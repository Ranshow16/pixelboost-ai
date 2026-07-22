import { AlertTriangle, Download, RotateCcw, Sparkles, ZoomIn } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import AdPlaceholder from "./AdPlaceholder";
import ComparisonSlider from "./ComparisonSlider";
import ImageDetails from "./ImageDetails";
import PageHero from "./PageHero";
import ProgressBar from "./ProgressBar";
import Seo from "./Seo";
import ToolContent from "./ToolContent";
import UploadZone from "./UploadZone";
import useImageFile from "../hooks/useImageFile";
import useObjectUrl from "../hooks/useObjectUrl";
import { CREDIT_COSTS } from "../context/credits";
import useCredits from "../context/useCredits";
import { AI_LIMITS, dataUrlToBlob, downloadBlob, humanizeError, makeOutputName } from "../utils/image";

export default function AiTool({ mode }) {
  const isEnhancer = mode === "enhance";
  const copy = useMemo(() => isEnhancer ? {
    title: "AI Image Enhancer",
    eyebrow: "Neural detail enhancement",
    description: "Improve edges and clarity while creating a true 2× output with a lightweight ESRGAN neural network—entirely in your browser.",
    action: "Enhance with AI",
    output: "Enhanced",
    suffix: "enhanced-2x",
    path: "/ai-image-enhancer",
    seo: "Enhance image detail with a real ESRGAN model running privately in your browser. Free, local, and no uploads.",
  } : {
    title: "Image Upscaler",
    eyebrow: "Real 2× AI upscaling",
    description: "Double the width and height of your image with neural super-resolution instead of ordinary interpolation.",
    action: "Upscale image 2×",
    output: "Upscaled 2×",
    suffix: "upscaled-2x",
    path: "/image-upscaler",
    seo: "Upscale images to 2× resolution with ESRGAN neural super-resolution, processed locally in your browser.",
  }, [isEnhancer]);

  const { asset, error, setError, selectFile, clear } = useImageFile(AI_LIMITS);
  const { url: resultUrl, setBlob, clearUrl } = useObjectUrl();
  const [resultBlob, setResultBlob] = useState(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("");
  const [backend, setBackend] = useState("");
  const [zoom, setZoom] = useState(1);
  const abortRef = useRef(null);
  const { credits, completeCredits, refundCredits, reserveCredits } = useCredits();

  useEffect(() => () => abortRef.current?.abort(), []);

  const reset = () => {
    abortRef.current?.abort();
    setBusy(false);
    clear();
    clearUrl();
    setResultBlob(null);
    setProgress(0);
    setStatus("");
    setBackend("");
  };

  const chooseFile = async (file) => {
    reset();
    await selectFile(file);
  };

  const processImage = async () => {
    if (!asset || busy) return;
    let reservation;
    try {
      reservation = await reserveCredits(CREDIT_COSTS.ai);
    } catch {
      setError("We could not check your account credits. Please try again.");
      return;
    }
    if (!reservation) {
      setError(`You need ${CREDIT_COSTS.ai} credits for this AI tool. You have ${credits}; your free balance resets automatically each day.`);
      return;
    }
    setBusy(true);
    setError("");
    clearUrl();
    setResultBlob(null);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const { runAiUpscale } = await import("../services/aiUpscaler");
      const result = await runAiUpscale(asset.url, {
        signal: controller.signal,
        onProgress: (amount, label) => {
          setProgress(amount);
          setStatus(label);
        },
      });
      const blob = await dataUrlToBlob(result.dataUrl);
      setBlob(blob);
      setResultBlob(blob);
      setBackend(result.backend);
      await completeCredits(reservation);
    } catch (processingError) {
      await refundCredits(reservation);
      if (!controller.signal.aborted) setError(humanizeError(processingError, "AI processing failed. Try a smaller image."));
    } finally {
      if (!controller.signal.aborted) setBusy(false);
      abortRef.current = null;
    }
  };

  const download = () => {
    try {
      downloadBlob(resultBlob, makeOutputName(asset.file.name, copy.suffix, "image/png"));
    } catch (downloadError) {
      setError(humanizeError(downloadError, "The download could not start."));
    }
  };

  const outputDimensions = asset ? { width: asset.width * 2, height: asset.height * 2 } : null;

  return (
    <>
      <Seo title={copy.title} description={copy.seo} path={copy.path} />
      <PageHero eyebrow={copy.eyebrow} title={copy.title} description={copy.description} icon={Sparkles} />
      <section className="container tool-workspace">
        {!asset ? (
          <UploadZone onFile={chooseFile} error={error} limitText="JPG, PNG or WebP · Up to 5 MB, 1.2 MP" />
        ) : (
          <div className="workspace-card">
            <div className="workspace-card__top">
              <div><span className="eyebrow">Your image</span><h2>{resultUrl ? "Compare the result" : "Ready to process"}</h2></div>
              <button className="button button--ghost button--small" type="button" onClick={reset} disabled={busy}><RotateCcw size={17} /> Start over</button>
            </div>
            <ImageDetails asset={asset} output={outputDimensions} />
            {resultUrl ? (
              <>
                <ComparisonSlider before={asset.url} after={resultUrl} afterLabel={copy.output} zoom={zoom} />
                <div className="result-toolbar">
                  <label className="zoom-control" htmlFor="result-zoom"><ZoomIn size={17} /> Zoom <input id="result-zoom" type="range" min="1" max="2" step="0.1" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label>
                  <span className="backend-badge">Processed with {backend === "webgl" ? "WebGL acceleration" : "CPU fallback"}</span>
                  <button className="button" type="button" onClick={download}><Download size={18} /> Download PNG</button>
                </div>
              </>
            ) : (
              <div className="preview-panel">
                <img src={asset.url} alt="Selected image preview" />
                {busy ? <ProgressBar value={progress} label={status} /> : (
                  <div className="process-panel">
                    <div><b>2× ESRGAN Slim</b><span>{asset.width} × {asset.height} → {outputDimensions.width} × {outputDimensions.height}</span></div>
                    <button className="button" type="button" onClick={processImage}><Sparkles size={18} /> {copy.action} <span className="button-credit">{CREDIT_COSTS.ai} credits</span></button>
                  </div>
                )}
              </div>
            )}
            {error && <div className="error-message" role="alert">{error}</div>}
            <div className="device-warning"><AlertTriangle size={17} /><span><b>Designed for everyday devices.</b> AI runs in small patches to reduce memory use. CPU processing can take several minutes.</span></div>
          </div>
        )}
      </section>
      <AdPlaceholder slot={import.meta.env.VITE_ADSENSE_SLOT_TOOL} />
      <ToolContent
        title={isEnhancer ? "Real enhancement, without the upload" : "More pixels from a real neural model"}
        intro={isEnhancer ? "ESRGAN Slim analyzes local patterns to reconstruct a sharper 2× image. It is useful for small graphics, illustrations, and reasonably clear photos." : "Unlike a standard resize, neural super-resolution estimates useful high-resolution patterns learned from image data."}
        steps={[
          { title: "Choose a supported image", text: "Use a JPG, PNG, or WebP within the clearly displayed safety limits." },
          { title: "Process on your device", text: "The model is loaded only when you start and handles the image in memory-safe patches." },
          { title: "Compare and download", text: "Inspect the before-and-after view, then save a full-resolution PNG." },
        ]}
        note="AI cannot recover text, faces, or details that were never present in the source. Results vary by image and device."
      />
    </>
  );
}
