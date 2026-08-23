import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Eraser, PenTool, Upload, X } from "lucide-react";
import { Button } from "../ui/Button";
import { TextField } from "../ui/fields";
import { cn } from "../../utils/cn";

interface SignatureModalProps {
  open: boolean;
  currentSignatureUrl?: string;
  currentSignatoryName?: string;
  onSave: (signatureUrl: string, signatoryName: string) => void;
  onClose: () => void;
}

export function SignatureModal({
  open,
  currentSignatureUrl: _currentSignatureUrl,
  currentSignatoryName,
  onSave,
  onClose,
}: SignatureModalProps) {
  const [tab, setTab] = useState<"draw" | "type" | "upload">("draw");
  const [signatoryName, setSignatoryName] = useState(currentSignatoryName ?? "");
  const [typedFont, setTypedFont] = useState<"cursive" | "serif">("cursive");
  const [typedText, setTypedText] = useState(currentSignatoryName ?? "");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Set up canvas context
  useEffect(() => {
    if (tab !== "draw" || !open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, [tab, open]);

  if (!open || typeof document === "undefined") return null;

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onSave(reader.result, signatoryName);
        onClose();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (tab === "draw") {
      const canvas = canvasRef.current;
      if (!canvas || !hasDrawn) {
        onSave("", signatoryName);
        onClose();
        return;
      }
      const dataUrl = canvas.toDataURL("image/png");
      onSave(dataUrl, signatoryName);
      onClose();
    } else if (tab === "type") {
      // Render typed text to a clean canvas image
      const canvas = document.createElement("canvas");
      canvas.width = 400;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "transparent";
        ctx.fillRect(0, 0, 400, 120);
        ctx.fillStyle = "#0f172a";
        ctx.font = typedFont === "cursive" ? "italic 38px 'Caveat', 'Brush Script MT', cursive" : "italic 32px 'Playfair Display', serif";
        ctx.textBaseline = "middle";
        ctx.fillText(typedText || signatoryName || "Signature", 20, 60);
        onSave(canvas.toDataURL("image/png"), signatoryName || typedText);
      }
      onClose();
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signature-dialog-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-hairline-strong bg-surface-1 p-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-hairline pb-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-white">
              <PenTool size={14} strokeWidth={2} aria-hidden="true" />
            </span>
            <h3 id="signature-dialog-title" className="text-sm font-semibold text-ink">
              Authorized Signature
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-8 items-center justify-center rounded-md text-ink-subtle hover:bg-surface-2 hover:text-ink"
          >
            <X size={16} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>

        {/* Tab switchers: Draw, Type, Upload */}
        <div className="mt-4 flex rounded-lg bg-surface-2 p-0.5" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "draw"}
            onClick={() => setTab("draw")}
            className={cn(
              "flex-1 py-1 text-xs font-medium rounded-md transition-colors",
              tab === "draw" ? "bg-surface-3 text-ink shadow-sm" : "text-ink-subtle hover:text-ink",
            )}
          >
            Draw
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "type"}
            onClick={() => setTab("type")}
            className={cn(
              "flex-1 py-1 text-xs font-medium rounded-md transition-colors",
              tab === "type" ? "bg-surface-3 text-ink shadow-sm" : "text-ink-subtle hover:text-ink",
            )}
          >
            Type
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "upload"}
            onClick={() => setTab("upload")}
            className={cn(
              "flex-1 py-1 text-xs font-medium rounded-md transition-colors",
              tab === "upload" ? "bg-surface-3 text-ink shadow-sm" : "text-ink-subtle hover:text-ink",
            )}
          >
            Upload Image
          </button>
        </div>

        <div className="mt-4">
          {tab === "draw" ? (
            <div>
              <div className="relative rounded-xl border border-hairline bg-white p-2">
                <canvas
                  ref={canvasRef}
                  width={380}
                  height={130}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full cursor-crosshair touch-none"
                />
                <button
                  type="button"
                  onClick={clearCanvas}
                  title="Clear drawing"
                  className="absolute bottom-2 right-2 flex size-7 items-center justify-center rounded bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
                >
                  <Eraser size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              </div>
              <p className="mt-1.5 text-center text-[11px] text-ink-tertiary">
                Sign with your mouse, trackpad, or stylus.
              </p>
            </div>
          ) : null}

          {tab === "type" ? (
            <div>
              <TextField
                label="Type your name"
                id="sig-type-name"
                placeholder="Alex Morgan"
                value={typedText}
                onChange={(e) => {
                  setTypedText(e.target.value);
                  if (!signatoryName) setSignatoryName(e.target.value);
                }}
              />
              <div className="mt-3 rounded-xl border border-hairline bg-white p-4 text-center">
                <p
                  style={{
                    fontFamily: typedFont === "cursive" ? "'Caveat', cursive, sans-serif" : "'Playfair Display', serif",
                    fontStyle: "italic",
                    fontSize: "32px",
                    color: "#0f172a",
                    minHeight: "48px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {typedText || "Alex Morgan"}
                </p>
              </div>
              <div className="mt-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setTypedFont("cursive")}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded border transition-colors",
                    typedFont === "cursive" ? "border-primary bg-primary/10 text-white" : "border-hairline text-ink-subtle",
                  )}
                >
                  Cursive Script
                </button>
                <button
                  type="button"
                  onClick={() => setTypedFont("serif")}
                  className={cn(
                    "px-2.5 py-1 text-xs rounded border transition-colors",
                    typedFont === "serif" ? "border-primary bg-primary/10 text-white" : "border-hairline text-ink-subtle",
                  )}
                >
                  Formal Serif
                </button>
              </div>
            </div>
          ) : null}

          {tab === "upload" ? (
            <div className="rounded-xl border border-dashed border-hairline-strong p-6 text-center">
              <Upload size={24} className="mx-auto text-ink-tertiary" />
              <p className="mt-2 text-xs font-medium text-ink">Upload transparent signature (PNG / SVG)</p>
              <label className="mt-3 inline-block cursor-pointer rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-medium text-ink hover:bg-surface-3">
                Browse file
                <input
                  type="file"
                  accept="image/png,image/svg+xml,image/jpeg"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
          ) : null}

          {/* Signatory Title / Name Field */}
          <div className="mt-4">
            <TextField
              label="Signatory Title / Name"
              id="signatory-name"
              placeholder="e.g. Alex Morgan, Managing Director"
              hint="Rendered below the signature line on the invoice."
              value={signatoryName}
              onChange={(e) => setSignatoryName(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-hairline pt-3">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave}>
            <Check size={14} strokeWidth={2} aria-hidden="true" />
            Apply Signature
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
