let activeUpscaler = null;

export function cancelAiUpscale() {
  activeUpscaler?.abort();
}

export async function runAiUpscale(source, { onProgress, signal } = {}) {
  onProgress?.(5, "Loading the AI engine…");
  const [tfModule, upscalerModule, modelModule] = await Promise.all([
    import("@tensorflow/tfjs"),
    import("upscaler"),
    import("@upscalerjs/esrgan-slim/2x"),
  ]);
  const tf = tfModule.default || tfModule;
  const Upscaler = upscalerModule.default;
  const packagedModel = modelModule.default;

  let backend = "cpu";
  try {
    const webglReady = await tf.setBackend("webgl");
    if (!webglReady) throw new Error("WebGL backend unavailable");
    await tf.ready();
    backend = "webgl";
  } catch {
    const cpuReady = await tf.setBackend("cpu");
    if (!cpuReady) throw new Error("This browser cannot start TensorFlow.js.");
    await tf.ready();
  }

  onProgress?.(13, backend === "webgl" ? "Loading the ESRGAN model…" : "Using the slower CPU fallback…");
  const model = {
    ...packagedModel,
    path: `${import.meta.env.BASE_URL}models/esrgan-slim/x2/model.json`,
  };
  const upscaler = new Upscaler({ model });
  activeUpscaler = upscaler;

  try {
    await upscaler.ready;
    onProgress?.(22, "Model ready. Enhancing image patches…");
    const result = await upscaler.upscale(source, {
      patchSize: 32,
      padding: 2,
      awaitNextFrame: true,
      signal,
      progress: (amount) => {
        onProgress?.(22 + amount * 76, "Enhancing image patches…");
      },
    });
    onProgress?.(100, "Enhanced image ready");
    return { dataUrl: result, backend };
  } catch (error) {
    if (signal?.aborted) throw new DOMException("Processing was cancelled.", "AbortError");
    if (/texture|memory|allocation|WebGL/i.test(error?.message || "")) {
      throw new Error("Your device ran out of graphics memory. Try a smaller image.");
    }
    if (/fetch|model|network|load/i.test(error?.message || "")) {
      throw new Error("The AI model could not load. Check your connection and try again.");
    }
    throw error;
  } finally {
    activeUpscaler = null;
    await upscaler.dispose().catch(() => {});
    tf.disposeVariables();
  }
}
