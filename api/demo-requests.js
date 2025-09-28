import { saveData, validateDemoRequest } from '../lib/storage.js';

export default async function handler(req, res) {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    
    if (req.method !== 'POST') {
        return res.status(405).json({
            success: false,
            error: 'Method not allowed'
        });
    }
    
    try {
        const demoData = req.body;
        
        // Validate the data
        const validation = validateDemoRequest(demoData);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: validation.error
            });
        }
        
        // Save demo request
        const result = await saveData('demo-requests', demoData);
        
        // Log the request
        console.log(`New demo request from ${demoData.name} (${demoData.email}) at ${demoData.company}`);
        
        res.status(201).json({
            success: true,
            id: result.id,
            message: 'Demo request submitted successfully'
        });
        
    } catch (error) {
        console.error('Error processing demo request:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
}