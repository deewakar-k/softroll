import { useEffect, useState } from "react";

const bezel = 14; // How far in from the edge the glass curves.
const bend = 9; // The furthest it shifts what's behind it.

// Clear glass that bends the page behind it near its edges, like a lens. Only
// Chromium can run an SVG filter on a backdrop. Others keep the frosted base.
export function Glass({ width, height }: { width: number; height: number }) {
  const [map, setMap] = useState<string>();

  useEffect(() => {
    if (width && height && /Chrome\//.test(navigator.userAgent)) {
      setMap(lensMap(width, height));
    }
  }, [width, height]);

  return (
    <>
      {map && (
        <svg aria-hidden="true" className="absolute size-0">
          <filter
            id="glass-lens"
            filterUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={width}
            height={height}
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={map}
              x="0"
              y="0"
              width={width}
              height={height}
              preserveAspectRatio="none"
              result="map"
            />
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="0.8"
              result="page"
            />
            <feDisplacementMap
              in="page"
              in2="map"
              scale={bend * 2}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </svg>
      )}
      <span
        aria-hidden="true"
        data-lens={map ? "" : undefined}
        style={{
          width,
          height,
          backdropFilter: map ? "url(#glass-lens) saturate(1.4)" : undefined,
        }}
        className="section-menu-pill section-menu-glass absolute bottom-0 left-1/2 -translate-x-1/2"
      />
    </>
  );
}

// Red and green say how far to shift each pixel across and down. Mid grey is
// no shift, so the middle stays flat and the bend builds towards the rim.
function lensMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(width, height);
  const radius = height / 2;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // Vector from the pill's centre line, whose ends sit one radius in.
      const px = x + 0.5;
      const dx = px - Math.min(Math.max(px, radius), width - radius);
      const dy = y + 0.5 - radius;
      const distance = Math.hypot(dx, dy);
      const depth = Math.min(1, Math.max(0, (radius - distance) / bezel));
      const amount = distance ? (1 - depth) ** 2.5 / distance : 0;
      const i = (y * width + x) * 4;
      image.data[i] = 128 - dx * amount * 127;
      image.data[i + 1] = 128 - dy * amount * 127;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}
