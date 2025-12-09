"use client";

import { useEffect, useRef } from "react";
import Message from "./Message";

export default function ChatBox({ messages, handleEdit, handleDelete }) {
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-[450px] overflow-y-auto border p-4 rounded-md bg-gray-50 shadow-inner">
      {messages.length === 0 && <p className="text-center text-gray-400">No messages yet.</p>}
      {messages.map((msg) => (
        <Message
          key={String(msg._id ?? msg.id)}
          message={msg}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ))}
      <div ref={chatEndRef} />
    </div>
  );
}
