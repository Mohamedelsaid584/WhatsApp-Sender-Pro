const express = require('express');
const router = express.Router();

// Store message templates
let messageTemplates = [
    {
        id: 1,
        name: 'رسالة ترحيبية',
        content: 'مرحباً {{الاسم}}! 👋\n\nنحن سعداء بالتواصل معك.'
    },
    {
        id: 2,
        name: 'عرض خاص',
        content: 'عزيزي {{الاسم}}،\n\n🎉 لدينا عرض خاص لك!\nتخفيضات تصل إلى 50%\n\nلا تفوت الفرصة! 🔥'
    },
    {
        id: 3,
        name: 'تذكير',
        content: 'مرحباً {{الاسم}},\n\nهذا تذكير بخصوص... ⏰'
    }
];

// Get all message templates
router.get('/templates', (req, res) => {
    res.json({
        success: true,
        templates: messageTemplates
    });
});

// Add new template
router.post('/templates', (req, res) => {
    const { name, content } = req.body;

    if (!name || !content) {
        return res.status(400).json({
            success: false,
            message: '❌ الاسم والمحتوى مطلوبان'
        });
    }

    const newTemplate = {
        id: messageTemplates.length + 1,
        name,
        content
    };

    messageTemplates.push(newTemplate);

    res.json({
        success: true,
        message: '✅ تم إضافة القالب بنجاح',
        template: newTemplate
    });
});

// Delete template
router.delete('/templates/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    messageTemplates = messageTemplates.filter(t => t.id !== id);

    res.json({
        success: true,
        message: '✅ تم حذف القالب بنجاح'
    });
});

module.exports = router;
