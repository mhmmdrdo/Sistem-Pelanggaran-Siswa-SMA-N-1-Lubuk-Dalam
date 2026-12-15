import { NextResponse } from "next/server";
import { getPelanggaran, createPelanggaran, updatePelanggaran, deletePelanggaran } from "@/lib/api";

export async function GET() {
  try {
    const data = await getPelanggaran();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { siswa_id, pelanggaran_id, poin, tanggal, keterangan, pencatat, status } = body;

    if (!siswa_id || !tanggal) {
      return NextResponse.json({ error: "Siswa ID dan tanggal diperlukan" }, { status: 400 });
    }

    const data = await createPelanggaran(
      siswa_id,
      pelanggaran_id || null,
      poin || 0,
      tanggal,
      keterangan,
      pencatat,
      status || "Diproses"
    );
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, siswa_id, pelanggaran_id, poin, tanggal, keterangan, pencatat, status } = body;

    if (!id || !siswa_id || !tanggal) {
      return NextResponse.json({ error: "ID, siswa ID, dan tanggal diperlukan" }, { status: 400 });
    }

    const data = await updatePelanggaran(
      id,
      siswa_id,
      pelanggaran_id || null,
      poin || 0,
      tanggal,
      keterangan,
      pencatat,
      status
    );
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
      return NextResponse.json({ error: "ID pelanggaran diperlukan" }, { status: 400 });
    }

    await deletePelanggaran(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
