import { saveData, validateContactForm } from '../lib/storage.js';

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
        const contactData = req.body;
        
        // Validate the data
        const validation = validateContactForm(contactData);
        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: validation.error
            });
        }
        
        // Save contact form
        const result = await saveData('contact-forms', contactData);
        
        // Log the request
        console.log(`New contact form from ${contactData.name} (${contactData.email}) - Subject: ${contactData.subject}`);
        
        res.status(201).json({
            success: true,
            id: result.id,
            message: 'Contact form submitted successfully'
        });
        
    } catch (error) {
        console.error('Error processing contact form:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
}