const express = require('express');
const fileUpload = require('express-fileupload');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();

// ===================================
// Middleware
// ===================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
    limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 },
    abortOnLimit: true,
    createParentPath: true,
    useTempFiles: true,
    tempFileDir: '/tmp/'
}));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// ===================================
// Create Required Directories
// ===================================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// ===================================
// Routes
// ===================================
const uploadRoute = require('./routes/upload');
const messagesRoute = require('./routes/messages');

app.use('/api', uploadRoute);
app.use('/api', messagesRoute);

// Main route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

// ===================================
// Error Handling Middleware
// ===================================
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        success: false,
        message: 'حدث خطأ في الخادم',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'الصفحة غير موجودة'
    });
});

// ===================================
// Start Server
// ===================================
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
    console.log(`
    ╔═══════════════════════════════════════════════════╗
    ║                                                   ║
    ║   🚀 واتساب ماسنجر بروفشنال                      ║
    ║                                                   ║
    ║   🌐 Server: http://localhost:${PORT.toString().padEnd(5)}              ║
    ║   📊 Status: ✅ Running                           ║
    ║   🕐 Time: ${new Date().toLocaleString('ar-EG')}          ║
    ║   📁 Environment: ${process.env.NODE_ENV || 'development'}                  ║
    ║                                                   ║
    ╚═══════════════════════════════════════════════════╝
    
    🎉 التطبيق جاهز للاستخدام!
    افتح المتصفح واذهب إلى: http://localhost:${PORT}
    `);
});

// ===================================
// Graceful Shutdown
// ===================================
process.on('SIGTERM', () => {
    console.log('👋 إيقاف الخادم...');
    server.close(() => {
        console.log('✅ تم إيقاف الخادم بنجاح');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n👋 إيقاف الخادم...');
    server.close(() => {
        console.log('✅ تم إيقاف الخادم بنجاح');
        process.exit(0);
    });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
    process.exit(1);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err);
    process.exit(1);
});
