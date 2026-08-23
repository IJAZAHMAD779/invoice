import { QRCodeSVG } from "qrcode.react";
import { cn } from "../../utils/cn";

interface PaymentQrProps {
  url?: string;
  image?: string;
  className?: string;
  size?: number;
}

/** Print-safe payment visual: renders uploaded custom image as-is, or generates vector QR from link. */
export function PaymentQr({ url, image, className, size = 100 }: PaymentQrProps) {
  const hasImage = Boolean(image && image.trim() !== "");
  const hasUrl = Boolean(url && url.trim() !== "");

  // If neither custom image nor payment link is provided, do not render any QR
  if (!hasImage && !hasUrl) {
    return null;
  }

  if (hasImage && image) {
    return (
      <figure className={cn("shrink-0 text-center", className)}>
        <div
          className="inline-flex items-center justify-center overflow-hidden rounded-md bg-white p-1.5 border border-slate-200 shadow-xs"
          style={{ width: size, height: size }}
        >
          <img
            src={image.trim()}
            alt="Payment QR code"
            className="size-full object-contain [image-rendering:crisp-edges]"
          />
        </div>
        <figcaption className="mt-1.5 text-[9px] font-medium tracking-[1px] text-slate-400 uppercase">
          Scan to pay
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className={cn("shrink-0 text-center", className)}>
      <QRCodeSVG
        value={url!.trim()}
        size={size}
        level="M"
        marginSize={2}
        bgColor="#ffffff"
        fgColor="#0f172a"
        title="Scan to pay this invoice"
        aria-label={`Payment QR code for ${url}`}
        role="img"
      />
      <figcaption className="mt-1 text-[9px] font-medium tracking-[1px] text-slate-400 uppercase">
        Scan to pay
      </figcaption>
    </figure>
  );
}
