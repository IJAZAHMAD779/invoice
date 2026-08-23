import { useCallback, useState } from "react";
import type { RefObject } from "react";
import { pdfFileName } from "../utils/format";

interface UsePdfExportResult {
  readonly exporting: boolean;
  exportPdf: (invoiceNumber: string) => Promise<void>;
}

/**
 * Drives PDF generation for the live preview sheet. The heavy export
 * dependencies (html2canvas-pro, jsPDF) are code-split and fetched on
 * first use. If rasterization or jsPDF fails, the native browser print
 * dialog is triggered as a fallback so the user always gets a printable
 * document.
 */
export function usePdfExport(
  paperRef: RefObject<HTMLElement | null>,
): UsePdfExportResult {
  const [exporting, setExporting] = useState(false);

  const exportPdf = useCallback(
    async (invoiceNumber: string) => {
      const element = paperRef.current;
      if (!element || exporting) return;

      setExporting(true);
      try {
        const { exportElementToPdf } = await import("../utils/exportPdf");
        await exportElementToPdf(element, pdfFileName(invoiceNumber));
      } catch {
        window.print();
      } finally {
        setExporting(false);
      }
    },
    [paperRef, exporting],
  );

  return { exporting, exportPdf };
}
