import { getAllData } from '../../lib/storage.js';

export default async function handler(req, res) {
    // Basic authentication (you should implement proper auth)
    const authHeader = req.headers.authorization;
    const validAuth = 'Basic ' + Buffer.from('admin:admin123').toString('base64');
    
    if (!authHeader || authHeader !== validAuth) {
        res.setHeader('WWW-Authenticate', 'Basic realm="Admin Area"');
        return res.status(401).json({ error: 'Authentication required' });
    }
    
    if (req.method !== 'GET') {
        return res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }
    
    try {
        const requests = await getAllData('demo-requests', 100);
        
        res.json({
            success: true,
            count: requests.length,
            data: requests
        });
        
    } catch (error) {
        console.error('Error fetching demo requests:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
}