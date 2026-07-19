import { ArrowLeft, SearchX } from "lucide-react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";

export default function NotFound() {
  return (
    <section className="container not-found">
      <Seo title="Page Not Found" description="The requested PixelBoost AI page could not be found." />
      <span><SearchX size={38} /></span><b>404</b><h1>This page missed a few pixels.</h1><p>The link may be outdated, but all of the image tools are still ready for you.</p><Link className="button" to="/"><ArrowLeft size={18} /> Back to home</Link>
    </section>
  );
}
