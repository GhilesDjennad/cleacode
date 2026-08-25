"use client";

import Image, { type ImageProps } from "next/image";

type ImageAvecWatermarkProps = Omit<ImageProps, "onContextMenu"> & {
  wrapperClassName?: string;
};

export function ImageAvecWatermark({
  wrapperClassName,
  className,
  ...imageProps
}: ImageAvecWatermarkProps) {
  return (
    <div
      className={`relative h-full w-full select-none ${wrapperClassName ?? ""}`}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Image
        {...imageProps}
        draggable={false}
        className={`pointer-events-none ${className ?? ""}`}
      />

      {/* Filigrane, coin bas-droit, discret */}
      <div className="pointer-events-none absolute bottom-2 right-2 z-10 opacity-20">
        <Image
          src="/images/logo_cleacode_no_background.svg"
          alt=""
          width={70}
          height={16}
          className="drop-shadow-sm"
        />
      </div>
    </div>
  );
}
