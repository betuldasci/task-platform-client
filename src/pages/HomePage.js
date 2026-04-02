import { useEffect, useState, useCallback } from "react";
import API from "../api/axios";
import TaskCard from "../components/TaskCard";
import TaskChart from "../components/TaskChart";

const HomePage = () => {
  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState(null); // null = hepsi

  const getUserIdFromToken = () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    const payload = JSON.parse(atob(token.split(".")[1]));
    return parseInt(payload.userId);
  };

  const currentUserId = getUserIdFromToken();

  const fetchTasks = useCallback(async () => {
    try {
      const response = await API.get("/task/all");
      setTasks(response.data);
    } catch (err) {
      console.error("Görevler yüklenemedi", err);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleDelete = async (id) => {
    try {
      await API.delete(`/Task/${id}`);
      fetchTasks();
    } catch (err) {
      alert(err.response?.data?.message || "Silme işlemi başarısız");
    }
  };

  // Grafik verileri hesapla
  const now = new Date();
  const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

  const completed = tasks.filter((t) => t.isCompleted);
  const overdue = tasks.filter(
    (t) => !t.isCompleted && t.dueDate && new Date(t.dueDate) < now
  );
  const dueSoon = tasks.filter(
    (t) =>
      !t.isCompleted &&
      t.dueDate &&
      new Date(t.dueDate) >= now &&
      new Date(t.dueDate) <= threeDaysLater
  );
  const normal = tasks.filter(
    (t) =>
      !t.isCompleted &&
      (!t.dueDate || new Date(t.dueDate) > threeDaysLater)
  );

  const chartData = [
    { name: "Tamamlanan", value: completed.length, color: "#4caf50" },
    { name: "Süresi Geçen", value: overdue.length, color: "#f44336" },
    { name: "Son 3 Gün", value: dueSoon.length, color: "#ff9800" },
    { name: "Normal", value: normal.length, color: "#2196f3" },
  ].filter((d) => d.value > 0);

  // Filtreleme
  const getFilteredTasks = () => {
    switch (activeFilter) {
      case "Tamamlanan":
        return completed;
      case "Süresi Geçen":
        return overdue;
      case "Son 3 Gün":
        return dueSoon;
      case "Normal":
        return normal;
      default:
        return tasks;
    }
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div style={{ maxWidth: "1200px", margin: "20px auto", padding: "0 20px" }}>
      <h2>Ev Görevleri</h2>

      {/* Grafik */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "20px",
          marginBottom: "30px",
          padding: "20px",
          backgroundColor: "#fafafa",
          borderRadius: "12px",
        }}
      >
        <TaskChart
          data={chartData}
          activeFilter={activeFilter}
          onSliceClick={(name) =>
            setActiveFilter(activeFilter === name ? null : name)
          }
        />
        <div>
          <p style={{ fontWeight: "bold", marginBottom: "8px" }}>
            Toplam: {tasks.length} görev
          </p>
          {chartData.map((d) => (
            <div
              key={d.name}
              onClick={() =>
                setActiveFilter(activeFilter === d.name ? null : d.name)
              }
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                padding: "4px 8px",
                borderRadius: "4px",
                backgroundColor:
                  activeFilter === d.name ? "#e0e0e0" : "transparent",
              }}
            >
              <span
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "50%",
                  backgroundColor: d.color,
                  display: "inline-block",
                }}
              />
              <span>
                {d.name}: {d.value}
              </span>
            </div>
          ))}
          {activeFilter && (
            <button
              onClick={() => setActiveFilter(null)}
              style={{
                marginTop: "8px",
                padding: "4px 12px",
                border: "1px solid #999",
                borderRadius: "4px",
                backgroundColor: "#fff",
                cursor: "pointer",
              }}
            >
              Filtreyi Kaldır
            </button>
          )}
        </div>
      </div>

      {/* Görev grid'i — responsive */}
      {filteredTasks.length === 0 ? (
        <p style={{ color: "#888", textAlign: "center" }}>Görev bulunamadı.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
          }}
          className="task-grid"
        >
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={handleDelete}
              onUpdate={fetchTasks}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}

      {/* Responsive CSS */}
      <style>{`
        .task-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }
        @media (max-width: 1024px) {
          .task-grid {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }
        @media (max-width: 768px) {
          .task-grid {
            grid-template-columns: repeat(2, 1fr) !important;
          }
        }
        @media (max-width: 480px) {
          .task-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;