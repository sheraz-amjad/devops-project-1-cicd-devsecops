import { useState, useEffect } from "react";

const API = "/api/tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    const res = await fetch(API);
    setTasks(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    setTitle("");
    fetchTasks();
  };

  const toggleTask = async (task) => {
    await fetch(`${API}/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed }),
    });
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await fetch(`${API}/${id}`, { method: "DELETE" });
    fetchTasks();
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>TaskFlow</h1>
      <p style={styles.sub}>CI/CD + DevSecOps Demo Application</p>

      <form onSubmit={addTask} style={styles.form}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a new task..."
          style={styles.input}
        />
        <button type="submit" style={styles.btn}>
          Add
        </button>
      </form>

      {loading ? (
        <p>Loading...</p>
      ) : tasks.length === 0 ? (
        <p style={styles.empty}>No tasks yet. Add one above.</p>
      ) : (
        <ul style={styles.list}>
          {tasks.map((t) => (
            <li key={t.id} style={styles.item}>
              <span
                onClick={() => toggleTask(t)}
                style={{
                  ...styles.title,
                  textDecoration: t.completed ? "line-through" : "none",
                  opacity: t.completed ? 0.5 : 1,
                  cursor: "pointer",
                }}
              >
                {t.completed ? "✅" : "⬜"} {t.title}
              </span>
              <button onClick={() => deleteTask(t.id)} style={styles.del}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  container: {
    maxWidth: 600,
    margin: "40px auto",
    padding: 24,
    fontFamily: "system-ui, sans-serif",
  },
  heading: { margin: 0, fontSize: 32 },
  sub: { color: "#666", marginTop: 4 },
  form: { display: "flex", gap: 8, marginTop: 24 },
  input: {
    flex: 1,
    padding: "10px 14px",
    fontSize: 16,
    border: "1px solid #ccc",
    borderRadius: 6,
  },
  btn: {
    padding: "10px 20px",
    fontSize: 16,
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    cursor: "pointer",
  },
  list: { listStyle: "none", padding: 0, marginTop: 20 },
  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid #eee",
  },
  title: { fontSize: 16 },
  del: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: 4,
    padding: "6px 12px",
    cursor: "pointer",
  },
  empty: { color: "#999", marginTop: 20 },
};
