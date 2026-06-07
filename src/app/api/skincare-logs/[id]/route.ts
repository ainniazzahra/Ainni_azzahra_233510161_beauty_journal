import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { skincareLogSchema } from "@/lib/validations";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();
    const parsed = skincareLogSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const existing = await prisma.skincareLog.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    const log = await prisma.skincareLog.update({
      where: { id },
      data: {
        productId: parsed.data.productId,
        session: parsed.data.session,
        usageDate: new Date(parsed.data.usageDate),
        notes: parsed.data.notes,
      },
      include: { product: true },
    });

    return NextResponse.json(log);
  } catch (error) {
    console.error("PUT log error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existing = await prisma.skincareLog.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    await prisma.skincareLog.delete({ where: { id } });

    return NextResponse.json({ message: "Catatan berhasil dihapus" });
  } catch (error) {
    console.error("DELETE log error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
