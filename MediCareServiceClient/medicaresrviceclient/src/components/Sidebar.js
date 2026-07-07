import React, { useState, useEffect } from 'react';

/**
 * Sidebar Component
 * 
 * Renders the application logo, the primary navigation menu items (Users, Sales, Expense),
 * and the collapsible submenu structure under Sales (Overview, Sales Order).
 */
export default function Sidebar({ activeTab, setActiveTab, currentUser, isAdminOrSuperAdmin }) {
  const [salesOpen, setSalesOpen] = useState(
    activeTab === 'sales' || activeTab === 'sales-order'
  );

  // Auto-expand Sales submenu if the active tab is set to a sales tab from another component
  useEffect(() => {
    if (activeTab === 'sales' || activeTab === 'sales-order') {
      setSalesOpen(true);
    }
  }, [activeTab]);

  const handleSalesToggle = () => {
    // If clicking the parent link directly, we toggle open/close state.
    // We also set the active tab to 'sales' if it isn't already inside the sales group.
    if (activeTab !== 'sales' && activeTab !== 'sales-order') {
      setActiveTab('sales');
    }
    setSalesOpen(!salesOpen);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <svg viewBox="0 0 24 24" width="28" height="28" className="medical-cross-logo animate-pulse">
            <path fill="currentColor" d="M19 10.5h-5.5V5c0-.8-.7-1.5-1.5-1.5h-2c-.8 0-1.5.7-1.5 1.5v5.5H3c-.8 0-1.5.7-1.5 1.5v2c0 .8.7 1.5 1.5 1.5h5.5V19c0 .8.7 1.5 1.5 1.5h2c.8 0 1.5-.7 1.5-1.5v-5.5H19c.8 0 1.5-.7 1.5-1.5v-2c0-.8-.7-1.5-1.5-1.5z" />
          </svg>
          <h2>MediCare</h2>
        </div>

        <ul className="sidebar-menu">
          {isAdminOrSuperAdmin && (
            <li className="sidebar-item">
              <button 
                className={`sidebar-link ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                <svg className="sidebar-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                Users
              </button>
            </li>
          )}
          
          <li className="sidebar-item">
            <button 
              className={`sidebar-link ${activeTab === 'sales' || activeTab === 'sales-order' ? 'active' : ''}`}
              onClick={handleSalesToggle}
            >
              <svg className="sidebar-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
              <span>Sales</span>
              <svg 
                className={`sidebar-chevron ${salesOpen ? 'rotated' : ''}`} 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            {salesOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button 
                    className={`sidebar-sub-link ${activeTab === 'sales' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sales')}
                  >
                    <svg className="sidebar-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                    Overview
                  </button>
                </li>
                <li>
                  <button 
                    className={`sidebar-sub-link ${activeTab === 'sales-order' ? 'active' : ''}`}
                    onClick={() => setActiveTab('sales-order')}
                  >
                    <svg className="sidebar-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="4" width="18" height="15" rx="2" ry="2" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                      <polyline points="8 14 12 14 16 14" />
                    </svg>
                    Sales Order
                  </button>
                </li>
              </ul>
            )}
          </li>

          <li className="sidebar-item">
            <button 
              className={`sidebar-link ${activeTab === 'expense' ? 'active' : ''}`}
              onClick={() => setActiveTab('expense')}
            >
              <svg className="sidebar-link-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
                <line x1="12" y1="4" x2="12" y2="20" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
              Expense
            </button>
          </li>
        </ul>
      </div>

      <div className="sidebar-footer">
        <p>Logged in as:</p>
        <span style={{ color: 'var(--primary-cyan)', fontWeight: 600 }}>{currentUser.username}</span>
      </div>
    </aside>
  );
}
