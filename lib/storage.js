import { kv } from '@vercel/kv';
import { v4 as uuidv4 } from 'uuid';

export async function saveData(type, data) {
    const id = uuidv4();
    const timestamp = new Date().toISOString();
    
    const record = {
        id,
        ...data,
        submittedAt: timestamp
    };
    
    try {
        // Save individual record
        await kv.set(`${type}:${id}`, JSON.stringify(record));
        
        // Add to list for easy retrieval
        await kv.lpush(`${type}:list`, id);
        
        // Keep only last 1000 entries (optional cleanup)
        await kv.ltrim(`${type}:list`, 0, 999);
        
        return { id, success: true };
    } catch (error) {
        console.error(`Error saving ${type} data:`, error);
        throw error;
    }
}

export async function getAllData(type, limit = 100) {
    try {
        // Get list of IDs
        const ids = await kv.lrange(`${type}:list`, 0, limit - 1);
        
        if (!ids || ids.length === 0) {
            return [];
        }
        
        // Get all records
        const records = await Promise.all(
            ids.map(async (id) => {
                const data = await kv.get(`${type}:${id}`);
                return data ? JSON.parse(data) : null;
            })
        );
        
        // Filter out null records and return
        return records.filter(record => record !== null);
    } catch (error) {
        console.error(`Error fetching ${type} data:`, error);
        throw error;
    }
}

export function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

export function validateDemoRequest(data) {
    const requiredFields = ['name', 'email', 'company', 'teamSize', 'interest'];
    const missingFields = requiredFields.filter(field => !data[field] || data[field].trim() === '');
    
    if (missingFields.length > 0) {
        return { valid: false, error: `Missing required fields: ${missingFields.join(', ')}` };
    }
    
    if (!validateEmail(data.email)) {
        return { valid: false, error: 'Invalid email format' };
    }
    
    return { valid: true };
}

export function validateContactForm(data) {
    const requiredFields = ['name', 'email', 'subject', 'message'];
    const missingFields = requiredFields.filter(field => !data[field] || data[field].trim() === '');
    
    if (missingFields.length > 0) {
        return { valid: false, error: `Missing required fields: ${missingFields.join(', ')}` };
    }
    
    if (!validateEmail(data.email)) {
        return { valid: false, error: 'Invalid email format' };
    }
    
    return { valid: true };
}