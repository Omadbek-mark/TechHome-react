import { useEffect, useState } from "react";
import { trimmedPhoto } from "../../lib/catalog/photo";
import { productImage } from "../../lib/catalog/specs";

const FALLBACK = "/icons/favicon.svg";

/** Appliance photo without its white margins, so it can stand on a floor or shelf. */
export default function ProductPhoto({ path, alt, className = "" }: { path?: string; alt: string; className?: string }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let active = true;
    setSrc(undefined);
    if (!path) setSrc(FALLBACK);
    else void trimmedPhoto(productImage(path)).then(value => { if (active) setSrc(value); });
    return () => { active = false; };
  }, [path]);
  return <img className={`product-photo ${src ? "is-ready" : ""} ${className}`} src={src} alt={alt} onError={() => setSrc(FALLBACK)} />;
}
