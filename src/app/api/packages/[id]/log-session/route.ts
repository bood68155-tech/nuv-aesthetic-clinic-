import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { logSessionForPackage } from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, { params }: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  const { id } = await params;

  try {
    const packageItem = await logSessionForPackage(id);
    if (!packageItem) {
      return NextResponse.json(
        { error: "No remaining sessions for this package." },
        { status: 404 },
      );
    }

    return NextResponse.json({ package: packageItem });
  } catch (error) {
    console.error(
      "Package session update failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The session could not be logged.", fallback: true },
      { status: 500 },
    );
  }
}
