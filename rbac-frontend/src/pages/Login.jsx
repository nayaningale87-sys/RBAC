import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import { setToken } from '../utils/auth';
import { testServerConnection, testAuthEndpoint } from '../utils/serverTest';
import { debugConnection, testWithHttps } from '../utils/debugConnection';

const Login = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState('');

  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
  };

  const testServer = async () => {
    setServerStatus('Testing server connection...');

    const healthResult = await testServerConnection();
    const authResult = await testAuthEndpoint();

    let statusMessage = `
Health Check: ${healthResult.success ? '✅ Success' : '❌ Failed'} - ${healthResult.message}
Auth Endpoint: ${authResult.success ? '✅ Accessible' : '❌ Failed'} - ${authResult.message}
    `;

    setServerStatus(statusMessage);
  };

  const debugAllConnections = async () => {
    setServerStatus('Running comprehensive connection debug...');

    const debugResults = await debugConnection();
    const httpsTest = await testWithHttps();

    let statusMessage = '🔍 **CONNECTION DEBUG RESULTS:**\n\n';

    debugResults.forEach(result => {
      statusMessage += `${result.message}\n${result.url}\n\n`;
    });

    statusMessage += `\n🔒 **HTTPS TEST:**\n${httpsTest.success ? '✅' : '❌'} ${httpsTest.message}\n${httpsTest.url}`;

    if (httpsTest.success) {
      statusMessage += '\n\n💡 **SOLUTION**: Your server works on HTTPS! Update your API URL to use HTTPS.';
    }

    setServerStatus(statusMessage);
  }; const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('Attempting login with credentials:', { username: credentials.username });
      console.log('API Base URL:', process.env.REACT_APP_API_URL || 'http://localhost:5198/api');

      const response = await authAPI.login(credentials);
      console.log('Login response:', response);

      const { token, role } = response.data;
      console.log('Extracted token and role:', { token: token ? 'Present' : 'Missing', role });

      if (!token) {
        throw new Error('No token received from server');
      }

      if (!role) {
        throw new Error('No role received from server');
      }

      setToken(token);
      console.log('Token set successfully, navigating to role-based page:', role);

      if (role === 'Admin') {
        navigate('/admin');
      } else if (role === 'Editor') {
        navigate('/editor');
      } else if (role === 'Viewer') {
        navigate('/viewer');
      } else {
        console.warn('Unknown role received:', role);
        setError(`Unknown role: ${role}. Please contact administrator.`);
      }
    } catch (err) {
      console.error('Login error details:', {
        message: err.message,
        response: err.response,
        status: err.response?.status,
        data: err.response?.data,
        config: err.config
      });

      // More detailed error handling
      if (err.response) {
        // Server responded with error status
        const status = err.response.status;
        const serverMessage = err.response.data?.message;

        if (status === 401) {
          setError(serverMessage || 'Invalid username or password.');
        } else if (status === 403) {
          setError('Access denied. Your account may be disabled.');
        } else if (status === 404) {
          setError('Login service not found. Please contact administrator.');
        } else if (status >= 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(serverMessage || `Login failed with status ${status}.`);
        }
      } else if (err.request) {
        // Network error - no response received
        console.error('Network error details:', {
          request: err.request,
          code: err.code,
          message: err.message,
          config: {
            url: err.config?.url,
            baseURL: err.config?.baseURL,
            method: err.config?.method
          }
        });

        if (err.code === 'ECONNREFUSED') {
          setError('Cannot connect to server. Please make sure the backend server is running on port 5198.');
        } else if (err.code === 'NETWORK_ERROR' || err.message.includes('Network Error')) {
          setError('Network error. Check if the backend server is running and accessible.');
        } else {
          setError(`Connection failed: ${err.message}. Please check your backend server.`);
        }
      } else {
        // Other error
        setError(err.message || 'Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '400px', margin: '100px auto' }}>
        <h2 className="text-center mb-3">RBAC System Login</h2>

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {serverStatus && (
          <div className="alert alert-info">
            <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{serverStatus}</pre>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              name="username"
              className="form-control"
              value={credentials.username}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-control"
              value={credentials.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <button
            type="button"
            className="btn btn-secondary mt-2"
            style={{ width: '100%' }}
            onClick={testServer}
          >
            Test Server Connection
          </button>

          <button
            type="button"
            className="btn btn-info mt-2"
            style={{ width: '100%' }}
            onClick={debugAllConnections}
          >
            🔍 Debug All Connections
          </button>
        </form>

        <div className="mt-3 text-center">
          <small className="text-muted">
            <strong>Test Users:</strong><br />
            Admin: admin / password123<br />
            Editor: editor / password123<br />
            Viewer: viewer / password123
          </small>
        </div>
      </div>
    </div>
  );
};

export default Login;
