// Additional debugging utility for HTTPS and redirect issues
import axios from 'axios';

export const debugConnection = async () => {
    const results = [];

    // Test different URL variations
    const testUrls = [
        'http://localhost:5198/api/auth/health',
        'https://localhost:7194/api/auth/health', // HTTPS port from your logs
        'http://localhost:5198/api/auth/login',
        'https://localhost:7194/api/auth/login',
        'http://localhost:5198/health',
        'https://localhost:7194/health'
    ];

    for (const url of testUrls) {
        try {
            console.log(`🔍 Testing: ${url}`);

            const response = await axios.get(url, {
                timeout: 3000,
                maxRedirects: 0, // Don't follow redirects
                validateStatus: () => true // Accept any status
            });

            results.push({
                url,
                status: response.status,
                success: response.status < 400,
                message: `✅ ${response.status} - ${response.statusText || 'OK'}`
            });

        } catch (error) {
            if (error.response) {
                results.push({
                    url,
                    status: error.response.status,
                    success: false,
                    message: `⚠️ ${error.response.status} - ${error.response.statusText} (${error.code || 'HTTP_ERROR'})`
                });
            } else {
                results.push({
                    url,
                    status: null,
                    success: false,
                    message: `❌ ${error.code || error.message}`
                });
            }
        }
    }

    return results;
};

export const testWithHttps = async () => {
    try {
        // Your logs show the server is also listening on https://localhost:7194
        const httpsUrl = 'https://localhost:7194/api/auth/login';
        console.log('Testing HTTPS endpoint:', httpsUrl);

        const response = await axios.post(httpsUrl, {
            username: "test",
            password: "test"
        }, {
            timeout: 5000,
            validateStatus: () => true
        });

        return {
            success: true,
            message: `HTTPS endpoint works! Status: ${response.status}`,
            status: response.status,
            url: httpsUrl
        };

    } catch (error) {
        return {
            success: false,
            message: `HTTPS test failed: ${error.message}`,
            error: error.code,
            url: 'https://localhost:7194/api/auth/login'
        };
    }
};
