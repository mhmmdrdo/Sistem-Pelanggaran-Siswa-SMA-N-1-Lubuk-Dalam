import { NextResponse } from "next/server";
import { getSiswa, createSiswa, updateSiswa, deleteSiswa } from "@/lib/api";

export async function GET() {
  try {
    const data = await getSiswa();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nis, nama, kelas_id, jenis_kelamin } = body;

    if (!nis || !nama || !jenis_kelamin) {
      return NextResponse.json({ error: "NIS, nama, dan jenis kelamin diperlukan" }, { status: 400 });
    }

    const data = await createSiswa(nis, nama, kelas_id || null, jenis_kelamin);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, nis, nama, kelas_id, jenis_kelamin } = body;

    if (!id || !nis || !nama || !jenis_kelamin) {
      return NextResponse.json({ error: "ID, NIS, nama, dan jenis kelamin diperlukan" }, { status: 400 });
    }

    const data = await updateSiswa(id, nis, nama, kelas_id || null, jenis_kelamin);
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
      return NextResponse.json({ error: "ID siswa diperlukan" }, { status: 400 });
    }

    await deleteSiswa(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
