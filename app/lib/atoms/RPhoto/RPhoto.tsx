import clsx from "clsx";
import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

export type RPhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  /** Decorative photos pass `alt=""`. */
  alt: string;
  /**
   * Load only when the photo comes within 800px of the viewport (closing
   * sections, below-the-fold art). Default: load straight away.
   */
  lazy?: boolean;
  src: string;
};

/**
 * Photo that adds the class `in` once it has loaded, so page CSS can fade it
 * in (e.g. `.tcta .bg img{opacity:0}` / `.tcta .bg img.in{opacity:.7}`).
 * The fade itself lives in the page's CSS, as in the design.
 */
export function RPhoto({ className, lazy = false, src, ...rest }: RPhotoProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [activeSrc, setActiveSrc] = useState<string | undefined>(
    lazy ? undefined : src
  );
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(false);
    if (!lazy) {
      setActiveSrc(src);
      return;
    }

    const img = imgRef.current;
    if (!img) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActiveSrc(src);
          observer.disconnect();
        }
      },
      { rootMargin: "800px" }
    );
    observer.observe(img);
    return () => observer.disconnect();
  }, [lazy, src]);

  // An image can finish loading before hydration attaches onLoad.
  useEffect(() => {
    const img = imgRef.current;
    if (activeSrc && img?.complete && img.naturalWidth > 0) setIsLoaded(true);
  }, [activeSrc]);

  return (
    // eslint-disable-next-line jsx-a11y/alt-text -- alt is required by the props type
    <img
      {...rest}
      className={clsx(className, isLoaded && "in") || undefined}
      onLoad={() => setIsLoaded(true)}
      ref={imgRef}
      src={activeSrc}
    />
  );
}
