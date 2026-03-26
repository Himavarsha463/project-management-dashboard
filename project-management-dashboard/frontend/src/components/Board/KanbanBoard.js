import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { taskApi } from '../../services/api';

const COLUMNS = [
  { id: 'todo',        label: '📋 To Do',      color: '#6366f1' },
  { id: 'in_progress', label: '🔄 In Progress', color: '#f59e0b' },
  { id: 'review',      label: '👀 Review',      color: '#8b5cf6' },
  { id: 'done',        label: '✅ Done',         color: '#10b981' },
];

const PRIORITY_COLORS = {
  urgent: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#6b7280'
};

const TaskCard = ({ task, index }) => (
  <Draggable draggableId={task.id} index={index}>
    {(provided, snapshot) => (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        {...provided.dragHandleProps}
        style={{
          ...provided.draggableProps.style,
          background: snapshot.isDragging ? '#1e293b' : '#0f172a',
          border: `1px solid ${snapshot.isDragging ? '#6366f1' : '#1e293b'}`,
          borderRadius: 8, padding: 12, marginBottom: 8,
          boxShadow: snapshot.isDragging ? '0 8px 24px rgba(99,102,241,0.3)' : 'none',
          transition: 'box-shadow 0.2s'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{
            fontSize: 11, fontWeight: 600, color: PRIORITY_COLORS[task.priority] || '#6b7280',
            textTransform: 'uppercase', letterSpacing: 1
          }}>{task.priority}</span>
          {task.dueDate && (
            <span style={{ fontSize: 11, color: '#64748b' }}>
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>
        <p style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 500, margin: '0 0 8px' }}>{task.title}</p>
        {task.description && (
          <p style={{ color: '#64748b', fontSize: 12, margin: '0 0 8px' }}>
            {task.description.slice(0, 80)}{task.description.length > 80 ? '...' : ''}
          </p>
        )}
        {task.tags?.length > 0 && (
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
            {task.tags.map(tag => (
              <span key={tag} style={{
                background: '#1e293b', color: '#94a3b8',
                padding: '2px 6px', borderRadius: 4, fontSize: 11
              }}>{tag}</span>
            ))}
          </div>
        )}
        {task.assignee && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#6366f1', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: 11, color: '#fff', fontWeight: 600
            }}>
              {task.assignee.name[0].toUpperCase()}
            </div>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>{task.assignee.name}</span>
          </div>
        )}
      </div>
    )}
  </Draggable>
);

const KanbanBoard = ({ projectId }) => {
  const [tasks, setTasks] = useState({
    todo: [], in_progress: [], review: [], done: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (projectId) loadTasks();
  }, [projectId]);

  const loadTasks = async () => {
    try {
      const res = await taskApi.getAll({ projectId });
      const grouped = { todo: [], in_progress: [], review: [], done: [] };
      res.data.forEach(task => {
        if (grouped[task.status]) grouped[task.status].push(task);
      });
      setTasks(grouped);
    } catch (err) {
      console.error('Error loading tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const srcCol = [...tasks[source.droppableId]];
    const dstCol = source.droppableId === destination.droppableId ? srcCol : [...tasks[destination.droppableId]];
    const [moved] = srcCol.splice(source.index, 1);
    dstCol.splice(destination.index, 0, { ...moved, status: destination.droppableId });

    setTasks(prev => ({
      ...prev,
      [source.droppableId]: srcCol,
      [destination.droppableId]: dstCol
    }));

    try {
      await taskApi.updateStatus(draggableId, { status: destination.droppableId, position: destination.index });
    } catch (err) {
      console.error('Failed to update task:', err);
      loadTasks();
    }
  };

  if (loading) return <div style={{ color: '#64748b', padding: 24 }}>Loading board...</div>;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, padding: 16 }}>
        {COLUMNS.map(col => (
          <div key={col.id} style={{ background: '#0f172a', borderRadius: 10, padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: col.color }} />
              <span style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>{col.label}</span>
              <span style={{
                marginLeft: 'auto', background: '#1e293b', color: '#64748b',
                borderRadius: 12, padding: '2px 8px', fontSize: 12
              }}>{tasks[col.id]?.length || 0}</span>
            </div>
            <Droppable droppableId={col.id}>
              {(provided, snapshot) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{
                    minHeight: 100,
                    background: snapshot.isDraggingOver ? '#1e293b' : 'transparent',
                    borderRadius: 8, padding: 4, transition: 'background 0.2s'
                  }}
                >
                  {tasks[col.id]?.map((task, index) => (
                    <TaskCard key={task.id} task={task} index={index} />
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
