import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { deleteTreatmentLog } from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  const { id } = await params;

  try {
    const deleted = await deleteTreatmentLog(id);
    if (!deleted) {
      return NextResponse.json({ error: "Treatment log entry not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error(
      "Treatment log delete failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The treatment step could not be removed.", fallback: true },
      { status: 500 },
    );
  }
}
