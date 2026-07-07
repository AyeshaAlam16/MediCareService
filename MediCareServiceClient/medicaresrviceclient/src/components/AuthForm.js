import React, { useState } from 'react';
import { login, register } from '../services/api';

/**
 * AuthForm Component
 * 
 * Renders an elegant login and registration tabbed form using glassmorphism.
 * Includes interactive validation, password show/hide, SVG icons, and a loading spinner.
 * 
 * @param {object} props
 * @param {function} props.onAuthSuccess - Callback when login is successful, receives session object
 * @param {function} props.addToast - Callback to display notifications
 */
export default function AuthForm({ onAuthSuccess, addToast }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Client-side validation logic
  const validateForm = () => {
    const newErrors = {};
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!isLogin && email.trim() && !/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Invalid email address format';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      if (isLogin) {
        // Perform login
        const session = await login(username.trim(), password);
        addToast(`Welcome back, ${session.user.username}!`, 'success');
        onAuthSuccess(session);
      } else {
        // Perform registration
        await register(username.trim(), password, email.trim(), phone.trim());
        addToast('Registration successful! Please log in.', 'success');
        setIsLogin(true); // Toggle to login view
        setPassword('');
        setEmail('');
        setPhone('');
        setErrors({});
      }
    } catch (error) {
      addToast(error.message || 'An error occurred during authentication', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Toggle between Login and Register tabs
  const handleTabChange = (loginState) => {
    setIsLogin(loginState);
    setUsername('');
    setPassword('');
    setEmail('');
    setPhone('');
    setShowPassword(false);
    setErrors({});
  };

  return (
    <div className="auth-card">
      <div className="auth-header">
        <div className="auth-logo">
          <svg viewBox="0 0 24 24" width="32" height="32" className="medical-cross-logo">
            <path fill="currentColor" d="M19 10.5h-5.5V5c0-.8-.7-1.5-1.5-1.5h-2c-.8 0-1.5.7-1.5 1.5v5.5H3c-.8 0-1.5.7-1.5 1.5v2c0 .8.7 1.5 1.5 1.5h5.5V19c0 .8.7 1.5 1.5 1.5h2c.8 0 1.5-.7 1.5-1.5v-5.5H19c.8 0 1.5-.7 1.5-1.5v-2c0-.8-.7-1.5-1.5-1.5z" />
          </svg>
          <h2>MediCare Service</h2>
        </div>
        <p className="auth-subtitle">Secure Authentication Portal</p>
      </div>

      {/* Slide-highlight Tab bar */}
      <div className="tab-container">
        <button 
          type="button"
          className={`tab-btn ${isLogin ? 'active' : ''}`} 
          onClick={() => handleTabChange(true)}
          disabled={loading}
        >
          Sign In
        </button>
        <button 
          type="button"
          className={`tab-btn ${!isLogin ? 'active' : ''}`} 
          onClick={() => handleTabChange(false)}
          disabled={loading}
        >
          Sign Up
        </button>
        <div className={`tab-indicator ${isLogin ? 'left' : 'right'}`}></div>
      </div>

      <form onSubmit={handleSubmit} className="auth-form" noValidate>
        {/* Username Input Field */}
        <div className={`input-group ${errors.username ? 'has-error' : ''}`}>
          <label htmlFor="username">Username</label>
          <div className="input-wrapper">
            <svg viewBox="0 0 24 24" width="18" height="18" className="input-icon">
              <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
            </svg>
            <input
              id="username"
              type="text"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoComplete="username"
            />
          </div>
          {errors.username && <span className="error-message">{errors.username}</span>}
        </div>

        {/* Password Input Field */}
        <div className={`input-group ${errors.password ? 'has-error' : ''}`}>
          <label htmlFor="password">Password</label>
          <div className="input-wrapper">
            <svg viewBox="0 0 24 24" width="18" height="18" className="input-icon">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <path fill="none" stroke="currentColor" strokeWidth="2" d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword(!showPassword)}
              disabled={loading}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                // Eye Off Icon
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22" />
                </svg>
              ) : (
                // Eye Icon
                <svg viewBox="0 0 24 24" width="18" height="18">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              )}
            </button>
          </div>
          {errors.password && <span className="error-message">{errors.password}</span>}
        </div>

        {/* Optional Email & Phone fields for Registration */}
        {!isLogin && (
          <>
            <div className={`input-group ${errors.email ? 'has-error' : ''}`}>
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <svg viewBox="0 0 24 24" width="18" height="18" className="input-icon">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" points="22,6 12,13 2,6" />
                </svg>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email (optional)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
              {errors.email && <span className="error-message">{errors.email}</span>}
            </div>

            <div className="input-group">
              <label htmlFor="phone">Phone Number</label>
              <div className="input-wrapper">
                <svg viewBox="0 0 24 24" width="18" height="18" className="input-icon">
                  <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                <input
                  id="phone"
                  type="text"
                  placeholder="Enter your phone number (optional)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={loading}
                  autoComplete="tel"
                />
              </div>
            </div>
          </>
        )}

        {/* Informative text about dynamic role assignment when creating account */}
        {!isLogin && (
          <p className="role-hint">
            💡 <strong>Testing Tip:</strong> Usernames containing <code>admin</code> (e.g. <code>bob_admin</code>) are automatically registered with the <strong>Admin</strong> role. Others are assigned the <strong>User</strong> role.
          </p>
        )}

        {/* Submit Action Button */}
        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? (
            <span className="spinner-wrapper">
              <svg className="spinner" viewBox="0 0 24 24" width="18" height="18">
                <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="30 30" />
              </svg>
              Processing...
            </span>
          ) : (
            isLogin ? 'Sign In to Account' : 'Create Account'
          )}
        </button>
      </form>
    </div>
  );
}
