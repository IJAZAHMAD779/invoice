interface SignatureWellProps {
  signatureUrl?: string;
  signatoryName?: string;
  className?: string;
}

export function SignatureWell({ signatureUrl, signatoryName, className }: SignatureWellProps) {
  if (!signatureUrl && !signatoryName) return null;

  return (
    <div className={`flex flex-col items-start min-w-[160px] max-w-[220px] ${className ?? ""}`}>
      {signatureUrl ? (
        <div className="h-12 w-full flex items-end justify-start pb-1">
          <img
            src={signatureUrl}
            alt={signatoryName || "Authorized Signature"}
            className="max-h-12 max-w-[180px] object-contain"
          />
        </div>
      ) : (
        <div className="h-10 w-full" />
      )}
      <div className="w-full border-t border-slate-300 pt-1">
        <p className="text-[11px] font-semibold text-slate-800 tracking-tight truncate">
          {signatoryName || "Authorized Signatory"}
        </p>
        <p className="text-[9px] uppercase tracking-wider text-slate-400 font-medium">
          Authorized Signature
        </p>
      </div>
    </div>
  );
}
