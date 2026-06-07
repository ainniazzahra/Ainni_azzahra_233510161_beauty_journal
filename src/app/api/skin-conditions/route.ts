import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { skinConditionSchema } from "@/lib/validations";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const conditions = await prisma.skinCondition.findMany({
      where: { userId: session.user.id },
      orderBy: { conditionDate: "desc" },
    });

    return NextResponse.json(conditions);
  } catch (error) {
    console.error("GET conditions error:", error);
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
    const parsed = skinConditionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const condition = await prisma.skinCondition.create({
      data: {
        userId: session.user.id,
        conditionDate: new Date(parsed.data.conditionDate),
        overallRating: parsed.data.overallRating,
        description: parsed.data.description,
      },
    });

    return NextResponse.json(condition, { status: 201 });
  } catch (error) {
    console.error("POST condition error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
