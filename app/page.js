"use client";

import { useState, useEffect } from "react";
import ChatBox from "./components/ChatBox";
import SendMessageForm from "./components/SendMessageForm";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [editMessage, setEditMessage] = useState(null);

  useEffect(() => {
    const fetchMessages = async () => {
      const res = await fetch("/api/chat");
      const data = await res.json();
      setMessages(data);
    };
    fetchMessages();
  }, []);

  const handleEdit = (msg) => setEditMessage(msg);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      console.log('Deleting message id=', id);
      const res = await fetch(`/api/chat`, {
        method: "DELETE",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      console.log('Delete response status=', res.status);
      const text = await res.text();
      console.log('Delete response body:', text);
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      setMessages((prev) => prev.filter((m) => String(m._id) !== String(id)));
    } catch (err) {
      console.error("Delete failed", err);
      alert('Failed to delete message');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 border rounded-xl shadow-lg bg-white">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-500">💬 Chat App</h1>
      <ChatBox messages={messages} handleEdit={handleEdit} handleDelete={handleDelete} />
      <SendMessageForm
        messages={messages}
        setMessages={setMessages}
        editMessage={editMessage}
        setEditMessage={setEditMessage}
      />
    </div>
  );
}
