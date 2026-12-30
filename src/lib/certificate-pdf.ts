import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";
import type { Certificate } from "./types";

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  return rgb(
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255
  );
}

function wrapText(text: string, maxChars: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > maxChars) {
      if (line) lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines;
}

export async function buildCertificatePdf(cert: Certificate, verifyUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${cert.courseTitle} — Certificate of Completion`);
  pdf.setAuthor("Smart Vision Learning");
  pdf.setSubject("Verified Certificate of Completion");

  const page = pdf.addPage([841.89, 595.28]);
  const { width, height } = page.getSize();

  const ink = hexToRgb("#101410");
  const cream = hexToRgb("#f7f4ea");
  const lime = hexToRgb("#c8ff3d");
  const limeDark = hexToRgb("#a8df1f");
  const violet = hexToRgb("#7c5cff");
  const muted = hexToRgb("#5b625c");

  const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const fontRegular = await pdf.embedFont(StandardFonts.Helvetica);
  const fontSerif = await pdf.embedFont(StandardFonts.TimesRomanBoldItalic);

  page.drawRectangle({ x: 0, y: 0, width, height, color: cream });
  page.drawRectangle({ x: 0, y: height - 16, width, height: 16, color: ink });
  page.drawRectangle({ x: 0, y: 0, width, height: 10, color: lime });
  page.drawRectangle({ x: 0, y: 0, width: 130, height, color: ink });
  page.drawRectangle({ x: 28, y: 28, width: 74, height: 74, color: lime });
  page.drawRectangle({ x: 0, y: 0, width: 130, height: 10, color: lime });

  page.drawText("SMART", { x: 38, y: height - 78, size: 17, font: fontBold, color: cream });
  page.drawText("VISION", { x: 38, y: height - 98, size: 17, font: fontBold, color: lime });
  page.drawText("LEARNING", { x: 38, y: height - 116, size: 8.5, font: fontBold, color: cream });

  page.drawText("CERTIFICATE", { x: 38, y: height - 176, size: 10, font: fontBold, color: cream });
  page.drawText("OF", { x: 38, y: height - 191, size: 10, font: fontBold, color: cream });
  page.drawText("COMPLETION", { x: 38, y: height - 206, size: 10, font: fontBold, color: cream });
  page.drawRectangle({ x: 38, y: height - 226, width: 34, height: 3, color: violet });

  const left = 178;
  page.drawText("VERIFIED ACHIEVEMENT", {
    x: left,
    y: height - 82,
    size: 9,
    font: fontBold,
    color: violet,
  });
  page.drawText("Certificate of Completion", {
    x: left,
    y: height - 134,
    size: 39,
    font: fontBold,
    color: ink,
  });
  page.drawText("This certifies that", { x: left, y: height - 172, size: 12, font: fontRegular, color: muted });

  const nameSize = cert.studentName.length > 28 ? 34 : 42;
  page.drawText(cert.studentName, { x: left, y: height - 226, size: nameSize, font: fontSerif, color: ink });
  const nameWidth = fontSerif.widthOfTextAtSize(cert.studentName, nameSize);
  page.drawRectangle({ x: left, y: height - 238, width: Math.max(220, nameWidth), height: 2.5, color: limeDark });

  page.drawText("has successfully completed the course", {
    x: left,
    y: height - 268,
    size: 12,
    font: fontRegular,
    color: muted,
  });

  const titleLines = wrapText(cert.courseTitle, 46).slice(0, 2);
  let titleY = height - 304;
  for (const line of titleLines) {
    page.drawText(line, { x: left, y: titleY, size: 20, font: fontBold, color: ink });
    titleY -= 26;
  }

  page.drawText("including all video lectures, hands-on resources and the final assessment.", {
    x: left,
    y: titleY - 2,
    size: 10.5,
    font: fontRegular,
    color: muted,
  });

  const metaY = 112;
  const issued = new Date(cert.issuedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  page.drawLine({
    start: { x: left, y: metaY + 34 },
    end: { x: left + 180, y: metaY + 34 },
    thickness: 1,
    color: ink,
    opacity: 0.35,
  });
  page.drawText("INSTRUCTOR", { x: left, y: metaY + 20, size: 7.5, font: fontBold, color: muted });
  page.drawText(cert.instructorName, { x: left, y: metaY + 6, size: 12, font: fontBold, color: ink });

  page.drawText("ISSUED ON", { x: left + 220, y: metaY + 20, size: 7.5, font: fontBold, color: muted });
  page.drawText(issued, { x: left + 220, y: metaY + 6, size: 12, font: fontBold, color: ink });

  page.drawText("CERTIFICATE ID", { x: left, y: 64, size: 7.5, font: fontBold, color: muted });
  page.drawText(cert.code, { x: left, y: 48, size: 13, font: fontBold, color: ink });

  const qrBuffer = await QRCode.toBuffer(verifyUrl, {
    type: "png",
    width: 240,
    margin: 1,
    color: { dark: "#101410", light: "#ffffff" },
  });
  const qrImage = await pdf.embedPng(qrBuffer);
  const qrSize = 92;
  const qrX = width - qrSize - 46;
  const qrY = 48;
  page.drawRectangle({
    x: qrX - 8,
    y: qrY - 8,
    width: qrSize + 16,
    height: qrSize + 16,
    color: rgb(1, 1, 1),
    borderColor: ink,
    borderWidth: 1,
  });
  page.drawImage(qrImage, { x: qrX, y: qrY, width: qrSize, height: qrSize });
  page.drawText("Scan to verify", {
    x: qrX + 8,
    y: qrY - 22,
    size: 7.5,
    font: fontBold,
    color: muted,
  });

  page.drawText("smartvision.ai/learning", {
    x: width - 178,
    y: 30,
    size: 8,
    font: fontBold,
    color: muted,
  });

  return pdf.save();
}
