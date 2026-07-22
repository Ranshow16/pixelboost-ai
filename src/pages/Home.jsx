import { ArrowRight, Check, ChevronDown, Clock3, Coins, FileDown, Gauge, Image, LockKeyhole, Maximize2, RefreshCw, ShieldCheck, Sparkles, UploadCloud, WandSparkles, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import AdPlaceholder from "../components/AdPlaceholder";
import Seo from "../components/Seo";
import ToolCard from "../components/ToolCard";

const tools = [
  { title: "AI Image Enhancer", description: "Reconstruct sharper detail with a real 2× ESRGAN model.", path: "/ai-image-enhancer", icon: Sparkles, badge: "AI" },
  { title: "Image Upscaler", description: "Create a true 2× neural super-resolution output.", path: "/image-upscaler", icon: Maximize2, badge: "2×" },
  { title: "Image Compressor", description: "Shrink file sizes with quality and format controls.", path: "/image-compressor", icon: Gauge },
  { title: "Image Converter", description: "Convert between JPG, PNG, and modern WebP.", path: "/image-converter", icon: RefreshCw },
  { title: "Resize Image", description: "Set exact pixels or percentages with Pica resampling.", path: "/resize-image", icon: Image },
];

const schema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "PixelBoost AI",
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Any modern web browser",
  description: "Private browser-based tools to enhance, upscale, compress, convert, and resize images.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function Home() {
  return (
    <>
      <Seo title="PixelBoost AI" description="Enhance, upscale, compress, convert, and resize images privately in your browser. Free tools, real local processing, and no uploads." path="/" jsonLd={schema} />
      <section className="home-hero">
        <div className="hero-glow hero-glow--one" /><div className="hero-glow hero-glow--two" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="announcement"><i /><b>Private by design</b><em />Every pixel stays on your device</span>
            <h1>Sharper images.<br /><span>Zero uploads.</span></h1>
            <p>Enhance, upscale, compress, convert, and resize images with professional tools that work entirely inside your browser. Start with 10 free credits every day.</p>
            <div className="hero-actions"><Link className="button button--large" to="/ai-image-enhancer"><Sparkles size={19} /> Enhance an image</Link><a className="button button--ghost button--large" href="#tools">Explore all tools <ArrowRight size={18} /></a></div>
            <div className="hero-trust"><span><Check size={15} /> No account</span><span><Check size={15} /> No watermark</span><span><Check size={15} /> 10 credits daily</span></div>
          </div>
          <div className="hero-product" aria-label="PixelBoost AI local processing preview">
            <div className="product-window">
              <div className="product-window__bar"><span><i /><i /><i /></span><small>pixelboost.ai / enhance</small><ShieldCheck size={16} /></div>
              <div className="product-window__body">
                <div className="mini-upload"><span><UploadCloud size={23} /></span><div><b>Image ready</b><small>mountain-photo.jpg · 1.8 MB</small></div><i><Check size={15} /></i></div>
                <div className="mini-compare">
                  <div className="pixel-scene pixel-scene--before"><span>BEFORE</span><i /><b /></div>
                  <div className="pixel-scene pixel-scene--after"><span>AFTER</span><i /><b /></div>
                  <em>2×</em>
                </div>
                <div className="mini-progress"><div><span>ESRGAN enhancement</span><b>Complete</b></div><i><em /></i></div>
              </div>
            </div>
            <div className="floating-card floating-card--privacy"><LockKeyhole size={19} /><div><b>Processed locally</b><span>Nothing was uploaded</span></div></div>
            <div className="floating-card floating-card--result"><Zap size={19} /><div><b>2× resolution</b><span>Neural super-resolution</span></div></div>
          </div>
        </div>
      </section>

      <section className="trust-strip"><div className="container"><span>Built for privacy-conscious creators</span><div><b><LockKeyhole size={17} /> Local processing</b><b><ShieldCheck size={17} /> No image storage</b><b><Zap size={17} /> Lightweight tools</b><b><FileDown size={17} /> Direct download</b></div></div></section>

      <section className="section container" id="tools">
        <div className="section-heading"><div><span className="eyebrow">Everything you need</span><h2>Five tools. One private workspace.</h2></div><p>From neural enhancement to everyday optimization, choose a focused tool and keep complete control of your files.</p></div>
        <div className="tool-grid">{tools.map((tool) => <ToolCard key={tool.path} {...tool} />)}<Link className="tool-card tool-card--privacy" to="/privacy"><div className="tool-card__top"><span className="tool-card__icon"><LockKeyhole size={23} /></span><small>Promise</small></div><h3>Your files stay yours</h3><p>Learn exactly how local processing protects every image.</p><span className="tool-card__link">Read our privacy policy <ArrowRight size={17} /></span></Link></div>
      </section>

      <AdPlaceholder slot={import.meta.env.VITE_ADSENSE_SLOT_HOME} />

      <section className="section container credit-showcase">
        <div className="credit-showcase__intro">
          <span className="credit-showcase__icon"><Coins size={28} /></span>
          <span className="eyebrow">Simple, fair access</span>
          <h2>Professional image tools, refreshed every day.</h2>
          <p>Daily credits keep the experience fast and sustainable while giving every visitor useful image processing without an account.</p>
        </div>
        <div className="credit-showcase__grid">
          <article><span><Clock3 /></span><b>10 free credits</b><p>Your balance resets automatically at midnight on your device.</p></article>
          <article><span><Sparkles /></span><b>3 credits for AI</b><p>Enhancement and neural 2× upscaling use the larger AI allowance.</p></article>
          <article><span><Zap /></span><b>1 credit for essentials</b><p>Compress, convert, and resize images for one credit per result.</p></article>
        </div>
      </section>

      <section className="section section--tinted"><div className="container benefits-grid"><div className="benefits-visual"><div className="privacy-orbit"><span><LockKeyhole size={30} /></span><i className="orbit-dot orbit-dot--one" /><i className="orbit-dot orbit-dot--two" /><i className="orbit-dot orbit-dot--three" /></div><div className="privacy-stat"><b>0</b><span>images uploaded<br />to our servers</span></div></div><div className="benefits-copy"><span className="eyebrow">Privacy is the feature</span><h2>Your image never takes a trip across the internet.</h2><p>Traditional online editors upload your file before doing any work. PixelBoost AI uses modern browser capabilities to process it on the device already in your hands.</p><ul><li><ShieldCheck /><span><b>No server uploads</b>Your image stays in local browser memory.</span></li><li><LockKeyhole /><span><b>No image storage</b>There is no gallery, history, or cloud copy.</span></li><li><Zap /><span><b>No account required</b>Open a tool and start immediately.</span></li></ul><Link className="text-link" to="/privacy">See how privacy works <ArrowRight size={17} /></Link></div></div></section>

      <section className="section container"><div className="center-heading"><span className="eyebrow">Three simple steps</span><h2>From upload to download—without the upload.</h2></div><div className="steps-grid"><article><span>01</span><i><UploadCloud /></i><h3>Choose your image</h3><p>Drop in a JPG, PNG, or WebP that fits the tool’s visible safety limits.</p></article><article><span>02</span><i><WandSparkles /></i><h3>Process locally</h3><p>Your browser handles the work. AI libraries load only on the pages that need them.</p></article><article><span>03</span><i><FileDown /></i><h3>Preview and save</h3><p>Review the exact result, then download it directly to your device.</p></article></div></section>

      <section className="section container faq-section"><div><span className="eyebrow">Questions, answered</span><h2>Good to know before you start.</h2><p>PixelBoost AI is intentionally straightforward about what each tool does.</p></div><div className="faq-list"><details open><summary>Are my images uploaded anywhere?<ChevronDown /></summary><p>No. The tools read and process your images locally in browser memory. AI model files may be downloaded to your browser, but your image is never sent with them.</p></details><details><summary>Is the enhancer really using AI?<ChevronDown /></summary><p>Yes. The enhancer and upscaler use the open-source ESRGAN Slim 2× neural network through TensorFlow.js. The compressor, converter, and resizer are clearly described as conventional browser tools.</p></details><details><summary>Why are AI input sizes limited?<ChevronDown /></summary><p>Neural image processing needs much more memory than normal editing. Conservative limits keep everyday laptops and phones responsive.</p></details><details><summary>Can AI recover missing detail?<ChevronDown /></summary><p>No tool can guarantee recovery of information that was never in the original. The model estimates plausible high-resolution patterns, so results vary.</p></details><details><summary>Which browsers work best?<ChevronDown /></summary><p>Current Chrome, Edge, Firefox, and Safari are recommended. WebGL acceleration gives the best AI performance; a slower CPU fallback is available.</p></details></div></section>

      <section className="container final-cta"><div><span className="eyebrow">Ready when you are</span><h2>Give your image a private boost.</h2><p>Start with real AI enhancement or pick any tool—no account, no upload, no fuss.</p></div><Link className="button button--large" to="/ai-image-enhancer"><Sparkles size={19} /> Enhance an image</Link></section>
    </>
  );
}
