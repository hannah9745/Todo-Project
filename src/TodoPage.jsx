import { useState, useEffect } from "react";
import "./TodoPage.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTrash,
  faPen,
  faTimes,
  faArrowRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:5000";

function TodoPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingTask, setEditingTask] = useState(null);
  const [isEditFormVisible, setIsEditFormVisible] = useState(false);
  const [selectedTodoStatus, setSelectedTodoStatus] = useState("all");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  // 🔐 Protect route
  useEffect(() => {
    if (!userId) navigate("/login");
  }, [userId, navigate]);

  // 📥 Fetch tasks function
  const fetchTodos = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const res = await fetch(
        `${API}/tasks/users/all/${userId}?status=${selectedTodoStatus}`
      );
      if (!res.ok) throw new Error("Failed to fetch tasks");
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔄 Fetch tasks on mount and when status changes
  useEffect(() => {
    fetchTodos();
  }, [userId, selectedTodoStatus]);

  // ➕ Add task
  const handleAdd = async () => {
  if (!title) return;
  try {
    const res = await fetch(`${API}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        user_id: parseInt(userId), // convert to number
      }),
    });

    if (!res.ok) throw new Error("Add failed");

    setTitle("");
    setDescription("");
    setSelectedTodoStatus("all");
    await fetchTodos(); // Refresh tasks
  } catch (err) {
    setError(err.message || "Error adding task");
  }
};


  // ✏️ Edit
  const handleEdit = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setIsEditFormVisible(true);
  };

  const handleSaveEdit = async () => {
    if (!editingTask) return;

    try {
      const res = await fetch(`${API}/tasks/${editingTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) throw new Error("Update failed");

      await fetchTodos(); // Refresh tasks
      handleCancelEdit();
    } catch (err) {
      setError(err.message || "Update failed");
    }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setIsEditFormVisible(false);
    setTitle("");
    setDescription("");
  };

  // 🗑 Delete
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err.message || "Error deleting task");
    }
  };

  // ✅ Status change
  const handleStatusChange = async (id, checked) => {
    const status = checked ? "completed" : "pending";

    try {
      const res = await fetch(`${API}/tasks/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Status update failed");

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
    } catch (err) {
      setError(err.message || "Error updating status");
    }
  };

  // 🚪 Logout
  const handleLogout = () => {
    localStorage.removeItem("userId");
    navigate("/");
  };

  return (
    <div className="todo-container">
      <h1>My Tasks</h1>

      <button className="logout-btn" onClick={handleLogout}>
        <FontAwesomeIcon icon={faArrowRightFromBracket} /> Logout
      </button>

      <div className="input-area">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Task description"
        />

        {!isEditFormVisible ? (
          <button onClick={handleAdd} disabled={!title}>
            Add
          </button>
        ) : (
          <div className="edit-buttons">
            <button onClick={handleSaveEdit} disabled={!title}>
              <FontAwesomeIcon icon={faPen} /> Update
            </button>
            <button onClick={handleCancelEdit}>
              <FontAwesomeIcon icon={faTimes} /> Cancel
            </button>
          </div>
        )}
      </div>

      <div className="filter-container">
        <label>Filter By Status</label>
        <select
          value={selectedTodoStatus}
          onChange={(e) => setSelectedTodoStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {tasks.length === 0 ? (
        <p>No tasks found</p>
      ) : (
        <table className="task-table">
          <tbody>
            {tasks.map((t) => (
              <tr
                key={t.id}
                className={
                  t.status === "completed" ? "completed-row" : "pending-row"
                }
              >
                <td>{t.title}</td>
                <td>{t.status}</td>
                <td>{t.description}</td>
                <td>
                  <input
                    type="checkbox"
                    checked={t.status === "completed"}
                    onChange={(e) =>
                      handleStatusChange(t.id, e.target.checked)
                    }
                  />
                </td>
                <td>
                  <button
                    className="icon-button delete"
                    onClick={() => handleDelete(t.id)}
                  >
                    <FontAwesomeIcon icon={faTrash} />
                  </button>
                  <button
                    className="icon-button edit"
                    onClick={() => handleEdit(t)}
                  >
                    <FontAwesomeIcon icon={faPen} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default TodoPage;
