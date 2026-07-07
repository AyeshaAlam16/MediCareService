import React, { useState, useEffect } from 'react';
import { 
  getUsers, 
  createUser, 
  updateUser, 
  deleteUser 
} from '../services/api';

/**
 * Users Directory Component
 * 
 * Renders the users list and coordinates all insert, update, status-toggling,
 * and deletion operations via modals.
 */
export default function Users({ addToast, isAdminOrSuperAdmin }) {
  // CRUD Data State
  const [usersList, setUsersList] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'User',
    email: '',
    phone: '',
    isActive: true
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitLoading, setSubmitLoading] = useState(false);

  // Fetch users on component mount
  useEffect(() => {
    if (isAdminOrSuperAdmin) {
      loadUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const data = await getUsers();
      setUsersList(data);
    } catch (error) {
      addToast(error.message || 'Failed to load user accounts.', 'error');
    } finally {
      setLoadingUsers(false);
    }
  };

  const validateForm = (isEdit = false) => {
    const errors = {};
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!isEdit && !formData.password) {
      errors.password = 'Password is required';
    } else if (formData.password && formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const openAddModal = () => {
    setFormData({
      username: '',
      password: '',
      role: 'User',
      email: '',
      phone: '',
      isActive: true
    });
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(false)) return;

    setSubmitLoading(true);
    try {
      await createUser(formData);
      addToast(`User account "${formData.username}" successfully created.`, 'success');
      setIsAddModalOpen(false);
      loadUsers();
    } catch (error) {
      addToast(error.message || 'Error occurred while creating user.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      password: '', // leave empty to keep existing password
      role: user.role,
      email: user.email || '',
      phone: user.phone || '',
      isActive: user.isActive
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm(true)) return;

    setSubmitLoading(true);
    try {
      await updateUser(selectedUser.id, formData);
      addToast(`User "${formData.username}" successfully updated.`, 'success');
      setIsEditModalOpen(false);
      loadUsers();
    } catch (error) {
      addToast(error.message || 'Error occurred while updating user.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleFastToggleActive = async (user) => {
    try {
      const updatedData = {
        username: user.username,
        role: user.role,
        email: user.email || '',
        phone: user.phone || '',
        isActive: !user.isActive,
        password: '' // empty means no password change
      };
      await updateUser(user.id, updatedData);
      addToast(`User "${user.username}" status toggled to ${!user.isActive ? 'Active' : 'Inactive'}.`, 'success');
      loadUsers();
    } catch (error) {
      addToast(error.message || 'Failed to update user status.', 'error');
    }
  };

  const openDeleteConfirm = (user) => {
    setSelectedUser(user);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteSubmit = async () => {
    setSubmitLoading(true);
    try {
      await deleteUser(selectedUser.id);
      addToast(`User "${selectedUser.username}" successfully deleted.`, 'success');
      setIsDeleteConfirmOpen(false);
      loadUsers();
    } catch (error) {
      addToast(error.message || 'Failed to delete user account.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (!isAdminOrSuperAdmin) {
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-error)' }}>
        <h2>Access Denied</h2>
        <p>You do not have permission to view the user directory.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header-row">
        <div className="page-header-title">
          <h1>System User Accounts</h1>
          <p>Register new users, modify access parameters, toggle database attributes, and delete records.</p>
        </div>
        <button className="btn-primary" onClick={openAddModal}>
          <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Insert New User
        </button>
      </div>

      {loadingUsers ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '5rem 0', gap: '1rem', color: 'var(--text-muted)' }}>
          <svg className="spinner" viewBox="0 0 24 24" width="40" height="40" style={{ color: 'var(--primary-cyan)' }}>
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="30 30" />
          </svg>
          <p>Loading database records...</p>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="medicare-table">
              <thead>
                <tr>
                  <th>User Details</th>
                  <th>Role</th>
                  <th>Email Address</th>
                  <th>Phone Number</th>
                  <th>Account Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {usersList.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="table-empty-state">
                        <svg className="empty-state-icon" viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="12" y1="8" x2="12" y2="12" />
                          <line x1="12" y1="16" x2="12.01" y2="16" />
                        </svg>
                        <p>No users found in database registry.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  usersList.map((usr) => (
                    <tr key={usr.id}>
                      <td>
                        <div className="user-info-cell">
                          <div className="user-table-avatar">
                            {usr.username.substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="user-username-txt">{usr.username}</div>
                            <span className="user-id-txt">ID: {usr.id.substring(0, 8)}...</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`role-badge role-${usr.role.toLowerCase()}`}>
                          {usr.role}
                        </span>
                      </td>
                      <td>{usr.email || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not Provided</span>}</td>
                      <td>{usr.phone || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Not Provided</span>}</td>
                      <td>
                        <span className={`status-badge status-${usr.isActive ? 'active' : 'inactive'}`}>
                          {usr.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          {/* Quick Toggle Active Status */}
                          <button 
                            className="action-icon-btn btn-toggle-active"
                            onClick={() => handleFastToggleActive(usr)}
                            title={usr.isActive ? 'Deactivate User' : 'Activate User'}
                          >
                            <svg className="action-icon-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                              <line x1="9" y1="9" x2="15" y2="15" />
                              <line x1="15" y1="9" x2="9" y2="15" />
                            </svg>
                          </button>

                          {/* Edit User Details */}
                          <button 
                            className="action-icon-btn btn-edit"
                            onClick={() => openEditModal(usr)}
                            title="Edit Details"
                          >
                            <svg className="action-icon-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                            </svg>
                          </button>

                          {/* Delete User */}
                          <button 
                            className="action-icon-btn btn-delete"
                            onClick={() => openDeleteConfirm(usr)}
                            title="Delete User"
                          >
                            <svg className="action-icon-btn-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE USER MODAL */}
      {isAddModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Insert New System Account</h3>
              <button className="modal-close-btn" onClick={() => setIsAddModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleAddSubmit} className="modal-form" noValidate>
              <div className="modal-body">
                <div className="modal-form">
                  {/* Username */}
                  <div className={`input-group ${formErrors.username ? 'has-error' : ''}`}>
                    <label htmlFor="modal-username">Username</label>
                    <div className="input-wrapper">
                      <input 
                        id="modal-username"
                        type="text" 
                        placeholder="Choose unique username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        disabled={submitLoading}
                      />
                    </div>
                    {formErrors.username && <span className="error-message">{formErrors.username}</span>}
                  </div>

                  {/* Password */}
                  <div className={`input-group ${formErrors.password ? 'has-error' : ''}`}>
                    <label htmlFor="modal-password">Password</label>
                    <div className="input-wrapper">
                      <input 
                        id="modal-password"
                        type="password" 
                        placeholder="Minimum 6 characters"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        disabled={submitLoading}
                      />
                    </div>
                    {formErrors.password && <span className="error-message">{formErrors.password}</span>}
                  </div>

                  {/* Contact row: Email & Phone */}
                  <div className="form-row-two-col">
                    <div className={`input-group ${formErrors.email ? 'has-error' : ''}`}>
                      <label htmlFor="modal-email">Email Address</label>
                      <input 
                        id="modal-email"
                        type="email" 
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', color: '#fff', fontSize: '0.95rem' }}
                        disabled={submitLoading}
                      />
                      {formErrors.email && <span className="error-message">{formErrors.email}</span>}
                    </div>

                    <div className="input-group">
                      <label htmlFor="modal-phone">Phone Number</label>
                      <input 
                        id="modal-phone"
                        type="text" 
                        placeholder="+1-555-0100"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', color: '#fff', fontSize: '0.95rem' }}
                        disabled={submitLoading}
                      />
                    </div>
                  </div>

                  {/* Role Assignment */}
                  <div className="input-group">
                    <label htmlFor="modal-role">Security Role Assignment</label>
                    <select
                      id="modal-role"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      disabled={submitLoading}
                    >
                      <option value="User">Standard User</option>
                      <option value="Admin">Administrator</option>
                      <option value="SuperAdmin">Super Administrator</option>
                    </select>
                  </div>

                  {/* Account Status Active Switch */}
                  <div className="switch-group">
                    <div className="switch-label-wrapper">
                      <span className="switch-title">Account Active Status</span>
                      <span className="switch-desc">Uncheck to de-activate account instantly.</span>
                    </div>
                    <input 
                      type="checkbox"
                      className="switch-input-element"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      disabled={submitLoading}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsAddModalOpen(false)} disabled={submitLoading}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Registering...' : 'Register User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {isEditModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Edit User Account Details</h3>
              <button className="modal-close-btn" onClick={() => setIsEditModalOpen(false)}>&times;</button>
            </div>
            <form onSubmit={handleEditSubmit} className="modal-form" noValidate>
              <div className="modal-body">
                <div className="modal-form">
                  {/* Username */}
                  <div className={`input-group ${formErrors.username ? 'has-error' : ''}`}>
                    <label htmlFor="edit-username">Username</label>
                    <div className="input-wrapper">
                      <input 
                        id="edit-username"
                        type="text" 
                        placeholder="Username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        disabled={submitLoading}
                      />
                    </div>
                    {formErrors.username && <span className="error-message">{formErrors.username}</span>}
                  </div>

                  {/* Password (Optional for updates) */}
                  <div className={`input-group ${formErrors.password ? 'has-error' : ''}`}>
                    <label htmlFor="edit-password">Password (Optional)</label>
                    <div className="input-wrapper">
                      <input 
                        id="edit-password"
                        type="password" 
                        placeholder="Leave blank to keep current password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        disabled={submitLoading}
                      />
                    </div>
                    {formErrors.password && <span className="error-message">{formErrors.password}</span>}
                  </div>

                  {/* Contact row: Email & Phone */}
                  <div className="form-row-two-col">
                    <div className={`input-group ${formErrors.email ? 'has-error' : ''}`}>
                      <label htmlFor="edit-email">Email Address</label>
                      <input 
                        id="edit-email"
                        type="email" 
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', color: '#fff', fontSize: '0.95rem' }}
                        disabled={submitLoading}
                      />
                      {formErrors.email && <span className="error-message">{formErrors.email}</span>}
                    </div>

                    <div className="input-group">
                      <label htmlFor="edit-phone">Phone Number</label>
                      <input 
                        id="edit-phone"
                        type="text" 
                        placeholder="+1-555-0100"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        style={{ padding: '13px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', color: '#fff', fontSize: '0.95rem' }}
                        disabled={submitLoading}
                      />
                    </div>
                  </div>

                  {/* Role Assignment */}
                  <div className="input-group">
                    <label htmlFor="edit-role">Security Role Assignment</label>
                    <select
                      id="edit-role"
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      disabled={submitLoading}
                    >
                      <option value="User">Standard User</option>
                      <option value="Admin">Administrator</option>
                      <option value="SuperAdmin">Super Administrator</option>
                    </select>
                  </div>

                  {/* Account Status Active Switch */}
                  <div className="switch-group">
                    <div className="switch-label-wrapper">
                      <span className="switch-title">Account Active Status</span>
                      <span className="switch-desc">Toggle activation status. Inactive users cannot authenticate.</span>
                    </div>
                    <input 
                      type="checkbox"
                      className="switch-input-element"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                      disabled={submitLoading}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setIsEditModalOpen(false)} disabled={submitLoading}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={submitLoading}>
                  {submitLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {isDeleteConfirmOpen && (
        <div className="modal-backdrop">
          <div className="modal-container" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3>Delete Account Record</h3>
              <button className="modal-close-btn" onClick={() => setIsDeleteConfirmOpen(false)}>&times;</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'left' }}>
              <p style={{ margin: 0, color: 'var(--text-main)' }}>
                Are you absolutely sure you want to permanently delete the user account <strong>{selectedUser?.username}</strong>?
              </p>
              <p style={{ marginTop: '10px', marginBottom: 0, fontSize: '0.85rem', color: 'var(--color-error)' }}>
                Warning: This action is irreversible. All session mappings will be revoked.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setIsDeleteConfirmOpen(false)} disabled={submitLoading}>Cancel</button>
              <button className="btn-primary" style={{ background: 'var(--color-error)', color: '#fff', boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)' }} onClick={handleDeleteSubmit} disabled={submitLoading}>
                {submitLoading ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
