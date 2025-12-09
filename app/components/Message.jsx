import { format } from "date-fns";

export default function Message({ message, onEdit, onDelete }) {
  const id = message._id ?? message.id;

  function handleDeleteClick() {
    if (!id) {
      console.warn("Message id is missing, cannot delete", message);
      return;
    }
    onDelete(String(id));
  }

  function handleEditClick() {
    onEdit(message);
  }

  return (
    <div className="my-2 flex flex-col group relative">
      <div className="p-3 rounded-lg bg-blue-500 text-black max-w-xs break-words shadow relative">
        <span className="font-bold">{message.user}: </span>
        <span>{message.text}</span>

       
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 flex gap-1">
          <button
            onClick={handleEditClick}
            className="text-yellow-300 hover:text-yellow-400 text-xs font-semibold"
          >
            Edit
          </button>
          <button
            onClick={handleDeleteClick}
            className="text-red-400 hover:text-red-500 text-xs font-semibold"
          >
            Delete
          </button>
        </div>
      </div>

      <span className="text-xs text-gray-400 mt-1">
        {format(new Date(message.updatedAt || message.createdAt), "hh:mm a, dd MMM")}
      </span>
    </div>
  );
}
