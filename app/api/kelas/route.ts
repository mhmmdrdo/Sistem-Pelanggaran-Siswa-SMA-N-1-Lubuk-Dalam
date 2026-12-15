import { NextResponse } from "next/server";
import { getKelas, createKelas, updateKelas, deleteKelas } from "@/lib/api";

export async function GET() {
  try {
    const data = await getKelas();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nama } = body;

    if (!nama) {
      return NextResponse.json({ error: "Nama kelas diperlukan" }, { status: 400 });
    }

    const data = await createKelas(nama);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, nama } = body;

    if (!id || !nama) {
      return NextResponse.json({ error: "ID dan nama kelas diperlukan" }, { status: 400 });
    }

    const data = await updateKelas(id, nama);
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
      return NextResponse.json({ error: "ID kelas diperlukan" }, { status: 400 });
    }

    await deleteKelas(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
