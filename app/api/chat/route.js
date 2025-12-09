import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Message from "@/models/Message";
import { getMessages, addMessage } from "@/lib/inMemory";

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

export async function GET() {
  if (dbAvailable) {
    const messages = await Message.find().sort({ createdAt: 1 });
    return NextResponse.json(messages);
  }

  return NextResponse.json(getMessages());
}

export async function POST(request) {
  const { user, text } = await request.json();
  if (!user || !text) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  if (dbAvailable) {
    const message = new Message({ user, text });
    await message.save();
    return NextResponse.json(message);
  }

  const message = {
    _id: Date.now().toString(),
    user,
    text,
    createdAt: new Date().toISOString(),
  };
  addMessage(message);
  return NextResponse.json(message);
}

  export async function DELETE(request) {
    try {
      const body = await request.json();
      const { id } = body || {};
      console.log('DELETE /api/chat body id=', id);
      if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

      // try DB first
      try {
        const conn = await connectDB();
        if (conn) {
          const deleted = await Message.findByIdAndDelete(id);
          console.log('DB delete result (body):', deleted);
          if (!deleted) return NextResponse.json({ error: 'Not found' }, { status: 404 });
          return NextResponse.json({ success: true });
        }
      } catch (e) {
        console.log('DB delete (body) error, falling back to in-memory', e.message || e);
      }

      // in-memory fallback
      const idx = inMemoryMessages.findIndex((m) => String(m._id) === String(id) || String(m.id) === String(id));
      if (idx === -1) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      inMemoryMessages.splice(idx, 1);
      return NextResponse.json({ success: true });
    } catch (e) {
      console.error('DELETE /api/chat error:', e);
      return NextResponse.json({ error: 'Bad Request' }, { status: 400 });
    }
  }
