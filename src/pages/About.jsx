import { Cpu, Heart, LockKeyhole, Scale, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";

export default function About() {
  return (
    <>
      <Seo title="About" description="Learn why PixelBoost AI builds honest, private, browser-based image tools for everyday devices." path="/about" />
      <section className="legal-hero container"><span className="eyebrow">About PixelBoost AI</span><h1>Useful image tools should respect the image—and its owner.</h1><p>PixelBoost AI is a privacy-first toolkit for creators, students, marketers, and anyone who needs a better image without handing it to a server.</p></section>
      <section className="container values-grid"><article><LockKeyhole /><h2>Private by architecture</h2><p>Image data stays in browser memory. We designed the workflow around local processing from the first click.</p></article><article><Scale /><h2>Honest by description</h2><p>Only the enhancer and upscaler are called AI. Compression, conversion, and resizing are accurately described as browser image processing.</p></article><article><Cpu /><h2>Practical by default</h2><p>Conservative limits, patch processing, and lazy loading keep the experience usable on modest hardware.</p></article><article><Heart /><h2>Accessible by intent</h2><p>Clear copy, keyboard controls, visible focus, strong contrast, and responsive layouts are part of the product.</p></article></section>
      <section className="container prose-card"><h2>What powers the AI tools?</h2><p>The AI Image Enhancer and Image Upscaler use the open-source <strong>ESRGAN Slim 2×</strong> model through UpscalerJS and TensorFlow.js. It performs neural super-resolution in small patches. PixelBoost AI first attempts WebGL acceleration and falls back to CPU processing when needed.</p><p>The other tools use browser-native canvas encoding or the open-source Pica resampling library. No paid API, billing account, or server-side image pipeline is required.</p><div className="prose-actions"><Link className="button" to="/ai-image-enhancer"><Sparkles size={18} /> Try the AI enhancer</Link><Link className="button button--ghost" to="/privacy">Read our privacy policy</Link></div></section>
    </>
  );
}
