import { Link } from "react-router-dom";
import Brand from "./Brand";

const tools = [
  ["AI Image Enhancer", "/ai-image-enhancer"],
  ["Image Upscaler", "/image-upscaler"],
  ["Image Compressor", "/image-compressor"],
  ["Image Converter", "/image-converter"],
  ["Resize Image", "/resize-image"],
];

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-intro">
          <Brand footer />
          <p>Private, practical image tools that run on your device.</p>
          <span className="local-badge"><i /> No image uploads</span>
        </div>
        <div>
          <h2>Image tools</h2>
          <ul>
            {tools.map(([label, path]) => <li key={path}><Link to={path}>{label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2>Company</h2>
          <ul>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/privacy">Privacy policy</Link></li>
            <li><Link to="/terms">Terms of use</Link></li>
          </ul>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} PixelBoost AI</span>
        <span>Made for a sharper, more private web.</span>
      </div>
    </footer>
  );
}
