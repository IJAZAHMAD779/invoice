import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, X } from "lucide-react";
import { useInvoice } from "../../hooks/useInvoice";
import { TextField } from "../ui/fields";
import { Button } from "../ui/Button";
import { cn } from "../../utils/cn";

const MAX_LOGO_BYTES = 512 * 1024;

export function LogoUploader() {
  const { invoice, updateSender } = useInvoice();
  const logoUrl = invoice.freelancer.logoUrl;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlDraft, setUrlDraft] = useState<{ base: string; value: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const urlValue =
    urlDraft && urlDraft.base === logoUrl
      ? urlDraft.value
      : logoUrl.startsWith("data:")
        ? ""
        : logoUrl;

  const readFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Unsupported file: choose a PNG, JPG or SVG image.");
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setError("Image is too large: the limit is 512 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateSender({ logoUrl: reader.result });
        setUrlDraft(null);
        setError(null);
      }
    };
    reader.onerror = () => setError("Could not read that file: try another one.");
    reader.readAsDataURL(file);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) readFile(file);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) readFile(file);
  };

  const commitUrlDraft = () => {
    if (!urlDraft || urlDraft.base !== logoUrl) return;
    const trimmed = urlDraft.value.trim();
    setUrlDraft(null);
    if (trimmed === logoUrl) return;
    updateSender({ logoUrl: trimmed });
    if (trimmed === "") setError(null);
  };

  return (
    <div className="flex items-start gap-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border",
          dragActive ? "border-primary-focus bg-surface-2" : "border-hairline bg-canvas",
        )}
      >
        {logoUrl ? (
          <img
            src={logoUrl}
            alt="Business logo preview"
            className="size-full object-contain p-1.5"
          />
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "flex size-full flex-col items-center justify-center gap-0.5 text-ink-tertiary outline-none transition-colors",
              "hover:bg-surface-1 hover:text-ink-subtle",
              "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60",
            )}
          >
            <ImagePlus size={18} strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[10px] font-medium">Upload</span>
          </button>
        )}
        {logoUrl ? (
          <button
            type="button"
            aria-label="Remove logo"
            title="Remove logo"
            onClick={() => {
              updateSender({ logoUrl: "" });
              setUrlDraft(null);
              setError(null);
            }}
            className="absolute top-1 right-1 flex size-5 items-center justify-center rounded-full border border-hairline-strong bg-canvas text-ink-subtle outline-none transition-colors hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary-focus/60"
          >
            <X size={11} strokeWidth={2.25} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      <div className="min-w-0 flex-1">
        <TextField
          label="Logo URL"
          labelHidden
          placeholder="Paste an image URL, or drop a file on the tile"
          value={urlValue}
          spellCheck={false}
          onChange={(event) => setUrlDraft({ base: logoUrl, value: event.target.value })}
          onBlur={commitUrlDraft}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }}
        />
        <div className="mt-2 flex min-h-6 items-center gap-2">
          {error ? (
            <p role="alert" className="text-xs text-[#eb5757]">
              {error}
            </p>
          ) : logoUrl ? (
            <Button variant="ghost" size="sm" onClick={() => fileInputRef.current?.click()}>
              Replace…
            </Button>
          ) : (
            <p className="text-xs text-ink-tertiary">PNG, JPG or SVG · max 512 KB</p>
          )}
        </div>
      </div>
    </div>
  );
}
