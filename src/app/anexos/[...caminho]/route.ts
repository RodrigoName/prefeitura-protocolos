import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOADS_DIR = path.join(process.cwd(), "uploads");

const CONTENT_TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ caminho: string[] }> }
) {
  const { caminho } = await params;

  // Impede path traversal: cada segmento é validado antes de montar o caminho final.
  if (
    caminho.some(
      (segmento) => segmento.includes("..") || segmento.includes("/")
    )
  ) {
    return NextResponse.json({ erro: "Caminho inválido." }, { status: 400 });
  }

  const caminhoAbsoluto = path.join(UPLOADS_DIR, ...caminho);
  if (!caminhoAbsoluto.startsWith(UPLOADS_DIR)) {
    return NextResponse.json({ erro: "Caminho inválido." }, { status: 400 });
  }

  try {
    const arquivo = await fs.readFile(caminhoAbsoluto);
    const extensao = path.extname(caminhoAbsoluto).toLowerCase();
    const contentType = CONTENT_TYPES[extensao] ?? "application/octet-stream";

    return new NextResponse(new Uint8Array(arquivo), {
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { erro: "Anexo não encontrado." },
      { status: 404 }
    );
  }
}
