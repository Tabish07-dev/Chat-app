import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Message from "@/models/Message";
import { updateMessage, deleteMessage as deleteInMemory } from "@/lib/inMemory";

let dbAvailable = false;

async function initDb() {
  try {
    const conn = await connectDB();
    dbAvailable = !!conn;
  } catch (err) {
    dbAvailable = false;
  }
}

initDb();

export async function PATCH(request, { params }) {
  const { id } = params || {};
  function extractIdFromUrl(req) {
    try {
      const p = new URL(req.url).pathname;
      const parts = p.split("/").filter(Boolean);
      return parts[parts.length - 1];
    } catch (e) {
      return undefined;
    }
  }
  const effectiveId = id || extractIdFromUrl(request);
  console.log('PATCH effectiveId=', effectiveId);
  const body = await request.json();
  if (!body || (!body.text && !body.user)) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  if (dbAvailable) {
    const updated = await Message.findByIdAndUpdate(effectiveId, body, { new: true });
    if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(updated);
  }

  const updated = updateMessage(effectiveId, body);
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(request, { params }) {
  const { id } = params || {};
  function extractIdFromUrl(req) {
    try {
      const p = new URL(req.url).pathname;
      const parts = p.split("/").filter(Boolean);
      return parts[parts.length - 1];
    } catch (e) {
      return undefined;
    }
  }
  const effectiveId = id || extractIdFromUrl(request);
  console.log("DELETE /api/chat/:id called with id=", id, "effectiveId=", effectiveId);
  try {
    console.log('Request url:', request.url);
    console.log('Request method:', request.method);
  } catch (e) {
    console.log('Failed to read request meta', e);
  }
  if (dbAvailable) {
    const deleted = await Message.findByIdAndDelete(effectiveId);
    console.log("DB delete result:", deleted);
    if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  }

  const ok = deleteInMemory(effectiveId);
  console.log("in-memory delete result:", ok);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
