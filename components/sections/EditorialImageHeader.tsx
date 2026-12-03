import Image from "next/image";
import type { ReactNode } from "react";

type EditorialImageHeaderProps = {
  className: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageSizes: string;
  children: ReactNode;
};

export function EditorialImageHeader({
  className,
  image,
  imageWidth,
  imageHeight,
  imageSizes,
  children,
}: EditorialImageHeaderProps) {
  return (
    <section className={`editorial-image-header ${className}`}>
      <Image
        className="editorial-image-header-image"
        src={image}
        alt=""
        width={imageWidth}
        height={imageHeight}
        sizes={imageSizes}
        quality={90}
        preload
      />
      {children}
    </section>
  );
}
