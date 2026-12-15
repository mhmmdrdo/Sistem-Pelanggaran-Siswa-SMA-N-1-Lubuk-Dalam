import { NextResponse } from "next/server";
import { getJenisPelanggaran, createJenisPelanggaran, updateJenisPelanggaran, deleteJenisPelanggaran } from "@/lib/api";

export async function GET() {
  try {
    const data = await getJenisPelanggaran();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama, kategori, poin, deskripsi } = body;

    if (!nama || !kategori || poin === undefined) {
      return NextResponse.json({ error: "Nama, kategori, dan poin diperlukan" }, { status: 400 });
    }

    const data = await createJenisPelanggaran(nama, kategori, poin, deskripsi);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, nama, kategori, poin, deskripsi } = body;

    if (!id || !nama || !kategori || poin === undefined) {
      return NextResponse.json({ error: "ID, nama, kategori, dan poin diperlukan" }, { status: 400 });
    }

    const data = await updateJenisPelanggaran(id, nama, kategori, poin, deskripsi);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json({ error: "ID jenis pelanggaran diperlukan" }, { status: 400 });
    }

    await deleteJenisPelanggaran(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
