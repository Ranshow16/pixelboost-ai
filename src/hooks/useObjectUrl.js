import { useCallback, useEffect, useRef, useState } from "react";
import { revokeUrl } from "../utils/image";

export default function useObjectUrl() {
  const [url, setUrl] = useState("");
  const current = useRef("");

  const setBlob = useCallback((blob) => {
    revokeUrl(current.current);
    const next = blob ? URL.createObjectURL(blob) : "";
    current.current = next;
    setUrl(next);
    return next;
  }, []);

  const clearUrl = useCallback(() => {
    revokeUrl(current.current);
    current.current = "";
    setUrl("");
  }, []);

  useEffect(() => () => revokeUrl(current.current), []);

  return { url, setBlob, clearUrl };
}
