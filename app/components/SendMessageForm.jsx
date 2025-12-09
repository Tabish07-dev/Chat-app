"use client";

import { useState, useEffect } from "react";

export default function SendMessageForm({ messages, setMessages, editMessage, setEditMessage }) {
  const [text, setText] = useState("");
  const [user, setUser] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (editMessage) {
      setText(editMessage.text || "");
      setUser(editMessage.user || "");
    }
  }, [editMessage]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!user.trim() || !text.trim()) return;

    setIsSending(true);
    setError(null);

    try {
      if (editMessage) {
        const res = await fetch(`/api/chat/${editMessage._id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, text }),
        });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const updated = await res.json();
        setMessages((prev) => prev.map((m) => (String(m._id) === String(updated._id) ? updated : m)));
        setEditMessage(null);
      } else {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user, text }),
        });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const newMessage = await res.json();
        const normalized = { ...newMessage, _id: String(newMessage._id ?? newMessage.id) };
        setMessages((prev) => [...prev, normalized]);
      }
      setText("");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSend} className="flex flex-col gap-2 mt-4">
      {!editMessage && (
        <input
          type="text"
          placeholder="Your Name"
          value={user}
          onChange={(e) => setUser(e.target.value)}
          className="border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder-gray-500"
          required
        />
      )}
      <input
        type="text"
        placeholder="Type a message..."
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="border border-gray-300 p-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black placeholder-gray-500"
        required
      />
      <button
        type="submit"
        className={`bg-blue-500 hover:bg-blue-600 transition text-white p-2 rounded-md font-semibold ${
          isSending ? "opacity-70 cursor-not-allowed" : ""
        }`}
        disabled={isSending}
      >
        {isSending ? "Sending..." : editMessage ? "Update" : "Send"}
      </button>

      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </form>
  );
}
