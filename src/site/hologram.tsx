import { rosette } from "./engraving";

/** A sticker's pinked edge: a circle with 36 small scallops. */
const EDGE =
  Array.from({ length: 361 }, (_, i) => {
    const a = (i / 360) * Math.PI * 2;
    const r = 96 + 3 * Math.cos(a * 36);
    return `${i ? "L" : "M"}${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
  }).join("") + "Z";
const ROSE = rosette(21, 8, 9, 8, 62);
const ROSE_2 = rosette(17, 5, 7, 5, 45);

/** A foil sticker of authenticity. Its colours turn with --tilt, set by the pointer over the card. */
export function Hologram({ className }: { className?: string }) {
  return (
    <div className={className} role="img" aria-label="A foil sticker that reads: genuine Dhruv Sharma, peel with care">
      <div className="holo relative size-full">
        <div className="holo-foil absolute inset-0" style={{ clipPath: "url(#holo-edge)" }}>
          <div className="holo-rainbow absolute inset-0" />
          <div className="holo-glare absolute inset-0" />
        </div>
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full">
          <defs>
            <clipPath id="holo-edge" clipPathUnits="objectBoundingBox">
              <path d={EDGE} transform="scale(0.005)" />
            </clipPath>
            <path id="holo-ring" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1-152 0" />
          </defs>
          <g fill="none" stroke="#1c2230">
            <path d={EDGE} strokeOpacity=".28" strokeWidth=".8" />
            <circle cx="100" cy="100" r="89" strokeOpacity=".32" strokeWidth=".6" />
            <circle cx="100" cy="100" r="70" strokeOpacity=".32" strokeWidth=".6" />
            <path d={ROSE} strokeOpacity=".34" strokeWidth=".45" />
            <path d={ROSE_2} strokeOpacity=".3" strokeWidth=".45" />
          </g>
          <text fill="#1c2230" fillOpacity=".8" fontSize="10" fontWeight="700" fontFamily="Schibsted Grotesk, sans-serif">
            <textPath href="#holo-ring" textLength="474" lengthAdjust="spacing">
              GENUINE DHRUV SHARMA · PEEL WITH CARE ·
            </textPath>
          </text>
          <circle cx="100" cy="100" r="27" fill="#f4f6f9" fillOpacity=".86" stroke="#1c2230" strokeOpacity=".3" strokeWidth=".6" />
          <path d="M100 86a7.6 7.6 0 0 1 4 14l2.2 11a1.7 1.7 0 0 1-1.7 2h-9a1.7 1.7 0 0 1-1.7-2L96 100a7.6 7.6 0 0 1 4-14Z" fill="#1c2230" />
        </svg>
      </div>
    </div>
  );
}
