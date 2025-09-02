import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentAPI, userManagementAPI } from '../services/api';
import { getUserInfo, removeToken } from '../utils/auth';

// RBAC: Admin page with full access to all features
const AdminPage = () => {
  const [contents, setContents] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('content');

  const navigate = useNavigate();
  const userInfo = getUserInfo();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contentsRes, usersRes] = await Promise.all([
        contentAPI.getAll(),
        userManagementAPI.getAll()
      ]);

      setContents(contentsRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  const handleDeleteContent = async (id) => {
    if (window.confirm('Are you sure you want to delete this content?')) {
      try {
        await contentAPI.delete(id);
        setContents(contents.filter(c => c.id !== id));
      } catch (err) {
        setError('Failed to delete content');
      }
    }
  };

  const handleDeleteUser = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userManagementAPI.delete(id);
        setUsers(users.filter(u => u.id !== id));
      } catch (err) {
        setError('Failed to delete user');
      }
    }
  };

  const handleToggleUserStatus = async (id) => {
    try {
      const response = await userManagementAPI.toggleStatus(id);
      setUsers(users.map(u =>
        u.id === id ? { ...u, isActive: response.data.isActive } : u
      ));
    } catch (err) {
      setError('Failed to toggle user status');
    }
  };

  if (loading) {
    return <div className="container text-center mt-5">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="navbar">
        <div className="d-flex justify-content-between align-items-center">
          <span className="navbar-brand">RBAC System - Admin Panel</span>
          <div className="d-flex align-items-center">
            <span className="me-3">Welcome, {userInfo?.username} (Admin)</span>
            <button onClick={handleLogout} className="btn btn-secondary">Logout</button>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-2"
            onClick={() => setError('')}
          >
            ×
          </button>
        </div>
      )}

      <div className="mt-4">
        <div className="d-flex mb-3">
          <button
            className={`btn ${activeTab === 'content' ? 'btn-primary' : 'btn-secondary'} me-2`}
            onClick={() => setActiveTab('content')}
          >
            Content Management
          </button>
          <button
            className={`btn ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('users')}
          >
            User Management
          </button>
        </div>

        {activeTab === 'content' && (
          <div className="card">
            <h3>Content Management</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Created By</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {contents.map(content => (
                  <tr key={content.id}>
                    <td>{content.title}</td>
                    <td>{content.createdBy}</td>
                    <td>{new Date(content.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteContent(content.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card">
            <h3>User Management</h3>
            <table className="table">
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.username}</td>
                    <td>{user.role}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${user.isActive ? 'bg-success' : 'bg-danger'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn btn-sm ${user.isActive ? 'btn-warning' : 'btn-success'} me-2`}
                        onClick={() => handleToggleUserStatus(user.id)}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
