import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Message from "@/models/Message";

// In-memory fallback store used when MongoDB is not configured or not available.
const inMemoryMessages = [];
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

  return NextResponse.json(inMemoryMessages);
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
  inMemoryMessages.push(message);
  return NextResponse.json(message);
}
