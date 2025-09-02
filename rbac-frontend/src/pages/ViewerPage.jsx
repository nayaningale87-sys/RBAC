import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { contentAPI } from '../services/api';
import { getUserInfo, removeToken } from '../utils/auth';

// RBAC: Viewer page with read-only access to content
const ViewerPage = () => {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedContent, setSelectedContent] = useState(null);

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

  const handleViewContent = (content) => {
    setSelectedContent(content);
  };

  const handleCloseView = () => {
    setSelectedContent(null);
  };

  if (loading) {
    return <div className="container text-center mt-5">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="navbar">
        <div className="d-flex justify-content-between align-items-center">
          <span className="navbar-brand">RBAC System - Viewer Panel</span>
          <div className="d-flex align-items-center">
            <span className="me-3">Welcome, {userInfo?.username} (Viewer)</span>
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
        <div className="alert alert-info">
          <strong>Viewer Role:</strong> You have read-only access to all content.
          You can view content details but cannot create, edit, or delete content.
        </div>

        <div className="card">
          <h3>Content Library</h3>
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
                      className="btn btn-info btn-sm"
                      onClick={() => handleViewContent(content)}
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Content Detail Modal */}
      {selectedContent && (
        <div className="modal-overlay" style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ maxWidth: '600px', maxHeight: '80vh', overflow: 'auto' }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3>{selectedContent.title}</h3>
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleCloseView}
              >
                ×
              </button>
            </div>

            <div className="mb-3">
              <strong>Created By:</strong> {selectedContent.createdBy}
            </div>

            <div className="mb-3">
              <strong>Created At:</strong> {new Date(selectedContent.createdAt).toLocaleString()}
            </div>

            {selectedContent.updatedAt && (
              <div className="mb-3">
                <strong>Last Updated:</strong> {new Date(selectedContent.updatedAt).toLocaleString()}
              </div>
            )}

            <div className="mb-3">
              <strong>Content:</strong>
              <div className="mt-2 p-3" style={{
                backgroundColor: '#f8f9fa',
                borderRadius: '5px',
                whiteSpace: 'pre-wrap'
              }}>
                {selectedContent.body}
              </div>
            </div>

            <button
              className="btn btn-primary"
              onClick={handleCloseView}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewerPage;
