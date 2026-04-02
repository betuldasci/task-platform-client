import { useEffect, useState, useCallback } from "react";
import API from "../api/axios";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

const DashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("my-created");
   
  const fetchTasks = useCallback(async () => {
    let url = "/Task";
    if (filter === "my-assigned") url = "/Task/my-tasks";
    if (filter === "unassigned") url = "/Task/unassigned";
    if (filter === "completed") url = "/Task/completed";

    const response = await API.get(url);
    setTasks(response.data);
  }, [filter]);
    // DashboardPage.js içinde — token'dan userId çekme
    const getUserIdFromToken = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return parseInt(payload.userId);
    };

    const currentUserId = getUserIdFromToken();
     const handleDelete = async (id) => {
    try {
        await API.delete(`/Task/${id}`);
        fetchTasks();
    } catch (err) {
        alert(err.response?.data?.message || 'Silme işlemi başarısız');
    }
    };
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "0 20px" }}>
      <h2>Görevlerim</h2>
      <TaskForm onCreated={fetchTasks} />

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        {[
          { key: "my-created", label: "Oluşturduklarım" },
          { key: "my-assigned", label: "Bana Atananlar" },
          { key: "unassigned", label: "Atanmamışlar" },
          { key: "completed", label: "Tamamlananlar" },
        ].map((f) => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{ padding: "8px 16px", borderRadius: "4px", border: "none", cursor: "pointer",
              background: filter === f.key ? "#1a1a2e" : "#ddd", color: filter === f.key ? "white" : "black" }}>
            {f.label}
          </button>
        ))}
      </div>

      {tasks.length === 0 ? (
        <p style={{ color: "#888" }}>Görev bulunamadı.</p>
      ) : (
        tasks.map((task) => <TaskCard key={task.id} task={task} onDelete={handleDelete} onUpdate={fetchTasks} currentUserId={currentUserId} />)
      )}
    </div>
  );
};

export default DashboardPage;