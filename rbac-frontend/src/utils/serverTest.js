// Utility to test backend server connection
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5198/api';

export const testServerConnection = async () => {
    // Try multiple health endpoints to find the correct one
    const healthEndpoints = [
        '/auth/health',
        '/health',
        '/api/health',
        '/status'
    ];

    for (const endpoint of healthEndpoints) {
        try {
            console.log(`Testing connection to: ${API_BASE_URL}${endpoint}`);

            const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
                timeout: 5000 // 5 second timeout
            });

            console.log(`✅ Health endpoint found: ${endpoint} - Status: ${response.status}`);
            return {
                success: true,
                message: `Server is running (${endpoint})`,
                status: response.status,
                endpoint: endpoint
            };

        } catch (error) {
            console.log(`❌ Failed ${endpoint}: ${error.response?.status || error.message}`);
            continue; // Try next endpoint
        }
    }

    // If no health endpoint works, try the login endpoint as a fallback
    try {
        console.log('Testing fallback - auth/login endpoint');
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {}, {
            timeout: 5000,
            validateStatus: () => true // Accept any status code
        });

        console.log(`✅ Auth endpoint accessible - Status: ${response.status}`);
        return {
            success: true,
            message: `Server is running (auth endpoint accessible, status: ${response.status})`,
            status: response.status,
            endpoint: '/auth/login'
        };

    } catch (error) {
        console.error('All connection tests failed:', error);

        if (error.code === 'ERR_NETWORK' && error.message === 'Network Error') {
            return {
                success: false,
                message: 'CORS Error: Backend is running but blocking requests from frontend. Configure CORS in your .NET backend.',
                error: 'CORS_ERROR'
            };
        } else if (error.code === 'ECONNREFUSED') {
            return {
                success: false,
                message: 'Server is not running or not accessible on port 5198',
                error: 'ECONNREFUSED'
            };
        } else if (error.code === 'ENOTFOUND') {
            return {
                success: false,
                message: 'Cannot resolve server address',
                error: 'ENOTFOUND'
            };
        } else if (error.code === 'ECONNABORTED') {
            return {
                success: false,
                message: 'Connection timeout - server took too long to respond',
                error: 'TIMEOUT'
            };
        } else if (error.response) {
            return {
                success: false,
                message: `Server responded with error: ${error.response.status}`,
                error: 'HTTP_ERROR',
                status: error.response.status
            };
        } else {
            return {
                success: false,
                message: `Network error: ${error.message}`,
                error: 'NETWORK_ERROR'
            };
        }
    }
};

// Test auth endpoint specifically
export const testAuthEndpoint = async () => {
    try {
        console.log('Testing auth endpoint:', `${API_BASE_URL}/auth/login`);

        // Try to make a POST request to login endpoint (should fail with 400/401 but connection should work)
        const response = await axios.post(`${API_BASE_URL}/auth/login`, {
            username: "test",
            password: "test"
        }, {
            timeout: 5000,
            validateStatus: () => true // Accept any status code
        });

        console.log('Auth endpoint accessible:', response.status);
        return {
            success: true,
            message: `Auth endpoint accessible (status: ${response.status}) - ${response.status === 401 ? 'Correctly rejecting invalid credentials' : 'Unexpected response'}`,
            status: response.status
        };

    } catch (error) {
        console.error('Auth endpoint test failed:', error);

        if (error.code === 'ERR_NETWORK') {
            return {
                success: false,
                message: 'CORS Error: Auth endpoint blocked by CORS policy',
                error: 'CORS_ERROR'
            };
        }

        return {
            success: false,
            message: `Auth endpoint error: ${error.message}`,
            error: error.code || 'AUTH_ERROR'
        };
    }
};
