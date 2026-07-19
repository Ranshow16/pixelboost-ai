import { useEffect, useRef } from "react";

const DEFAULT_ADSENSE_CLIENT = "ca-pub-2662716611350416";

export default function AdPlaceholder({ label = "Advertisement", slot }) {
  const adRef = useRef(null);
  const enabled = import.meta.env.VITE_ADS_ENABLED === "true";
  const client = import.meta.env.VITE_ADSENSE_CLIENT || DEFAULT_ADSENSE_CLIENT;
  const validSlot = /^\d+$/.test(slot || "");

  useEffect(() => {
    if (!enabled || !validSlot || !adRef.current || adRef.current.dataset.loaded === "true") return;
    adRef.current.dataset.loaded = "true";
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
  }, [enabled, validSlot]);

  if (!enabled || !validSlot) return null;

  return (
    <aside className="ad-placeholder" aria-label={label}>
      <span>{label}</span>
      <ins
        ref={adRef}
        className="adsbygoogle"
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
