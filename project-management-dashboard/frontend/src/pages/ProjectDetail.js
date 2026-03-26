import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { projectApi, taskApi, userApi } from '../services/api';
import KanbanBoard from '../components/Board/KanbanBoard';

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', status: 'todo', assigneeId: '', tags: '', dueDate: '' });
  const [activeView, setActiveView] = useState('board');

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    try {
      const [projRes, statsRes, usersRes] = await Promise.all([
        projectApi.getOne(id),
        projectApi.getStats(id),
        userApi.getAll()
      ]);
      setProject(projRes.data);
      setStats(statsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async (e) => {
    e.preventDefault();
    try {
      await taskApi.create({
        ...newTask,
        projectId: id,
        tags: newTask.tags ? newTask.tags.split(',').map(t => t.trim()) : []
      });
      setShowCreateTask(false);
      setNewTask({ title: '', description: '', priority: 'medium', status: 'todo', assigneeId: '', tags: '', dueDate: '' });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{ color: '#64748b', padding: 32, background: '#020617', minHeight: '100vh' }}>Loading...</div>;
  if (!project) return <div style={{ color: '#ef4444', padding: 32 }}>Project not found</div>;

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link to="/dashboard" style={{ color: '#64748b', textDecoration: 'none', fontSize: 13 }}>← Dashboard</Link>
          <span style={{ color: '#334155' }}>/</span>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: project.color }} />
          <h1 style={styles.title}>{project.name}</h1>
          <span style={{ fontSize: 12, color: '#10b981', background: '#022c22', padding: '2px 10px', borderRadius: 12 }}>
            {project.status}
          </span>
        </div>
        <button style={styles.btn} onClick={() => setShowCreateTask(true)}>+ Add Task</button>
      </div>

      {/* Stats Bar */}
      {stats && (
        <div style={styles.statsBar}>
          {[
            { label: 'Total', value: stats.total, color: '#94a3b8' },
            { label: 'To Do', value: stats.todo, color: '#6366f1' },
            { label: 'In Progress', value: stats.in_progress, color: '#f59e0b' },
            { label: 'Review', value: stats.review, color: '#8b5cf6' },
            { label: 'Done', value: stats.done, color: '#10b981' },
            { label: 'Complete', value: `${stats.completion}%`, color: '#10b981' },
          ].map(s => (
            <div key={s.label} style={styles.statItem}>
              <div style={{ color: s.color, fontWeight: 700, fontSize: 20 }}>{s.value}</div>
              <div style={{ color: '#64748b', fontSize: 12 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* View Tabs */}
      <div style={styles.tabs}>
        {['board', 'list'].map(view => (
          <button key={view} style={{ ...styles.tab, ...(activeView === view ? styles.tabActive : {}) }}
            onClick={() => setActiveView(view)}>
            {view === 'board' ? '📋 Board' : '📄 List'}
          </button>
        ))}
      </div>

      {/* Board View */}
      {activeView === 'board' && <KanbanBoard projectId={id} />}

      {/* List View */}
      {activeView === 'list' && (
        <div style={{ padding: 16 }}>
          {(project.tasks || []).map(task => (
            <div key={task.id} style={styles.taskRow}>
              <span style={{ fontSize: 16 }}>{task.status === 'done' ? '✅' : task.status === 'in_progress' ? '🔄' : '📋'}</span>
              <span style={{ color: '#e2e8f0', flex: 1, fontSize: 14 }}>{task.title}</span>
              <span style={{ color: '#64748b', fontSize: 12 }}>{task.priority}</span>
              {task.assignee && (
                <div style={{ ...styles.miniAvatar }}>{task.assignee.name[0]}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateTask && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h2 style={{ color: '#e2e8f0', marginBottom: 20 }}>New Task</h2>
            <form onSubmit={createTask}>
              <label style={styles.label}>Title *</label>
              <input style={styles.input} value={newTask.title}
                onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                placeholder="Task title" required />
              <label style={styles.label}>Description</label>
              <textarea style={{ ...styles.input, height: 70, resize: 'vertical' }}
                value={newTask.description}
                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Optional description" />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={styles.label}>Priority</label>
                  <select style={styles.input} value={newTask.priority}
                    onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Status</label>
                  <select style={styles.input} value={newTask.status}
                    onChange={e => setNewTask({ ...newTask, status: e.target.value })}>
                    <option value="todo">To Do</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>
              <label style={styles.label}>Assignee</label>
              <select style={styles.input} value={newTask.assigneeId}
                onChange={e => setNewTask({ ...newTask, assigneeId: e.target.value })}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <label style={styles.label}>Due Date</label>
              <input type="date" style={styles.input} value={newTask.dueDate}
                onChange={e => setNewTask({ ...newTask, dueDate: e.target.value })} />
              <label style={styles.label}>Tags (comma separated)</label>
              <input style={styles.input} value={newTask.tags}
                onChange={e => setNewTask({ ...newTask, tags: e.target.value })}
                placeholder="frontend, bug, feature" />
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowCreateTask(false)}>Cancel</button>
                <button type="submit" style={styles.btn}>Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { minHeight: '100vh', background: '#020617', fontFamily: 'Inter, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #1e293b', background: '#0f172a' },
  title: { color: '#e2e8f0', fontSize: 20, fontWeight: 700, margin: 0 },
  btn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  cancelBtn: { background: '#1e293b', color: '#94a3b8', border: 'none', borderRadius: 8, padding: '9px 18px', fontSize: 14, cursor: 'pointer', flex: 1 },
  statsBar: { display: 'flex', gap: 24, padding: '16px 24px', background: '#0f172a', borderBottom: '1px solid #1e293b' },
  statItem: { textAlign: 'center', minWidth: 60 },
  tabs: { display: 'flex', gap: 4, padding: '12px 16px', background: '#0f172a', borderBottom: '1px solid #1e293b' },
  tab: { background: 'transparent', border: 'none', color: '#64748b', padding: '6px 14px', borderRadius: 6, cursor: 'pointer', fontSize: 14 },
  tabActive: { background: '#1e293b', color: '#e2e8f0' },
  taskRow: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, marginBottom: 8 },
  miniAvatar: { width: 24, height: 24, borderRadius: '50%', background: '#6366f1', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 32, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto' },
  label: { display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 6, fontWeight: 500 },
  input: { width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '9px 12px', color: '#e2e8f0', fontSize: 14, marginBottom: 14, boxSizing: 'border-box', outline: 'none' },
};

export default ProjectDetail;
