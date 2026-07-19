import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import SiteLayout from "./layouts/SiteLayout";

const Home = lazy(() => import("./pages/Home"));
const Enhance = lazy(() => import("./pages/Enhance"));
const Upscale = lazy(() => import("./pages/Upscale"));
const Compress = lazy(() => import("./pages/Compress"));
const Convert = lazy(() => import("./pages/Convert"));
const Resize = lazy(() => import("./pages/Resize"));
const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const NotFound = lazy(() => import("./pages/NotFound"));

function RouteFallback() {
  return (
    <div className="route-loader" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>Opening PixelBoost AI…</span>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/ai-image-enhancer" element={<Enhance />} />
          <Route path="/image-upscaler" element={<Upscale />} />
          <Route path="/image-compressor" element={<Compress />} />
          <Route path="/image-converter" element={<Convert />} />
          <Route path="/resize-image" element={<Resize />} />
          <Route path="/about" element={<About />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
