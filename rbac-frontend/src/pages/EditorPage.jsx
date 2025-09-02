import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentAPI } from '../services/api';
import { getUserInfo, removeToken } from '../utils/auth';

// RBAC: Editor page with content management but no user management
const EditorPage = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingContent, setEditingContent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    body: ''
  });

  const navigate = useNavigate();
  const userInfo = getUserInfo();

  useEffect(() => {
    loadContents();
  }, []);

  const loadContents = async () => {
    try {
      setLoading(true);
      const response = await contentAPI.getAll();
      setContents(response.data);
    } catch (err) {
      setError('Failed to load contents');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate('/login');
  };

  const handleCreateContent = async (e) => {
    e.preventDefault();
    try {
      const response = await contentAPI.create(formData);
      setContents([response.data, ...contents]);
      setFormData({ title: '', body: '' });
      setShowCreateForm(false);
    } catch (err) {
      setError('Failed to create content');
    }
  };

  const handleUpdateContent = async (e) => {
    e.preventDefault();
    try {
      await contentAPI.update(editingContent.id, formData);
      setContents(contents.map(c =>
        c.id === editingContent.id
          ? { ...c, title: formData.title, body: formData.body, updatedAt: new Date().toISOString() }
          : c
      ));
      setEditingContent(null);
      setFormData({ title: '', body: '' });
    } catch (err) {
      setError('Failed to update content');
    }
  };

  const handleEdit = (content) => {
    setEditingContent(content);
    setFormData({ title: content.title, body: content.body });
  };

  const handleCancelEdit = () => {
    setEditingContent(null);
    setFormData({ title: '', body: '' });
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="container text-center mt-5">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="navbar">
        <div className="d-flex justify-content-between align-items-center">
          <span className="navbar-brand">RBAC System - Editor Panel</span>
          <div className="d-flex align-items-center">
            <span className="me-3">Welcome, {userInfo?.username} (Editor)</span>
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
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3>Content Management</h3>
          <button
            className="btn btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            Create New Content
          </button>
        </div>

        {showCreateForm && (
          <div className="card mb-3">
            <h4>Create New Content</h4>
            <form onSubmit={handleCreateContent}>
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="body">Content</label>
                <textarea
                  id="body"
                  name="body"
                  className="form-control"
                  rows="4"
                  value={formData.body}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-success">Create</button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {editingContent && (
          <div className="card mb-3">
            <h4>Edit Content</h4>
            <form onSubmit={handleUpdateContent}>
              <div className="form-group">
                <label htmlFor="edit-title">Title</label>
                <input
                  type="text"
                  id="edit-title"
                  name="title"
                  className="form-control"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-body">Content</label>
                <textarea
                  id="edit-body"
                  name="body"
                  className="form-control"
                  rows="4"
                  value={formData.body}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="d-flex gap-2">
                <button type="submit" className="btn btn-success">Update</button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="card">
          <h4>All Contents</h4>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Created By</th>
                <th>Created At</th>
                <th>Updated At</th>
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
                    {content.updatedAt
                      ? new Date(content.updatedAt).toLocaleDateString()
                      : '-'
                    }
                  </td>
                  <td>
                    <button
                      className="btn btn-primary btn-sm me-2"
                      onClick={() => handleEdit(content)}
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EditorPage;
