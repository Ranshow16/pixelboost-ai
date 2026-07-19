import { useCallback, useEffect, useRef, useState } from "react";
import { inspectImageFile, revokeUrl, STANDARD_LIMITS } from "../utils/image";

export default function useImageFile(limits = STANDARD_LIMITS) {
  const [asset, setAsset] = useState(null);
  const [error, setError] = useState("");
  const currentUrl = useRef("");

  const clear = useCallback(() => {
    revokeUrl(currentUrl.current);
    currentUrl.current = "";
    setAsset(null);
    setError("");
  }, []);

  const selectFile = useCallback(
    async (file) => {
      setError("");
      try {
        const nextAsset = await inspectImageFile(file, limits);
        revokeUrl(currentUrl.current);
        currentUrl.current = nextAsset.url;
        setAsset(nextAsset);
        return nextAsset;
      } catch (selectionError) {
        setError(selectionError instanceof Error ? selectionError.message : "This file could not be opened.");
        return null;
      }
    },
    [limits],
  );

  useEffect(() => () => revokeUrl(currentUrl.current), []);

  return { asset, error, setError, selectFile, clear };
}
