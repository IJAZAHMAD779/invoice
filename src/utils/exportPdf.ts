import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
/** Symmetric print margin applied to every exported page. */
const PAGE_MARGIN_MM = 8;
/** 4x rasterization scale yields 300+ DPI for razor-sharp vector-like text and graphics. */
const CAPTURE_SCALE = 4;

interface PixelRange {
  readonly top: number;
  readonly bottom: number;
}

/**
 * Collect the canvas-pixel vertical ranges of DOM nodes that must never be
 * sliced across a page boundary (`<tr>` rows, `<header>`, `<footer>`, and any
 * `.pdf-avoid-break` block such as totals ledgers, metadata cards, and payment terms).
 * Elements taller than a full page cannot be protected and are skipped.
 */
function collectProtectedRanges(
  element: HTMLElement,
  canvasHeight: number,
  sliceHeightPx: number,
): PixelRange[] {
  const elementRect = element.getBoundingClientRect();
  if (elementRect.height <= 0) return [];
  const scaleY = canvasHeight / elementRect.height;

  const ranges: PixelRange[] = [];
  const nodes = element.querySelectorAll<HTMLElement>(
    "tr, header, footer, section, aside, .pdf-avoid-break, .pdf-page-break-avoid, .pdf-avoid-slice",
  );
  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.height <= 0 || rect.bottom <= elementRect.top || rect.top >= elementRect.bottom) {
      continue;
    }
    // Expand by 4px vertical safety buffer for descenders & bottom borders
    const top = Math.max(0, (rect.top - elementRect.top) * scaleY - 2);
    const bottom = Math.min(canvasHeight, (rect.bottom - elementRect.top) * scaleY + 4);
    if (bottom - top > sliceHeightPx) continue;
    ranges.push({ top, bottom });
  }
  return ranges;
}

/**
 * Compute the pixel offsets where each A4 page starts. When a naive page
 * boundary would fall inside a protected range, the boundary is pushed just
 * past it so rows/totals stay intact.
 */
function computePageBoundaries(
  totalHeightPx: number,
  sliceHeightPx: number,
  protectedRanges: readonly PixelRange[],
): number[] {
  const boundaries: number[] = [0];
  let candidate = sliceHeightPx;

  while (candidate < totalHeightPx - 1) {
    const blocking = protectedRanges.find(
      (range) => candidate > range.top + 1 && candidate < range.bottom - 1,
    );
    let next = blocking !== undefined ? Math.ceil(blocking.bottom) + 2 : candidate;

    // Safety valve: if snapping stalls or overshoots the document, hard-cut.
    if (next <= boundaries[boundaries.length - 1] || next >= totalHeightPx) {
      next = candidate;
    }

    boundaries.push(next);
    candidate = next + sliceHeightPx;
  }

  return boundaries;
}

function renderSlice(source: HTMLCanvasElement, startPx: number, endPx: number): string {
  const slice = document.createElement("canvas");
  slice.width = source.width;
  slice.height = endPx - startPx;
  const context = slice.getContext("2d");
  if (!context) throw new Error("Canvas 2D context unavailable for PDF slicing");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, slice.width, slice.height);
  context.drawImage(source, 0, -startPx);
  return slice.toDataURL("image/png", 1.0);
}

/**
 * Rasterize a DOM element and lay it out across one or more A4 pages with
 * symmetric print margins. Protected blocks (line-item rows, summary
 * containers) never straddle a page boundary, so text is never cut off.
 * Throws when rendering fails (e.g. a tainted canvas from a cross-origin
 * image); callers should fall back to the native print dialog.
 */
export async function exportElementToPdf(
  element: HTMLElement,
  fileName: string,
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: CAPTURE_SCALE,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
    imageTimeout: 0,
  });

  const imageDataCheck = canvas.toDataURL("image/png");
  if (!imageDataCheck || imageDataCheck === "data:,") {
    throw new Error("Canvas rasterization produced no image data");
  }

  const usableWidthMm = A4_WIDTH_MM - PAGE_MARGIN_MM * 2;
  const usableHeightMm = A4_HEIGHT_MM - PAGE_MARGIN_MM * 2;

  // The capture is fitted to the printable width; derive the pixel height of
  // one page's worth of content plus the px->mm ratio for placement.
  const pxPerMm = canvas.width / usableWidthMm;
  const sliceHeightPx = Math.max(1, Math.floor(usableHeightMm * pxPerMm));

  const protectedRanges = collectProtectedRanges(element, canvas.height, sliceHeightPx);
  const boundaries = computePageBoundaries(canvas.height, sliceHeightPx, protectedRanges);

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  for (let index = 0; index < boundaries.length; index += 1) {
    const startPx = boundaries[index];
    const endPx =
      index + 1 < boundaries.length ? boundaries[index + 1] : canvas.height;
    if (endPx - startPx <= 0) continue;

    const pageData = renderSlice(canvas, startPx, endPx);
    if (index > 0) pdf.addPage();

    pdf.addImage(
      pageData,
      "PNG",
      PAGE_MARGIN_MM,
      PAGE_MARGIN_MM,
      usableWidthMm,
      (endPx - startPx) / pxPerMm,
      undefined,
      "SLOW",
    );
  }

  await pdf.save(fileName, { returnPromise: true });
}
