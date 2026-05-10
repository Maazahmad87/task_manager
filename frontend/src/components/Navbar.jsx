import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, FolderKanban, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="nav-brand">
        ProjectFlow
      </div>
      <div className="nav-links">
        <Link to="/dashboard" className="btn btn-secondary">
          <LayoutDashboard size={18} />
          Dashboard
        </Link>
        <Link to="/projects" className="btn btn-secondary">
          <FolderKanban size={18} />
          Projects
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginLeft: '1.5rem', borderLeft: '1px solid var(--border-color)', paddingLeft: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.5)', padding: '0.25rem 0.75rem 0.25rem 0.25rem', borderRadius: '2rem', border: '1px solid var(--border-color)' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.875rem' }}>
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-main)' }}>{user?.username}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user?.role}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-secondary" title="Logout">
            <LogOut size={18} />
            <span style={{ display: 'none' }}>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
