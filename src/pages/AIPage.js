import { useState, useEffect } from "react";
import API from "../api/axios";

const AIPage = () => {
  const [tasks, setTasks] = useState([]);
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await API.get("/Task");
        setTasks(response.data);
      } catch (err) {
        console.error("Görevler yüklenemedi.");
      }
    };
    fetchTasks();
  }, []);

  const handleAction = async (endpoint) => {
    setLoading(true);
    setResult("");
    try {
      let response;
      if (endpoint === "daily-plan") {
        response = await API.post(`/AI/${endpoint}`);
      } else {
        response = await API.post(`/AI/${endpoint}`, { taskId: parseInt(selectedTaskId) });
      }
      setResult(response.data.result);
    } catch (err) {
      setResult(err.response?.data?.message || "Bir hata oluştu.");
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: "800px", margin: "20px auto", padding: "0 20px" }}>
      <h2>AI Asistan</h2>

      <div style={{ marginBottom: "20px", padding: "16px", border: "1px solid #ddd", borderRadius: "8px" }}>
        <h3>Görev Bazlı AI</h3>
        <select value={selectedTaskId} onChange={(e) => setSelectedTaskId(e.target.value)}
          style={{ padding: "8px", marginRight: "10px", borderRadius: "4px", border: "1px solid #ddd", minWidth: "250px" }}>
          <option value="">Görev seçin...</option>
          {tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.title}
            </option>
          ))}
        </select>
        <button onClick={() => handleAction("improve-task")} disabled={loading || !selectedTaskId}
          style={{ padding: "8px 16px", marginRight: "8px", background: "#1a1a2e", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Görevi İyileştir
        </button>
        <button onClick={() => handleAction("suggest-priority")} disabled={loading || !selectedTaskId}
          style={{ padding: "8px 16px", background: "#0f3460", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Öncelik Öner
        </button>
      </div>

      <div style={{ marginBottom: "20px", padding: "16px", border: "1px solid #ddd", borderRadius: "8px" }}>
        <h3>Günlük Plan</h3>
        <button onClick={() => handleAction("daily-plan")} disabled={loading}
          style={{ padding: "8px 16px", background: "#533483", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
          Bugünün Planını Oluştur
        </button>
      </div>

      {loading && <p>AI düşünüyor...</p>}
      {result && (
        <div style={{ padding: "16px", background: "#f5f5f5", borderRadius: "8px", whiteSpace: "pre-wrap" }}>
          <h3>AI Yanıtı</h3>
          <p>{result}</p>
        </div>
      )}
    </div>
  );
};

export default AIPage;