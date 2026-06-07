import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { skincareLogSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const logs = await prisma.skincareLog.findMany({
      where: { userId: session.user.id },
      include: { product: true },
      orderBy: { usageDate: "desc" },
    });

    return NextResponse.json(logs);
  } catch (error) {
    console.error("GET logs error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = skincareLogSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const product = await prisma.skincareProduct.findFirst({
      where: { id: parsed.data.productId, userId: session.user.id },
    });

    if (!product) {
      return NextResponse.json({ message: "Produk tidak ditemukan" }, { status: 404 });
    }

    const log = await prisma.skincareLog.create({
      data: {
        userId: session.user.id,
        productId: parsed.data.productId,
        session: parsed.data.session,
        usageDate: new Date(parsed.data.usageDate),
        notes: parsed.data.notes,
      },
      include: { product: true },
    });

    return NextResponse.json(log, { status: 201 });
  } catch (error) {
    console.error("POST log error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
