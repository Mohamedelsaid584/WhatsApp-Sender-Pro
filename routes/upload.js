const express = require('express');
const xlsx = require('xlsx');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Upload and parse Excel file
router.post('/upload', async (req, res) => {
    try {
        // Validate file existence
        if (!req.files || !req.files.file) {
            return res.status(400).json({
                success: false,
                message: '❌ لم يتم رفع أي ملف'
            });
        }

        const file = req.files.file;
        
        // Validate file extension
        const validExtensions = ['.xlsx', '.xls', '.csv'];
        const fileExtension = path.extname(file.name).toLowerCase();
        
        if (!validExtensions.includes(fileExtension)) {
            return res.status(400).json({
                success: false,
                message: '❌ الملف يجب أن يكون Excel أو CSV'
            });
        }

        // Generate unique filename
        const timestamp = Date.now();
        const uniqueFilename = `${timestamp}_${file.name}`;
        const uploadPath = path.join(__dirname, '../uploads', uniqueFilename);

        // Save file
        await file.mv(uploadPath);

        // Parse Excel file
        const workbook = xlsx.readFile(uploadPath);
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const rawData = xlsx.utils.sheet_to_json(worksheet, { defval: '' });

        // Process and validate contacts
        const contacts = [];
        const errors = [];

        rawData.forEach((row, index) => {
            // Support multiple column names (Arabic & English)
            const name = row.Name || row.name || row['الاسم'] || row['اسم'] || `عميل ${index + 1}`;
            const phone = row.Phone || row.phone || row['رقم الهاتف'] || row['الهاتف'] || row['رقم'] || '';

            // Clean and validate phone number
            const cleanPhone = phone.toString().replace(/[^0-9+]/g, '');
            
            if (cleanPhone && cleanPhone.length >= 10) {
                contacts.push({
                    id: index + 1,
                    name: name.toString().trim(),
                    phone: cleanPhone,
                    status: 'pending'
                });
            } else {
                errors.push({
                    row: index + 1,
                    name: name,
                    phone: phone,
                    reason: 'رقم غير صالح'
                });
            }
        });

        // Delete uploaded file after processing
        fs.unlinkSync(uploadPath);

        res.json({
            success: true,
            message: '✅ تم رفع الملف بنجاح',
            data: {
                contacts: contacts,
                total: contacts.length,
                errors: errors,
                errorCount: errors.length
            }
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({
            success: false,
            message: '❌ خطأ في معالجة الملف',
            error: error.message
        });
    }
});

// Export contacts to Excel
router.post('/export', (req, res) => {
    try {
        const { contacts } = req.body;

        if (!contacts || contacts.length === 0) {
            return res.status(400).json({
                success: false,
                message: '❌ لا توجد بيانات للتصدير'
            });
        }

        // Create new workbook
        const ws = xlsx.utils.json_to_sheet(contacts);
        const wb = xlsx.utils.book_new();
        xlsx.utils.book_append_sheet(wb, ws, 'النتائج');

        // Generate file
        const timestamp = Date.now();
        const filename = `contacts_${timestamp}.xlsx`;
        const filepath = path.join(__dirname, '../uploads', filename);

        xlsx.writeFile(wb, filepath);

        res.download(filepath, filename, (err) => {
            if (err) {
                console.error('Download Error:', err);
            }
            // Delete file after download
            fs.unlinkSync(filepath);
        });

    } catch (error) {
        console.error('Export Error:', error);
        res.status(500).json({
            success: false,
            message: '❌ خطأ في تصدير الملف',
            error: error.message
        });
    }
});

module.exports = router;
