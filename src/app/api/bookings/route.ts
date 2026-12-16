import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { createBooking, type NewBookingInput } from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  let body: Partial<NewBookingInput>;
  try {
    body = (await request.json()) as Partial<NewBookingInput>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  try {
    const result = await createBooking({
      patientName: String(body.patientName ?? ""),
      patientEmail: String(body.patientEmail ?? ""),
      patientPhone: String(body.patientPhone ?? ""),
      treatmentId: String(body.treatmentId ?? ""),
      doctorId: String(body.doctorId ?? ""),
      appointmentDate: String(body.appointmentDate ?? ""),
      appointmentTime: String(body.appointmentTime ?? ""),
      durationMinutes: Number(body.durationMinutes) || 40,
      notes: String(body.notes ?? ""),
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch (error) {
    console.error(
      "Booking save failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The booking could not be saved. Please try again.", fallback: true },
      { status: 500 },
    );
  }
}
