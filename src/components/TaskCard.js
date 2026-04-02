import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const priorityColors = {
  0: '#28a745',
  1: '#ffc107',
  2: '#fd7e14',
  3: '#dc3545',
};

const statusLabels = {
  0: 'Yapılacak',
  1: 'Devam Ediyor',
  2: 'Tamamlandı',
};

const TaskCard = ({ task, onDelete, onUpdate, currentUserId }) => {
  const myAssignment = task.assignments?.find(a => a.userId === currentUserId);
  const isAssigned = !!myAssignment;
  const hasAnyAssignment = task.assignments?.length > 0;

  const [showAssignDropdown, setShowAssignDropdown] = useState(false);
  const [users, setUsers] = useState([]);

  // Kullanıcı listesini çek (dropdown açılınca)
  useEffect(() => {
    if (showAssignDropdown && users.length === 0) {
      api.get('/auth/users').then(res => setUsers(res.data)).catch(() => {});
    }
  }, [showAssignDropdown, users.length]);

  const handleClaim = async () => {
    try {
      await api.patch(`/task/${task.id}/claim`);
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.message || 'Görev alınamadı');
    }
  };

  const handleCompleteMyPart = async () => {
    try {
      await api.patch(`/task/${task.id}/complete-my-part`);
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.message || 'İşlem başarısız');
    }
  };

  const handleAssignTo = async (userId) => {
    try {
      await api.patch(`/task/${task.id}/assign`, { userId });
      setShowAssignDropdown(false);
      onUpdate();
    } catch (err) {
      alert(err.response?.data?.message || 'Atama başarısız');
    }
  };

  const cardBackground = task.isCompleted
    ? '#f0f0f0'
    : isAssigned
      ? '#e8f5e9'
      : '#fff';

  const cardBorderColor = isAssigned ? '#4caf50' : '#ddd';

  // Bu task'a zaten atanmış userId'leri bul
  const assignedUserIds = task.assignments?.map(a => a.userId) || [];

  return (
    <div style={{
      border: `1px solid ${cardBorderColor}`,
      borderLeft: `5px solid ${priorityColors[task.priority] || '#ccc'}`,
      borderRadius: '8px',
      padding: '16px',
      marginBottom: '12px',
      backgroundColor: cardBackground,
      transition: 'background-color 0.3s ease',
      position: 'relative'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ margin: 0 }}>{task.title}</h3>
        {isAssigned && (
          <span style={{
            backgroundColor: myAssignment.isCompleted ? '#4caf50' : '#2196f3',
            color: '#fff',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '12px'
          }}>
            {myAssignment.isCompleted ? '✅ Tamamladım' : '📌 Üstümde'}
          </span>
        )}
      </div>

      <p>{task.description}</p>
      <p><strong>Durum:</strong> {statusLabels[task.status]}</p>
      <p><strong>Öncelik:</strong> {['Düşük', 'Orta', 'Yüksek', 'Acil'][task.priority]}</p>
      {task.dueDate && <p><strong>Bitiş:</strong> {new Date(task.dueDate).toLocaleDateString('tr-TR')}</p>}

      {hasAnyAssignment && (
        <div style={{ marginTop: '8px', padding: '8px', backgroundColor: '#f5f5f5', borderRadius: '6px' }}>
          <strong>Ev Üyeleri:</strong>
          <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
            {task.assignments.map((a, i) => (
              <li key={i} style={{ color: a.isCompleted ? '#4caf50' : '#ff9800' }}>
                {a.userName || `Kullanıcı #${a.userId}`} — {a.isCompleted ? '✅ Tamamladı' : '⏳ Devam ediyor'}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {!isAssigned && (
          <button onClick={handleClaim} style={{ backgroundColor: '#28a745', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
            Üstüme Al
          </button>
        )}

        {isAssigned && !myAssignment.isCompleted && (
          <button onClick={handleCompleteMyPart} style={{ backgroundColor: '#007bff', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
            İşimi Bitirdim
          </button>
        )}

        {/* Birine Ata butonu */}
        {!task.isCompleted && (
          <button
            onClick={() => setShowAssignDropdown(!showAssignDropdown)}
            style={{ backgroundColor: '#9c27b0', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
          >
            {showAssignDropdown ? 'İptal' : 'Birine Ata'}
          </button>
        )}

        {task.createdByUserId === currentUserId && (
          <button onClick={() => onDelete(task.id)} style={{ backgroundColor: '#dc3545', color: '#fff', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
            Sil
          </button>
        )}
      </div>

      {/* Kullanıcı seçme dropdown'u */}
      {showAssignDropdown && (
        <div style={{
          marginTop: '10px',
          padding: '10px',
          backgroundColor: '#fff',
          border: '1px solid #ddd',
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }}>
          <p style={{ margin: '0 0 8px', fontWeight: 'bold', fontSize: '14px' }}>Kime atamak istiyorsun?</p>
          {users.length === 0 ? (
            <p style={{ color: '#888', fontSize: '13px' }}>Yükleniyor...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {users
                .filter(u => !assignedUserIds.includes(u.id))  // zaten atananları gösterme
                .map(u => (
                  <button
                    key={u.id}
                    onClick={() => handleAssignTo(u.id)}
                    style={{
                      padding: '8px 12px',
                      border: '1px solid #ddd',
                      borderRadius: '4px',
                      backgroundColor: u.id === currentUserId ? '#e3f2fd' : '#fff',
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontSize: '14px'
                    }}
                  >
                    {u.name || u.email} {u.id === currentUserId ? '(Ben)' : ''}
                  </button>
                ))}
              {users.filter(u => !assignedUserIds.includes(u.id)).length === 0 && (
                <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>Herkes zaten atanmış.</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TaskCard;