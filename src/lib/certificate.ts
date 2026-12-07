import { jsPDF } from "jspdf";
import { ExamBand } from "../data/examQuestions";

export type CertificateAwardLevel = ExamBand | "Complete";

export interface CertificateData {
  recipientName: string;
  awardedLevel: CertificateAwardLevel;
  completionDate: string;
  certificateId: string;
}

export function formatUkDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

export function generateCertificateId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `CERT-${code}`;
}

export function getCertificateTitle(level: CertificateAwardLevel): string {
  if (level === "Complete") {
    return "Python Path Assessment — Complete Python Certificate";
  }
  return `Python Path Assessment — ${level} Python Certificate`;
}

export function getCompetencyLines(level: CertificateAwardLevel): [string, string] {
  switch (level) {
    case "Beginner":
      return [
        "print() Output  •  Variables & Simple Maths  •  f-strings",
        "Simple Lists  •  if / else Decisions  •  for Loops",
      ];
    case "Intermediate":
      return [
        "Functions & List Comprehensions  •  Dictionaries & Safe Lookups",
        "try / except Error Handling  •  Simple Classes  •  JSON & Counter",
      ];
    case "Advanced":
      return [
        "Function Decorators  •  Generators (yield)  •  Context Managers (with)",
        "Custom Iterators & Dataclasses  •  Unique Sets",
      ];
    case "Complete":
      return [
        "Core Syntax, Loops & Decisions  •  Functions, Classes & JSON",
        "Decorators, Generators & Context Managers  •  Dataclasses & Sets",
      ];
  }
}

export function getCompetencyParagraph(level: CertificateAwardLevel): string {
  switch (level) {
    case "Beginner":
      return "for completing the Beginner Python self-study assessment, demonstrating foundational understanding of:";
    case "Intermediate":
      return "for completing the Intermediate Python self-study assessment, demonstrating practical understanding of:";
    case "Advanced":
      return "for completing the Advanced Python self-study assessment, demonstrating applied understanding of:";
    case "Complete":
      return "for completing all three tiers of the Python Path Assessment self-study track across:";
  }
}

/**
 * Renders the executive certificate directly onto a 2x high-resolution HTML5 Canvas
 * (1980 x 1400 px) and embeds it into a single-page A4 landscape PDF via jsPDF.
 */
export async function downloadCertificatePdf({
  recipientName,
  awardedLevel,
  completionDate,
  certificateId,
}: CertificateData): Promise<void> {
  if ("fonts" in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if FontFaceSet check fails
    }
  }

  const logicalW = 990;
  const logicalH = 700;
  const scale = 2;
  const isComplete = awardedLevel === "Complete";

  const canvas = document.createElement("canvas");
  canvas.width = logicalW * scale;
  canvas.height = logicalH * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not create 2D drawing context for PDF export.");
  }

  ctx.scale(scale, scale);

  // 1. Crisp parchment background (warm ivory-cream for Complete tier)
  ctx.fillStyle = isComplete ? "#fefcf5" : "#fcfbf7";
  ctx.fillRect(0, 0, logicalW, logicalH);

  // 2. Outer frame (rich metallic gold accent for Complete tier, deep navy for single levels)
  ctx.strokeStyle = isComplete ? "#b45309" : "#1e3a8a";
  ctx.lineWidth = 6;
  ctx.strokeRect(23, 23, logicalW - 46, logicalH - 46);

  // 3. Inner frame
  ctx.strokeStyle = isComplete ? "#1e3a8a" : "#d97706";
  ctx.lineWidth = isComplete ? 2.5 : 1.5;
  ctx.strokeRect(36, 36, logicalW - 72, logicalH - 72);

  if (isComplete) {
    // Additional subtle gold hairline and soft header band for Complete tier
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.strokeRect(43, 43, logicalW - 86, logicalH - 86);

    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(195, 74, logicalW - 390, 38);
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 1;
    ctx.strokeRect(195, 74, logicalW - 390, 38);
  }

  // 4. Top-right circular seal (Gold medallion for Complete, Navy seal for single levels)
  const sealX = 864;
  const sealY = 118;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 51, 0, Math.PI * 2);
  ctx.fillStyle = isComplete ? "#b45309" : "#1e3a8a";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isComplete ? "#1e3a8a" : "#d97706";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 44, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = isComplete ? "#fef3c7" : "#fbbf24";
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isComplete ? "#fef3c7" : "#fde68a";
  ctx.font = "700 8px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(isComplete ? "ALL 3 TIERS" : "SELF-STUDY", sealX, sealY - 9);

  ctx.fillStyle = "#ffffff";
  ctx.font = "700 10.5px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(awardedLevel.toUpperCase(), sealX, sealY + 8);

  // 5. Header Section
  const centerX = logicalW / 2;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = isComplete ? "#92400e" : "#1e3a8a";
  ctx.font = "700 13px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(getCertificateTitle(awardedLevel).toUpperCase(), centerX, isComplete ? 98 : 102);

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 44px 'Playfair Display', Georgia, 'Times New Roman', serif";
  ctx.fillText("Certificate of Completion", centerX, 160);

  ctx.fillStyle = "#475569";
  ctx.font = "500 14px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("This informal completion record is presented to", centerX, 200);

  // 6. Recipient Name & Gold Divider Rule
  const cleanName = recipientName.trim() || "Recipient";
  let nameFontSize = 42;
  ctx.font = `700 ${nameFontSize}px 'Playfair Display', Georgia, 'Times New Roman', serif`;
  while (ctx.measureText(cleanName).width > 740 && nameFontSize > 24) {
    nameFontSize -= 2;
    ctx.font = `700 ${nameFontSize}px 'Playfair Display', Georgia, 'Times New Roman', serif`;
  }
  ctx.fillStyle = "#1e3a8a";
  ctx.fillText(cleanName, centerX, 270);

  ctx.fillStyle = "#d97706";
  ctx.fillRect(centerX - 190, 288, 380, 2);

  // 7. Tailored Competency Summary & Skills Band
  ctx.fillStyle = "#334155";
  ctx.font = "400 13.5px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(getCompetencyParagraph(awardedLevel), centerX, 336);

  const [line1, line2] = getCompetencyLines(awardedLevel);
  ctx.fillStyle = isComplete ? "#fef9ec" : "#f8f6f0";
  ctx.fillRect(90, 366, logicalW - 180, 66);
  ctx.strokeStyle = isComplete ? "#fde68a" : "#e2e8f0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(90, 366);
  ctx.lineTo(logicalW - 90, 366);
  ctx.moveTo(90, 432);
  ctx.lineTo(logicalW - 90, 432);
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.font = "600 12.5px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(line1, centerX, 394);
  ctx.fillText(line2, centerX, 415);

  // 8. Balanced Two-Column Footer + Informal Record Disclaimer
  ctx.textAlign = "left";
  ctx.fillStyle = "#1e3a8a";
  ctx.font = "italic 600 26px 'Playfair Display', Georgia, 'Times New Roman', serif";
  ctx.fillText("Emma Hicks", 90, 540);

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(90, 550);
  ctx.lineTo(390, 550);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.font = "600 12px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("Creator, Python Path Assessment", 90, 570);

  ctx.textAlign = "right";
  ctx.fillStyle = "#64748b";
  ctx.font = "700 10px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("COMPLETION DATE", 730, 532);
  ctx.fillText("RECORD ID", 900, 532);

  ctx.fillStyle = "#0f172a";
  ctx.font = "700 14px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(completionDate, 730, 554);

  ctx.fillStyle = "#1e3a8a";
  ctx.font = "600 14px 'JetBrains Mono', 'Courier New', monospace";
  ctx.fillText(certificateId, 900, 554);

  // Bottom Certificate Verification & Informal Qualification Disclaimer
  ctx.textAlign = "center";
  ctx.fillStyle = "#475569";
  ctx.font = "600 10.5px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText("Client-Side Self-Study Assessment  ·  Zero-Storage UK GDPR Compliant", centerX, 620);

  ctx.fillStyle = "#334155";
  ctx.font = "600 10.5px 'DM Sans', Helvetica, Arial, sans-serif";
  ctx.fillText(
    "Informal educational completion record only — not a formally recognised qualification or credential.",
    centerX,
    638
  );

  // Export single-page A4 landscape PDF
  const imgData = canvas.toDataURL("image/png", 1.0);
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4",
  });

  const pdfWidth = doc.internal.pageSize.getWidth();
  const pdfHeight = doc.internal.pageSize.getHeight();
  doc.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight, undefined, "FAST");

  const safeSlug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "learner";
  const filename = `python-path-assessment-${awardedLevel.toLowerCase()}-certificate-${safeSlug}.pdf`;

  const pdfBlob = doc.output("blob");
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}
