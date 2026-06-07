import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.lte = end;
    }

    const [logs, conditions] = await Promise.all([
      prisma.skincareLog.findMany({
        where: {
          userId: session.user.id,
          ...(Object.keys(dateFilter).length > 0 && { usageDate: dateFilter }),
        },
        include: { product: true },
        orderBy: { usageDate: "desc" },
      }),
      prisma.skinCondition.findMany({
        where: {
          userId: session.user.id,
          ...(Object.keys(dateFilter).length > 0 && { conditionDate: dateFilter }),
        },
        orderBy: { conditionDate: "desc" },
      }),
    ]);

    return NextResponse.json({ logs, conditions });
  } catch (error) {
    console.error("GET history error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
