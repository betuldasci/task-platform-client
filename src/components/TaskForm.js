import { useState } from "react";
import API from "../api/axios";

const TaskForm = ({ onCreated }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(1);
  const [dueDate, setDueDate] = useState("");
  const[submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await API.post("/Task", {
      title,
      description,
      priority: parseInt(priority),
      dueDate: dueDate || null,
    });
    setTitle("");
    setDescription("");
    setPriority(1);
    setDueDate("");
    setSubmitting(false);
    onCreated();
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: "20px", padding: "16px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h3>Yeni Görev Ekle</h3>
      <input type="text" placeholder="Başlık" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3}
        style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ddd", boxSizing: "border-box" }} />
      <textarea placeholder="Açıklama" value={description} onChange={(e) => setDescription(e.target.value)}
        style={{ width: "100%", padding: "8px", marginBottom: "8px", borderRadius: "4px", border: "1px solid #ddd", boxSizing: "border-box" }} />
      <div style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}
          style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }}>
          <option value={0}>Low</option>
          <option value={1}>Medium</option>
          <option value={2}>High</option>
          <option value={3}>Urgent</option>
        </select>
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)}
          style={{ padding: "8px", borderRadius: "4px", border: "1px solid #ddd" }} />
      </div>
      <button type="submit" disabled={submitting} style={{ background: submitting ? "#666" : "#1a1a2e", color: "white", border: "none", padding: "10px 20px", borderRadius: "4px", cursor: submitting ? "not-allowed" : "pointer" }}>
  {submitting ? "Ekleniyor..." : "Ekle"}
</button>
    </form>
  );
};

export default TaskForm;