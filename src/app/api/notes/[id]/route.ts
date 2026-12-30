import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ApiError, handleApiError, requireApiUser } from "@/lib/http";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireApiUser();
    const { id } = await params;
    const result = getDb().prepare("DELETE FROM notes WHERE id = ? AND user_id = ?").run(id, user.id);
    if (result.changes === 0) throw new ApiError("Note not found.", 404);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
