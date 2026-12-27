const mongoose = require('mongoose');
const { createMongoStore } = require('../server/store');
const { createApp } = require('../server/index');

let appPromise;

function getApp() {
    if (!appPromise) {
        appPromise = (async () => {
            if (!process.env.DATABASE_URL) {
                throw new Error('DATABASE_URL must be configured for the Vercel API.');
            }
            if (!process.env.SESSION_SECRET) {
                throw new Error('SESSION_SECRET must be configured for the Vercel API.');
            }
            if (mongoose.connection.readyState === 0) {
                await mongoose.connect(process.env.DATABASE_URL, { serverSelectionTimeoutMS: 8000 });
            }
            return createApp(createMongoStore());
        })().catch((error) => {
            appPromise = null;
            throw error;
        });
    }
    return appPromise;
}

module.exports = async function handler(req, res) {
    try {
        const app = await getApp();
        if (!req.url?.startsWith('/api/')) {
            req.url = `/api${req.url?.startsWith('/') ? req.url : `/${req.url || ''}`}`;
        }
        return app(req, res);
    } catch (error) {
        console.error('Vercel API initialization failed:', error.message);
        return res.status(503).json({
            error: 'The API is not configured. Set DATABASE_URL and SESSION_SECRET in the Vercel project settings.',
        });
    }
};
