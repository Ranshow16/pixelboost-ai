import Seo from "../components/Seo";

export default function Privacy() {
  return (
    <>
      <Seo title="Privacy Policy" description="PixelBoost AI processes images locally in your browser and does not upload or store your image files." path="/privacy" />
      <article className="container legal-page">
        <header><span className="eyebrow">Legal</span><h1>Privacy Policy</h1><p>Last updated: July 22, 2026</p></header>
        <div className="legal-highlight"><strong>The short version</strong><p>Your images are processed locally on your device. PixelBoost AI does not upload, receive, or store them.</p></div>
        <section><h2>1. Image processing</h2><p>When you choose an image, the website reads it inside your browser using local object URLs, canvas APIs, and—on AI pages—TensorFlow.js. Image pixels are not transmitted to a PixelBoost AI server. Closing or refreshing the page clears the in-memory working state.</p></section>
        <section><h2>2. AI model files</h2><p>The ESRGAN Slim model files are downloaded from the same website to your browser when you start an AI operation. This model download does not include your image. The model runs on your device using WebGL when available or a CPU fallback.</p></section>
        <section><h2>3. Information a host may process</h2><p>Like most websites, the hosting provider may process routine request data such as an IP address, browser type, requested page, and timestamp for security and delivery. PixelBoost AI does not use that request to access your local image.</p></section>
        <section><h2>4. Google AdSense advertising</h2><p>PixelBoost AI uses Google AdSense to fund the website. When advertising is active, Google and its advertising partners may receive routine device and request information and may use cookies, web beacons, IP addresses, or similar identifiers to deliver, measure, protect, and personalize advertising, depending on your settings and consent choices. PixelBoost AI does not send your selected image files or image pixels to Google AdSense.</p></section>
        <section><h2>5. Local storage, cookies, and consent</h2><p>The image tools do not require an account and do not store image history. PixelBoost AI uses local storage to remember the date and remaining balance for daily usage credits; this small record stays in your browser and does not contain image data. Google advertising and the site’s consent controls may also use cookies or local storage. Where required, visitors will be shown consent choices before personalized advertising is served. Visitors in the EEA, the UK, and Switzerland must be handled through a Google-certified consent management platform configured by the site operator.</p></section>
        <section><h2>6. Your choices</h2><p>You may stop image processing at any time by leaving or refreshing the page. You can clear site data in your browser and manage Google ad personalization through your Google account’s ad settings. Because PixelBoost AI does not receive your images, there is no server-side image collection to retrieve or delete.</p></section>
        <section><h2>7. Children’s privacy</h2><p>PixelBoost AI is a general-audience utility and is not directed to children under the age required for independent consent in their country.</p></section>
        <section><h2>8. Changes</h2><p>This policy may change when the service, advertising, analytics, or legal requirements change. The latest version and its update date will remain available on this page.</p></section>
      </article>
    </>
  );
}
