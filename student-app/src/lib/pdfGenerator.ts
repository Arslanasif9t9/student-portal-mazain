// lib/pdfGenerator.ts
//
// PLACEHOLDER LAYOUT. Section 16 of the build guide says the real
// certificate design is "supplied separately by Arslan before this phase
// starts" — that hasn't happened yet, so this is a clean placeholder, not
// a guess at the final design. When the real layout arrives, only this
// function needs to change — Certificate.tsx just calls
// downloadCertificatePdf(...) and doesn't know or care what's inside it.

import jsPDF from "jspdf";
import type { CertificateInfo } from "@/integrations/supabase/types";

const BRAND_NAVY = "#1E2338";
const BRAND_TEAL = "#14B8A6";
const BRAND_INDIGO = "#4F46E5";

function formatDisplayDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

export async function downloadCertificatePdf(
  certificate: CertificateInfo,
  studentName: string
): Promise<void> {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;

  // Outer border
  doc.setDrawColor(BRAND_INDIGO);
  doc.setLineWidth(2);
  doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);

  // Inner accent border
  doc.setDrawColor(BRAND_TEAL);
  doc.setLineWidth(0.75);
  doc.rect(margin + 10, margin + 10, pageWidth - (margin + 10) * 2, pageHeight - (margin + 10) * 2);

  const centerX = pageWidth / 2;

  doc.setTextColor(BRAND_NAVY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("MAZAIN SOLUTION", centerX, margin + 60, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor("#8A93A6");
  doc.text("Certificate of Completion", centerX, margin + 82, { align: "center" });

  doc.setDrawColor(BRAND_TEAL);
  doc.setLineWidth(1);
  doc.line(centerX - 60, margin + 92, centerX + 60, margin + 92);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(BRAND_NAVY);
  doc.text("This certifies that", centerX, margin + 130, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(30);
  doc.setTextColor(BRAND_INDIGO);
  doc.text(studentName, centerX, margin + 168, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(BRAND_NAVY);
  doc.text("has successfully completed the course", centerX, margin + 196, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(certificate.course_name, centerX, margin + 224, { align: "center" });

  // Footer: certificate number + issue date
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor("#8A93A6");
  doc.text(`Certificate No: ${certificate.certificate_no}`, margin + 30, pageHeight - margin - 24);
  doc.text(
    `Issue Date: ${formatDisplayDate(certificate.issue_date)}`,
    pageWidth - margin - 30,
    pageHeight - margin - 24,
    { align: "right" }
  );

  doc.save(`${certificate.certificate_no}.pdf`);
}