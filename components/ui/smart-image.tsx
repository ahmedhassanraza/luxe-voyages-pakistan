import Image from "next/image";
import { cn } from "@/lib/utils";

const allowedHosts = ["images.unsplash.com"];

function canOptimize(src: string) {
  if (src.startsWith("/")) return true;
  try {
    return allowedHosts.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

export function SmartImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority = false,
  fill = true,
  width,
  height,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
}) {
  if (canOptimize(src)) {
    if (fill) {
      return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} />;
    }
    return (
      <Image
        src={src}
        alt={alt}
        width={width ?? 800}
        height={height ?? 600}
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }
  // Admin-supplied external URLs outside the allow-list render unoptimized.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className={cn(fill && "absolute inset-0 h-full w-full", className)} />;
}
