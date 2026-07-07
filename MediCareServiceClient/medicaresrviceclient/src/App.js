import React, { useState, useEffect } from 'react';
import './App.css';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import { getSession } from './services/api';

/**
 * Main Application Component
 * 
 * Manages the top-level authentication state, mounts the AuthForm or Dashboard 
 * depending on session validity, handles authentication expiration events, 
 * and controls the Toast notification alert display pipeline.
 */
function App() {
  const [session, setSession] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Check for an active session in local storage on component mount
  useEffect(() => {
    const activeSession = getSession();
    if (activeSession) {
      setSession(activeSession);
    }
  }, []);

  // Listen for global auth-expired events dispatched by api.js
  useEffect(() => {
    const handleAuthExpired = () => {
      setSession(null);
      addToast('Session expired. Please sign in again.', 'error');
    };

    window.addEventListener('auth-expired', handleAuthExpired);
    return () => {
      window.removeEventListener('auth-expired', handleAuthExpired);
    };
  }, []);

  /**
   * Appends a new alert banner to the notification system.
   * 
   * @param {string} message - Notification text
   * @param {string} type - Alert severity ('success' | 'error' | 'info')
   */
  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    setToasts((prevToasts) => [...prevToasts, { id, message, type }]);

    // Auto-remove notification after 4 seconds
    setTimeout(() => {
      setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prevToasts) => prevToasts.filter((t) => t.id !== id));
  };

  return (
    <div className="App app-background">
      {/* Toast Notification Deck */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span className="toast-message">{toast.message}</span>
            <button 
              className="toast-close-btn" 
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
            >
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* Main Layout Container */}
      <main className="main-content">
        {session ? (
          <Dashboard 
            session={session} 
            onLogout={() => setSession(null)} 
            onSessionUpdate={(updatedSession) => setSession(updatedSession)}
            addToast={addToast}
          />
        ) : (
          <AuthForm 
            onAuthSuccess={(newSession) => setSession(newSession)} 
            addToast={addToast}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; {new Date().getFullYear()} MediCare Service. Managed authentication system.</p>
      </footer>
    </div>
  );
}

export default App;
