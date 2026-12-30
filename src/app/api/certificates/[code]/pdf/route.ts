import { getCertificateByCode } from "@/lib/data";
import { buildCertificatePdf } from "@/lib/certificate-pdf";

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const cert = getCertificateByCode(code);
  if (!cert) {
    return Response.json({ error: "Certificate not found." }, { status: 404 });
  }
  const origin = (process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin).replace(/\/$/, "");
  const pdf = await buildCertificatePdf(cert, `${origin}/verify/${cert.code}`);
  return new Response(Buffer.from(pdf) as any, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="SmartVision-Certificate-${cert.code}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
