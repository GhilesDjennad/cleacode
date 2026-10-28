"use client";

import Image, { type ImageProps } from "next/image";

type ImageAvecWatermarkProps = Omit<ImageProps, "onContextMenu"> & {
  wrapperClassName?: string;
};

export function ImageAvecWatermark({
  wrapperClassName,
  className,
  alt,
  ...imageProps
}: ImageAvecWatermarkProps) {
  return (
    <div
      className={`relative h-full w-full select-none ${wrapperClassName ?? ""}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Image
        {...imageProps}
        alt={alt}
        draggable={false}
        className={`pointer-events-none ${className ?? ""}`}
      />

      {/* Filigrane, centré, discret */}
      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center opacity-15">
        <Image
          src="/images/logo_cleacode_no_background.svg"
          alt=""
          width={140}
          height={32}
          className="h-auto w-1/2 max-w-40 drop-shadow-sm"
        />
      </div>
    </div>
  );
}
