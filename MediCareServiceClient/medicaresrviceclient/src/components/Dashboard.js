import React, { useState, useEffect, useRef } from 'react';
import { 
  refreshSession, 
  clearSession
} from '../services/api';
import Sidebar from './Sidebar';
import Users from './Users';
import Sales from './Sales';
import SalesOrder from './SalesOrder';
import Expense from './Expense';

/**
 * Dashboard Component
 * 
 * Houses the premium layout wrapper containing:
 * - Reusable Sidebar component (with collapsible Sales Order submenu)
 * - Topbar with token countdown alert & User Profile dropdown
 * - Viewport area dynamically rendering the active page component
 * - View Profile Details modal
 */
export default function Dashboard({ session, onLogout, onSessionUpdate, addToast }) {
  const currentUser = session.user;
  const isAdminOrSuperAdmin = 
    currentUser.role.toLowerCase() === 'admin' || 
    currentUser.role.toLowerCase() === 'superadmin';
  
  // Navigation State: 'users' | 'sales' | 'sales-order' | 'expense'
  // Default to 'users' for Admin/SuperAdmin, otherwise 'sales'
  const [activeTab, setActiveTab] = useState(isAdminOrSuperAdmin ? 'users' : 'sales');
  
  // Dropdown states
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  
  // Modal states
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  // Countdown Timer
  const [timeRemaining, setTimeRemaining] = useState(0);

  // Close profile dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Token Expiration Countdown
  useEffect(() => {
    if (!session || !session.user || !session.user.expiry) return;

    const calculateTimeRemaining = () => {
      const diff = session.user.expiry - Date.now();
      return Math.max(0, Math.floor(diff / 1000));
    };

    setTimeRemaining(calculateTimeRemaining());

    const timer = setInterval(() => {
      const remaining = calculateTimeRemaining();
      setTimeRemaining(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        addToast('Access token expired. A silent token refresh will run on your next action.', 'info');
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [session, addToast]);

  const handleLogout = () => {
    clearSession();
    addToast('Logged out successfully.', 'info');
    onLogout();
  };

  const handleForceRefresh = async () => {
    try {
      const updatedSession = await refreshSession();
      onSessionUpdate(updatedSession);
      addToast('Authentication tokens successfully renewed!', 'success');
    } catch (error) {
      addToast(error.message || 'Failed to renew session token', 'error');
      handleLogout();
    }
  };

  const formatTime = (seconds) => {
    if (seconds <= 0) return 'Expired';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="dashboard-layout">
      {/* 1. LEFT SIDEBAR */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        currentUser={currentUser} 
        isAdminOrSuperAdmin={isAdminOrSuperAdmin} 
      />

      {/* 2. MAIN CONTENT SPACE */}
      <main className="content-workspace">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-title">
            <h2>
              {activeTab === 'users' && 'Users Directory'}
              {activeTab === 'sales' && 'Sales Performance Dashboard'}
              {activeTab === 'sales-order' && 'Sales Order Management'}
              {activeTab === 'expense' && 'Company Expense Tracker'}
            </h2>
          </div>

          <div className="topbar-right">
            {/* Countdown Badge */}
            <div style={{ fontSize: '0.8rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', padding: '6px 12px', borderRadius: '20px', color: 'var(--text-muted)' }}>
              Token Expiry: <span style={{ color: timeRemaining < 60 ? 'var(--color-error)' : 'var(--primary-cyan)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{formatTime(timeRemaining)}</span>
            </div>

            {/* Profile Dropdown Container */}
            <div className="profile-menu-container" ref={dropdownRef}>
              <button 
                className="profile-trigger-btn"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                aria-label="Profile dropdown menu"
              >
                <div className="profile-avatar">
                  {currentUser.username.substring(0, 2).toUpperCase()}
                </div>
                <span className="profile-name">{currentUser.username}</span>
                <svg className="profile-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isProfileOpen && (
                <div className="profile-dropdown-menu">
                  <div className="profile-dropdown-header">
                    <div className="profile-dropdown-username">{currentUser.username}</div>
                    <div className="profile-dropdown-role">{currentUser.role}</div>
                  </div>
                  
                  <button 
                    type="button"
                    className="profile-dropdown-item"
                    onClick={() => {
                      setIsProfileOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                  >
                    <svg className="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    View Profile
                  </button>

                  <button 
                    type="button"
                    className="profile-dropdown-item profile-dropdown-item-danger"
                    onClick={handleLogout}
                  >
                    <svg className="dropdown-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* WORKSPACE VIEW CONTENT AREA */}
        <section className="panel-view-container">
          
          {/* TAB 1: USERS DIRECTORY VIEW */}
          {activeTab === 'users' && isAdminOrSuperAdmin && (
            <Users addToast={addToast} isAdminOrSuperAdmin={isAdminOrSuperAdmin} />
          )}

          {/* TAB 2: SALES MOCK VIEW */}
          {activeTab === 'sales' && (
            <Sales />
          )}

          {/* TAB 2.5: SALES ORDER VIEW */}
          {activeTab === 'sales-order' && (
            <SalesOrder addToast={addToast} />
          )}

          {/* TAB 3: EXPENSE MOCK VIEW */}
          {activeTab === 'expense' && (
            <Expense />
          )}

        </section>
      </main>

      {/* ========================== MODALS ========================== */}

      {/* PROFILE DETAIL MODAL */}
      {isProfileModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Active Session Profile</h3>
              <button className="modal-close-btn" onClick={() => setIsProfileModalOpen(false)}>&times;</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'left' }}>
              <div className="user-badge-container" style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.5rem' }}>
                <div className="profile-avatar" style={{ width: '48px', height: '48px', fontSize: '1.2rem' }}>
                  {currentUser.username.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>{currentUser.username}</div>
                  <span className={`role-badge role-${currentUser.role.toLowerCase()}`}>{currentUser.role}</span>
                </div>
              </div>

              <div className="info-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="info-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span className="info-label" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Account User ID:</span>
                  <span className="info-value code-font" style={{ fontSize: '0.85rem' }}>{currentUser.userId}</span>
                </div>

                <div className="info-item" style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                  <span className="info-label" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Access Token Remaining:</span>
                  <span className="info-value countdown-timer" style={{ fontSize: '0.85rem', color: 'var(--primary-cyan)', fontFamily: 'var(--font-mono)' }}>
                    {formatTime(timeRemaining)}
                  </span>
                </div>

                <div className="info-item" style={{ display: 'flex', flexDirection: 'column', gap: '4px', paddingBottom: '8px' }}>
                  <span className="info-label" style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Access JWT Bearer Token:</span>
                  <span className="info-value code-font truncate-text" style={{ fontSize: '0.75rem', background: 'rgba(255,255,255,0.02)', padding: '8px', borderRadius: '6px', border: '1px solid var(--border-color)', wordBreak: 'break-all', display: 'block', maxHeight: '100px', overflowY: 'auto' }}>
                    {session.accessToken}
                  </span>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setIsProfileModalOpen(false)}>Close Window</button>
              <button className="btn-primary" onClick={handleForceRefresh}>Force Token Renewal</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
