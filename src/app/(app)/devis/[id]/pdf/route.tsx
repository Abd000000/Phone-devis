import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { prisma } from "@/lib/prisma";
import DevisDocument from "@/pdf/DevisDocument";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const download = request.nextUrl.searchParams.has("download");

  const devis = await prisma.devis.findUnique({
    where: { id },
    include: { client: true, lignes: true },
  });

  if (!devis) {
    return NextResponse.json({ error: "Devis introuvable" }, { status: 404 });
  }

  const buffer = await renderToBuffer(<DevisDocument devis={devis} />);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${devis.numero}.pdf"`,
    },
  });
}
