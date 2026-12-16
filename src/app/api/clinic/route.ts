import { NextResponse } from "next/server";
import { getClinicSnapshot } from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

export async function GET() {
  const snapshot = await getClinicSnapshot();
  return NextResponse.json(snapshot, {
    headers: { "Cache-Control": "no-store" },
  });
}
