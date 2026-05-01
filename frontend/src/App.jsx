import { BrowserRouter, Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Pipeline from './pages/Pipeline';
import Visits from './pages/Visits';

function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const linkStyle = ({ isActive }) => ({
    display: 'block', padding: '10px 16px', borderRadius: 6, textDecoration: 'none',
    color: isActive ? '#fff' : '#cbd5e1',
    background: isActive ? '#3b82f6' : 'transparent', marginBottom: 4,
  });
  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif' }}>
      <aside style={{ width: 220, background: '#1e293b', padding: 16, display: 'flex', flexDirection: 'column' }}>
        <div style={{ color: '#fff', fontWeight: 700, fontSize: 18, marginBottom: 24 }}>GharPayy CRM</div>
        <nav style={{ flex: 1 }}>
          <NavLink to="/dashboard" style={linkStyle}>Dashboard</NavLink>
          <NavLink to="/leads" style={linkStyle}>Leads</NavLink>
          <NavLink to="/pipeline" style={linkStyle}>Pipeline</NavLink>
          <NavLink to="/visits" style={linkStyle}>Visits</NavLink>
        </nav>
        <div style={{ color: '#94a3b8', fontSize: 13 }}>
          <div style={{ fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: 11, marginBottom: 8 }}>{user?.role}</div>
          <button onClick={() => { logout(); navigate('/login'); }}
            style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: 4, padding: '6px 12px', cursor: 'pointer', width: '100%' }}>
            Logout
          </button>
        </div>
      </aside>
      <main style={{ flex: 1, overflow: 'auto', padding: 24, background: '#f1f5f9' }}>{children}</main>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/leads" element={<ProtectedRoute><Leads /></ProtectedRoute>} />
          <Route path="/pipeline" element={<ProtectedRoute><Pipeline /></ProtectedRoute>} />
          <Route path="/visits" element={<ProtectedRoute><Visits /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
