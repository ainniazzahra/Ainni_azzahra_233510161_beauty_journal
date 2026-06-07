import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { skinConditionSchema } from "@/lib/validations";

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
    const parsed = skinConditionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const existing = await prisma.skinCondition.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    const condition = await prisma.skinCondition.update({
      where: { id },
      data: {
        conditionDate: new Date(parsed.data.conditionDate),
        overallRating: parsed.data.overallRating,
        description: parsed.data.description,
      },
    });

    return NextResponse.json(condition);
  } catch (error) {
    console.error("PUT condition error:", error);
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

    const existing = await prisma.skinCondition.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!existing) {
      return NextResponse.json({ message: "Catatan tidak ditemukan" }, { status: 404 });
    }

    await prisma.skinCondition.delete({ where: { id } });

    return NextResponse.json({ message: "Catatan berhasil dihapus" });
  } catch (error) {
    console.error("DELETE condition error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
