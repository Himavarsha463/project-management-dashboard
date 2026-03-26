import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projectApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const PRIORITY_COLORS = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', priority: 'medium', color: '#6366f1' });
  const { user, logout } = useAuth();

  useEffect(() => { loadProjects(); }, []);

  const loadProjects = async () => {
    try {
      const res = await projectApi.getAll();
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (e) => {
    e.preventDefault();
    try {
      await projectApi.create(newProject);
      setShowCreate(false);
      setNewProject({ name: '', description: '', priority: 'medium', color: '#6366f1' });
      loadProjects();
    } catch (err) {
      console.error(err);
    }
  };

  const getCompletion = (project) => {
    const tasks = project.tasks || [];
    if (!tasks.length) return 0;
    return Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100);
  };

  return (
    <div style={styles.page}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>📋 ProjectFlow</div>
        <nav style={styles.nav}>
          <div style={{ ...styles.navItem, background: '#1e293b' }}>🏠 Dashboard</div>
          <div style={styles.navItem} onClick={logout}>🚪 Logout</div>
        </nav>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>{user?.name?.[0]?.toUpperCase()}</div>
          <div>
            <div style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 600 }}>{user?.name}</div>
            <div style={{ color: '#64748b', fontSize: 11 }}>{user?.email}</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={styles.main}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Projects</h1>
            <p style={styles.subtitle}>{projects.length} projects total</p>
          </div>
          <button style={styles.btn} onClick={() => setShowCreate(true)}>+ New Project</button>
        </div>

        {/* Stats */}
        <div style={styles.statsGrid}>
          {[
            { label: 'Total Projects', value: projects.length, icon: '📁' },
            { label: 'Active', value: projects.filter(p => p.status === 'active').length, icon: '🔄' },
            { label: 'Completed', value: projects.filter(p => p.status === 'completed').length, icon: '✅' },
            { label: 'Total Tasks', value: projects.reduce((sum, p) => sum + (p.tasks?.length || 0), 0), icon: '📝' },
          ].map(stat => (
            <div key={stat.label} style={styles.statCard}>
              <span style={{ fontSize: 28 }}>{stat.icon}</span>
              <div style={{ color: '#6366f1', fontSize: 28, fontWeight: 700 }}>{stat.value}</div>
              <div style={{ color: '#64748b', fontSize: 13 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div style={{ color: '#64748b', padding: 32, textAlign: 'center' }}>Loading projects...</div>
        ) : projects.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
            <div style={{ color: '#94a3b8', fontSize: 16 }}>No projects yet</div>
            <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Create your first project to get started</div>
          </div>
        ) : (
          <div style={styles.grid}>
            {projects.map(project => {
              const completion = getCompletion(project);
              return (
                <Link key={project.id} to={`/projects/${project.id}`} style={{ textDecoration: 'none' }}>
                  <div style={styles.projectCard}>
                    <div style={{ ...styles.colorBar, background: project.color || '#6366f1' }} />
                    <div style={{ padding: 16 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                        <h3 style={{ color: '#e2e8f0', fontSize: 15, fontWeight: 600, margin: 0 }}>{project.name}</h3>
                        <span style={{ fontSize: 11, fontWeight: 600, color: PRIORITY_COLORS[project.priority] }}>
                          {project.priority?.toUpperCase()}
                        </span>
                      </div>
                      {project.description && (
                        <p style={{ color: '#64748b', fontSize: 13, margin: '0 0 12px' }}>
                          {project.description.slice(0, 80)}...
                        </p>
                      )}
                      <div style={{ marginBottom: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ color: '#64748b', fontSize: 12 }}>Progress</span>
                          <span style={{ color: '#94a3b8', fontSize: 12 }}>{completion}%</span>
                        </div>
                        <div style={styles.progressTrack}>
                          <div style={{ ...styles.progressFill, width: `${completion}%`, background: project.color || '#6366f1' }} />
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: '#64748b', fontSize: 12 }}>{project.tasks?.length || 0} tasks</span>
                        <span style={{ fontSize: 11, color: project.status === 'active' ? '#10b981' : '#64748b',
                          background: project.status === 'active' ? '#022c22' : '#1e293b',
                          padding: '2px 8px', borderRadius: 12 }}>
                          {project.status}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div style={styles.overlay}>
          <div style={styles.modal}>
            <h2 style={{ color: '#e2e8f0', marginBottom: 20 }}>New Project</h2>
            <form onSubmit={createProject}>
              <label style={styles.label}>Project Name *</label>
              <input style={styles.input} value={newProject.name}
                onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="My awesome project" required />
              <label style={styles.label}>Description</label>
              <textarea style={{ ...styles.input, height: 80, resize: 'vertical' }}
                value={newProject.description}
                onChange={e => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="What is this project about?" />
              <label style={styles.label}>Priority</label>
              <select style={styles.input} value={newProject.priority}
                onChange={e => setNewProject({ ...newProject, priority: e.target.value })}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <label style={styles.label}>Color</label>
              <input type="color" style={{ ...styles.input, height: 40, padding: 4, cursor: 'pointer' }}
                value={newProject.color}
                onChange={e => setNewProject({ ...newProject, color: e.target.value })} />
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" style={styles.cancelBtn} onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" style={styles.btn}>Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { display: 'flex', minHeight: '100vh', background: '#020617', fontFamily: 'Inter, sans-serif' },
  sidebar: { width: 220, background: '#0f172a', borderRight: '1px solid #1e293b', display: 'flex', flexDirection: 'column', padding: 16, position: 'fixed', height: '100vh' },
  logo: { color: '#6366f1', fontWeight: 700, fontSize: 18, marginBottom: 24, padding: '8px 12px' },
  nav: { flex: 1 },
  navItem: { color: '#94a3b8', padding: '10px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 14, marginBottom: 4 },
  userInfo: { display: 'flex', alignItems: 'center', gap: 10, padding: '12px', borderTop: '1px solid #1e293b' },
  avatar: { width: 32, height: 32, borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 14 },
  main: { marginLeft: 220, flex: 1, padding: 32 },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  title: { color: '#e2e8f0', fontSize: 24, fontWeight: 700, margin: 0 },
  subtitle: { color: '#64748b', fontSize: 14, marginTop: 4 },
  btn: { background: '#6366f1', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  cancelBtn: { background: '#1e293b', color: '#94a3b8', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer', flex: 1 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 },
  statCard: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, padding: 20, textAlign: 'center' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 },
  projectCard: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', transition: 'border-color 0.2s' },
  colorBar: { height: 4 },
  progressTrack: { background: '#1e293b', borderRadius: 4, height: 6, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4, transition: 'width 0.3s' },
  empty: { textAlign: 'center', padding: 64 },
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 },
  modal: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, padding: 32, width: '100%', maxWidth: 480 },
  label: { display: 'block', color: '#94a3b8', fontSize: 13, marginBottom: 6, fontWeight: 500 },
  input: { width: '100%', background: '#1e293b', border: '1px solid #334155', borderRadius: 8, padding: '10px 12px', color: '#e2e8f0', fontSize: 14, marginBottom: 14, boxSizing: 'border-box', outline: 'none' },
};

export default Dashboard;
