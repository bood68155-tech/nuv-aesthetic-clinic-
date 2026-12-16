import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import {
  createTreatmentLog,
  listTreatmentLogs,
  type NewTreatmentLogInput,
} from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const patientId =
    new URL(request.url).searchParams.get("patientId")?.trim() || undefined;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ source: "fallback", entries: [] });
  }

  try {
    const entries = (await listTreatmentLogs(patientId)) ?? [];
    return NextResponse.json(
      { source: "database", entries },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Treatment log read failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Treatment logs could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  let body: Partial<NewTreatmentLogInput>;
  try {
    body = (await request.json()) as Partial<NewTreatmentLogInput>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const result = await createTreatmentLog({
      patientId: String(body.patientId ?? ""),
      zoneId: String(body.zoneId ?? ""),
      zoneLabel: String(body.zoneLabel ?? ""),
      zoneIndex: String(body.zoneIndex ?? ""),
      mode: String(body.mode ?? ""),
      dose: Number(body.dose),
      notes: String(body.notes ?? ""),
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ entry: result.entry }, { status: 201 });
  } catch (error) {
    console.error(
      "Treatment log save failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The treatment step could not be saved.", fallback: true },
      { status: 500 },
    );
  }
}
