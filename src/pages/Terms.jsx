import Seo from "../components/Seo";

export default function Terms() {
  return (
    <>
      <Seo title="Terms of Use" description="Read the rules, responsibilities, and realistic limitations for using PixelBoost AI image tools." path="/terms" />
      <article className="container legal-page">
        <header><span className="eyebrow">Legal</span><h1>Terms of Use</h1><p>Last updated: July 22, 2026</p></header>
        <section><h2>1. Acceptance</h2><p>By using PixelBoost AI, you agree to these terms. If you do not agree, do not use the website.</p></section>
        <section><h2>2. Permission to process images</h2><p>You may only process images you own or have permission to use. You are responsible for respecting copyright, privacy, publicity, trademark, and other applicable rights.</p></section>
        <section><h2>3. Prohibited uses</h2><p>Do not use the tools to violate law, harm others, create deceptive or abusive material, infringe rights, bypass security, or interfere with the website. PixelBoost AI does not provide a watermark-removal tool.</p></section>
        <section><h2>4. AI limitations</h2><p>Neural enhancement estimates plausible visual patterns. It does not guarantee recovery of text, faces, evidence, or details that were never present in the source. Outputs can contain artifacts or inaccurate reconstructed detail and should not be treated as forensic truth.</p></section>
        <section><h2>5. Accounts</h2><p>An account is optional. You must provide accurate information, protect your sign-in credentials, and promptly report suspected unauthorized use. You may not create accounts to evade limits, impersonate another person, or abuse the service. PixelBoost AI may suspend accounts involved in fraud, security attacks, or repeated violations of these terms.</p></section>
        <section><h2>6. Daily credits and limits</h2><p>Free usage is managed with a daily credit allowance stored on your device for guests or synchronized with your account when signed in. Credit costs, refill amounts, and tool limits may change to protect performance and keep the service sustainable. Failed processing attempts are intended to be refunded automatically. Credits have no cash value and cannot be transferred.</p></section>
        <section><h2>7. Availability</h2><p>The website is provided on an "as available" basis. Browser support, device memory, graphics drivers, network services, and image complexity can affect processing. Features, limits, and availability may change.</p></section>
        <section><h2>8. No warranties</h2><p>To the extent allowed by law, PixelBoost AI makes no warranty that outputs will be error-free, suitable for a particular purpose, or identical across devices. Keep your original files and review every output before relying on it.</p></section>
        <section><h2>9. Limitation of liability</h2><p>To the extent allowed by law, the operator is not liable for indirect, incidental, special, consequential, or lost-data damages arising from use of the website. Some jurisdictions do not allow all limitations, so mandatory local rights still apply.</p></section>
        <section><h2>10. Changes</h2><p>These terms may be updated as the service changes. The current version and its update date will remain available on this page.</p></section>
      </article>
    </>
  );
}
