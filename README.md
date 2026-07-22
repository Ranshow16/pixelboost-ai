# PixelBoost AI

PixelBoost AI is a production-ready React and Vite website for private image enhancement and optimization. Images are processed inside the visitor's browser and are never uploaded to an application server.

## Features

- **AI Image Enhancer** — real 2× neural enhancement with ESRGAN Slim, patch processing, WebGL acceleration, CPU fallback, progress, comparison, zoom, reset, and PNG download.
- **Image Upscaler** — real 2× neural super-resolution using the same shared AI engine.
- **Image Compressor** — JPG, PNG, and WebP input; adjustable lossy quality; output format controls; size comparison; transparency-safe PNG/WebP output.
- **Image Converter** — conversions between JPG, PNG, and WebP, with a selectable background when exporting transparent images to JPG.
- **Resize Image** — exact dimensions, aspect-ratio locking, percentage mode, presets, and high-quality Pica resampling.
- **Optional accounts** — email/password and Google sign-in through Supabase Auth, with secure account-backed daily credit balances.
- **Daily credit system** — 10 free credits per day, guest-device or signed-in synchronization, clear costs, and automatic refunds after failed processing.
- Responsive navigation, accessible controls, useful tool content, policy pages, 404 page, SEO metadata, structured data, sitemap, manifest, and disabled-by-default ad placements.

## Technology

- React 19 and React Router
- Vite 8
- TensorFlow.js
- UpscalerJS with `@upscalerjs/esrgan-slim/2x`
- Pica
- React Dropzone
- Lucide React
- Supabase Auth and PostgreSQL Row Level Security
- Standard CSS (no runtime CSS framework)

## Privacy approach

Selected images are represented by local object URLs and processed in browser memory with Canvas, Pica, or TensorFlow.js. No application code sends image files to a server. The ESRGAN model is served as a static file from this project and downloaded only when an AI operation starts. Object URLs, temporary canvases, model state, and TensorFlow variables are released after use.

Hosting providers can still receive ordinary web request data such as IP address, user agent, path, and timestamp. If analytics or advertising are enabled later, update the privacy policy and consent flow for the intended jurisdictions.

## Install and run

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173`.

Quality checks:

```bash
npm run lint
npm run build
npm run preview
```

The production output is written to `dist/`.

## AI model

The enhancer and upscaler use **ESRGAN Slim 2×** from `@upscalerjs/esrgan-slim`, executed through UpscalerJS and TensorFlow.js. Model files are copied into `public/models/esrgan-slim/x2/` so the deployed website serves them from its own origin. The engine is dynamically imported only after the user starts AI processing.

Processing attempts TensorFlow.js WebGL first, then falls back to CPU. Images are split into 32-pixel patches with padding to reduce peak graphics memory use. A 4× option is intentionally not shown because reliable performance was not established for the target low-end hardware.

## Input limits

AI tools:

- JPG, PNG, or WebP
- Maximum 5 MB
- Maximum 1.2 megapixels
- Maximum 1,400 pixels on the longest side
- Output is a 2× PNG

Compressor, converter, and resize tools:

- JPG, PNG, or WebP
- Maximum 20 MB
- Maximum 36 megapixels
- Maximum 10,000 pixels on the longest input side
- Resize output is limited to 40 megapixels and 12,000 pixels per side

Limits are intentionally conservative to keep modest laptops and integrated graphics responsive.

## Browser and device limitations

- Current Chrome, Edge, Firefox, and Safari are recommended.
- WebGL gives the best AI performance. CPU fallback can take several minutes.
- Neural processing may still fail on devices with very little available memory or restrictive graphics drivers.
- AI super-resolution estimates plausible patterns; it cannot guarantee recovery of detail that never existed in the source.
- Canvas export can differ slightly between browser engines, especially JPEG and WebP compression.
- Very large non-AI images can temporarily consume several times their compressed file size in memory.

## Environment configuration

Copy `.env.example` to `.env.local` for local overrides:

```env
VITE_ADS_ENABLED=false
VITE_ADSENSE_CLIENT=
VITE_ADSENSE_SLOT_HOME=
VITE_ADSENSE_SLOT_TOOL=
VITE_ANALYTICS_ID=
VITE_SITE_URL=https://your-domain.example
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
VITE_GOOGLE_AUTH_ENABLED=false
```

Values prefixed with `VITE_` are public at build time. Never place secrets in them.

## Accounts and secure credits

Accounts are optional: guests retain a device-local balance, while signed-in visitors receive a server-validated daily balance that follows them across devices. Image files remain local to the browser in both modes.

To configure accounts in a new Supabase project:

1. Run `supabase/schema.sql` in the Supabase SQL Editor.
2. Add the project URL and publishable key to the two `VITE_SUPABASE_*` variables above.
3. Set the Supabase Auth Site URL to the production origin and add local development redirect URLs.
4. Enable email/password and any desired OAuth providers in Supabase Auth.
5. For Google sign-in, register Supabase's `/auth/v1/callback` URL in a Google Cloud Web OAuth client, then save its client ID and secret in Supabase. Set `VITE_GOOGLE_AUTH_ENABLED=true` only after the provider works. Never add that Google client secret to a Vite environment variable.

The SQL schema enables Row Level Security and exposes only authenticated RPC functions for reserving, completing, and refunding credits. The browser never receives database administrator credentials.

## Google AdSense

The official AdSense account script and `public/ads.txt` are configured for publisher `pub-2662716611350416`. This is enough for AdSense site verification and Auto ads after the site is deployed and approved.

To finish Auto ads:

1. Deploy the website and add its public domain in AdSense.
2. Complete the AdSense ownership/code check.
3. In **Ads**, enable Auto ads for the deployed domain.
4. In **Privacy & messaging**, configure Google's certified consent message for applicable visitors, including the EEA, UK, and Switzerland.
5. Confirm that `https://your-domain.example/ads.txt` displays the Google seller declaration.

Optional manual responsive units are prepared between homepage sections and below every image-tool workspace. Create two display ad units in AdSense and add their numeric slot IDs in Vercel:

```env
VITE_ADS_ENABLED=true
VITE_ADSENSE_CLIENT=ca-pub-2662716611350416
VITE_ADSENSE_SLOT_HOME=YOUR_HOME_SLOT_ID
VITE_ADSENSE_SLOT_TOOL=YOUR_TOOL_SLOT_ID
```

Manual slots render nothing until valid numeric IDs are provided, so no fake ads or empty placeholder boxes appear. Auto ads do not require these slot IDs.

Do not place standard AdSense units inside custom popups. For an optional rewarded-ad experience, use AdSense's official Offerwall controls in **Privacy & messaging** after the site is approved.

## Deploy to Vercel

### Dashboard method

1. Push this `pixelboost-ai` folder to a Git repository on GitHub, GitLab, or Bitbucket.
2. Sign in at [vercel.com](https://vercel.com) and choose **Add New → Project**.
3. Import the repository. If this project is in a larger repository, set **Root Directory** to `pixelboost-ai`.
4. Vercel should detect Vite. Confirm **Build Command** is `npm run build` and **Output Directory** is `dist`.
5. Add `VITE_SITE_URL` with the final public origin. Add the optional manual AdSense variables only after creating real ad units.
6. Select **Deploy**.
7. After the first deployment, replace `https://pixelboost-ai.vercel.app` in `public/sitemap.xml` and `public/robots.txt` with the assigned production domain, then redeploy.
8. Test direct refreshes on every route and submit `/sitemap.xml` in Google Search Console when ready.

### Vercel CLI method

```bash
npm install -g vercel
vercel
vercel --prod
```

The included `vercel.json` sends client-side routes to `index.html` while allowing static assets and the local AI model to be cached normally.

## SEO checklist before launch

- Set `VITE_SITE_URL` to the exact production origin.
- Replace the placeholder sitemap/robots domain after Vercel assigns the project URL.
- Add the site owner's contact email or contact page to Privacy Policy and Terms of Use.
- Add the operator's legal name and jurisdiction to Terms of Use.
- Connect Google Search Console and verify ownership.
- Keep `public/og.png` when the brand remains unchanged; regenerate it after a major rebrand.

## Troubleshooting

### The AI model does not load

Confirm `public/models/esrgan-slim/x2/model.json` and `group1-shard1of1.bin` exist in the deployed build. Clear the browser cache, disable aggressive content blockers for the site, and retry on a stable connection.

### AI processing is slow

Use a smaller input and keep the tab visible. Verify hardware acceleration is enabled in the browser. CPU fallback is supported but substantially slower than WebGL.

### The browser reports a memory or texture error

Close memory-heavy tabs, choose a smaller image, and retry. Input limits reduce this risk but cannot eliminate device-specific graphics limits.

### A transparent image has a white background

PNG and WebP preserve transparency. JPEG cannot; select PNG/WebP or choose the intended JPEG background color in the converter.

### A direct URL returns 404 in production

Deploy with the included `vercel.json`, ensure Vercel's Root Directory points at this project, and redeploy so the SPA rewrite is applied.

### Lint or build fails after changing dependencies

Remove `node_modules`, run `npm install`, then run `npm run lint` and `npm run build` again. Do not remove the ESRGAN files from `public/models/`.

## License notes

Review the licenses of React, TensorFlow.js, UpscalerJS, ESRGAN Slim, Pica, React Dropzone, and Lucide React before public redistribution. The project itself does not include a separate license grant.
