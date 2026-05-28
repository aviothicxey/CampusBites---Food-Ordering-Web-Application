require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/db/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
    await connectDB();
    app.listen(PORT, () => {
        console.log(`🍽️  CampusBites server running on port ${PORT}`);
        console.log(`📦  Environment: ${process.env.NODE_ENV || 'development'}`);
    });
}

startServer();
