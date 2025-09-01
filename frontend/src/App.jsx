import React, { useEffect, useMemo, useState } from "react";
import TaskForm from "./components/TaskForm.jsx";
import TaskList from "./components/TaskList.jsx";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE}/tasks`);
      const data = await res.json();
      setTasks(data);
      setError("");
    } catch (e) {
      setError("Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (title) => {
    const res = await fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    if (!res.ok) return;
    const created = await res.json();
    setTasks((prev) => [created, ...prev]);
  };

  const deleteTask = async (id) => {
    const res = await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setTasks((prev) => prev.filter((t) => t._id !== id));
  };

  const toggleTask = async (id) => {
    const res = await fetch(`${API_BASE}/tasks/${id}`, { method: "PATCH" });
    if (!res.ok) return;
    const updated = await res.json();
    setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
  };

  const pendingCount = useMemo(() => tasks.filter(t => t.status === "pending").length, [tasks]);

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow bg-blue-800">
        <div className="mx-auto max-w-3xl px-4 py-6">
          <h1 className="text-3xl font-bold bg-blue-800 text-center">TaskFlow Manager</h1>
          <p className="text-2xl text-gray-600 font-bold text-center"> <h2>welcome-add task</h2></p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 bg-red-300">
        <div className="mb-6">
          <TaskForm onAdd={addTask} />
        </div>

        {loading ? (
          <div className="text-gray-600">Loading…</div>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <>
            <div className="mb-4 text-sm text-gray-600 text-center">
              {tasks.length} total • {pendingCount} pending
            </div>
            <TaskList tasks={tasks} onDelete={deleteTask} onToggle={toggleTask} />
          </>
        )}
      </main>

      <footer className="mx-auto max-w-3xl px-4 pb-12 text-5xs text-gray-500 text-center bg-blue-800 font-bold">
        THESE ARE YOUR TASKES-ALL THE BEST
      </footer>
    </div>
  );
}
