import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { updateStockQuantity } from "@/lib/clinicRepository";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured.", fallback: true },
      { status: 503 },
    );
  }

  const { id } = await params;

  let body: { delta?: unknown };
  try {
    body = (await request.json()) as { delta?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const delta = Number(body.delta);
  if (!Number.isInteger(delta) || delta === 0) {
    return NextResponse.json(
      { error: "Send a non-zero whole-number stock change." },
      { status: 400 },
    );
  }

  try {
    const item = await updateStockQuantity(id, delta);
    if (!item) {
      return NextResponse.json({ error: "Stock item not found." }, { status: 404 });
    }

    return NextResponse.json({ item });
  } catch (error) {
    console.error(
      "Stock update failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "The stock level could not be updated.", fallback: true },
      { status: 500 },
    );
  }
}
