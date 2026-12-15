import Image from "next/image";

export function ProductImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 400px",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-cream-dark text-sm text-forest/50 ${className ?? ""}`}
      >
        No image
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={`object-cover ${className ?? ""}`}
    />
  );
}
