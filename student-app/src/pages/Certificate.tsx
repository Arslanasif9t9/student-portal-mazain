import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCertificate } from "@/hooks/useCertificate";
import { downloadCertificatePdf } from "@/lib/pdfGenerator";
import { formatDate } from "@/lib/utils";

export default function Certificate() {
  const { session } = useAuth();
  const { certificate, isLoading, isIssued, error } = useCertificate();
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  async function handleDownload() {
    if (!certificate || !session) return;
    setDownloadError(null);
    setIsDownloading(true);
    try {
      await downloadCertificatePdf(certificate, session.name);
    } catch (err) {
      console.error("Certificate PDF generation failed:", err);
      setDownloadError("Could not generate the PDF. Try again.");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand-navy">Certificate</h1>
      <p className="mt-1 text-sm text-brand-muted">
        Your certificate becomes available here once it's issued by admin.
      </p>

      {isLoading && (
        <div className="mt-6 h-48 animate-pulse rounded-xl2 border border-brand-border bg-white" />
      )}

      {!isLoading && error && (
        <div className="mt-6 rounded-xl2 border border-amber-200 bg-amber-50 p-5 text-sm font-medium text-amber-800">
          {error}
        </div>
      )}

      {!isLoading && !error && !isIssued && (
        <div className="mt-6 rounded-xl2 border border-dashed border-brand-border bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-field text-brand-muted">
            <CertificateIcon />
          </div>
          <p className="mt-4 text-sm font-medium text-brand-navy">No certificate yet</p>
          <p className="mt-1 text-sm text-brand-muted">
            Once your course is complete and admin issues your certificate, it'll show up here
            with a download button.
          </p>
        </div>
      )}

      {!isLoading && !error && isIssued && certificate && (
        <div className="mt-6 overflow-hidden rounded-xl2 border border-brand-border bg-white shadow-card">
          {/* Certificate preview strip — same colors as the generated PDF,
              so what students see here matches what they download. */}
          <div className="bg-brand-gradient p-8 text-center text-white">
            <p className="text-xs font-semibold uppercase tracking-widest opacity-90">
              Mazain Solution
            </p>
            <p className="mt-1 text-sm opacity-90">Certificate of Completion</p>
            <p className="mt-4 text-2xl font-bold">{session?.name}</p>
            <p className="mt-2 text-sm opacity-90">has successfully completed</p>
            <p className="mt-1 text-lg font-semibold">{certificate.course_name}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 p-6">
            <div className="text-sm text-brand-muted">
              <p>
                Certificate No:{" "}
                <span className="font-medium text-brand-navy">{certificate.certificate_no}</span>
              </p>
              <p className="mt-1">
                Issued:{" "}
                <span className="font-medium text-brand-navy">
                  {formatDate(certificate.issue_date)}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-2 rounded-lg bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <DownloadIcon />
              {isDownloading ? "Preparing PDF…" : "Download PDF"}
            </button>
          </div>

          {downloadError && (
            <p className="px-6 pb-4 text-sm font-medium text-red-600">{downloadError}</p>
          )}
        </div>
      )}
    </div>
  );
}

function CertificateIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M8.5 12.5 7 21l5-2 5 2-1.5-8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}