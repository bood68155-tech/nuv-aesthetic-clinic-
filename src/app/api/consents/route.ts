import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import {
  createConsentSignature,
  listConsentSignatures,
  type NewConsentInput,
} from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const patientId =
    new URL(request.url).searchParams.get("patientId")?.trim() || undefined;

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ source: "fallback", consents: [] });
  }

  try {
    const consents = (await listConsentSignatures(patientId)) ?? [];
    return NextResponse.json(
      { source: "database", consents },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Consent read failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json({ error: "Consent records could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  let body: Partial<NewConsentInput>;
  try {
    body = (await request.json()) as Partial<NewConsentInput>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const result = await createConsentSignature({
      patientId: String(body.patientId ?? ""),
      patientName: String(body.patientName ?? ""),
      treatmentName: String(body.treatmentName ?? ""),
      doctorName: String(body.doctorName ?? ""),
      signatureDataUrl: String(body.signatureDataUrl ?? ""),
      signedAt: body.signedAt ? String(body.signedAt) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ consent: result.consent }, { status: 201 });
  } catch (error) {
    console.error(
      "Consent save failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The consent signature could not be saved.", fallback: true },
      { status: 500 },
    );
  }
}
