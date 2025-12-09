// Simple in-memory message store for fallback when MongoDB is unavailable
const messages = [];

export function getMessages() {
  return messages;
}

export function addMessage(msg) {
  messages.push(msg);
  return msg;
}

export function updateMessage(id, data) {
  const idx = messages.findIndex((m) => String(m._id) === String(id));
  if (idx === -1) return null;
  messages[idx] = { ...messages[idx], ...data };
  return messages[idx];
}

export function deleteMessage(id) {
  const idx = messages.findIndex((m) => String(m._id) === String(id));
  if (idx === -1) return false;
  messages.splice(idx, 1);
  return true;
}
