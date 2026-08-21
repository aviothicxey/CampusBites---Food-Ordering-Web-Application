const mongoose = require('mongoose');

async function connectDB(){
    try{
        const primaryUri = process.env.MONGOURI;
        const fallbackUri = process.env.MONGO_FALLBACK_URI || 'mongodb://127.0.0.1:27017/food-ordering';

        if (!primaryUri) {
            throw new Error('MONGOURI is not set. Add it to your .env file.');
        }

        try {
            await mongoose.connect(primaryUri);
            console.log('Connected to MongoDB');
            return;
        } catch (primaryErr) {
            const isSrvLookupFailure = primaryErr?.code === 'ENOTFOUND' || primaryErr?.message?.includes('querySrv ENOTFOUND');

            if (!isSrvLookupFailure) {
                throw primaryErr;
            }

            console.warn('Primary MongoDB URI failed DNS lookup. Trying fallback MongoDB URI:', fallbackUri);
            await mongoose.connect(fallbackUri);
            console.log('Connected to MongoDB using fallback URI');
        }
    }catch(err){
        console.error('Error connecting to MongoDB', err);
        process.exit(1);
    }
}

module.exports = connectDB;