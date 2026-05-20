# واتساب ماسنجر بروفشنال (WhatsApp Messenger Pro)

أداة تسويق احترافية عبر واتساب позволя لك بإرسال رسائل جماعية للعملاء من خلال ملفات Excel/CSV بسهولة وسرعة.

## المميزات

### 🚀 إدارة جهات الاتصال
- رفع ملفات Excel (.xlsx, .xls) و CSV
- استخراج تلقائي للأسماء وأرقام الهواتف
- دعم أسماء Columns متعددة (العربية والإنجليزية)
- التحقق من صحة أرقام الهواتف
- عرض إحصائيات مفصلة (إجمالي، أخطاء)

### 💬 قوالب الرسائل الذكية
- إنشاء وتعديل قوالب الرسائل
- دعم المتغيرات الديناميكية:
  - `{{الاسم}}` - اسم العميل
  - `{{الرقم}}` - رقم الهاتف
- إضافة إيموجي ورموز خاصة
- عداد الأحرف

### 📊 أدوات متقدمة
- تحديد نطاق إرسال (من - إلى)
- بحث وتصفية جهات الاتصال
- تحديد الكل / إلغاء التحديد
- Pagination للتعامل مع الأرقام الكبيرة
- تصدير النتائج لـ Excel

### 🎨 واجهة مستخدم
- تصميم متجاوب (Responsive)
- دعم اللغة العربية (RTL)
- ألوان وتصميم احترافي
- نظام إشعارات Toast
- Loading indicators
- خلفية متحركة

## المتطلبات

- Node.js (الإصدار 14 أو أعلى)
- npm

## التثبيت

```bash
npm install
```

## التشغيل

```bash
npm start
```

ثم افتح المتصفح على: `http://localhost:3000`

## هيكل المشروع

```
project44/
├── public/
│   ├── index.html    # الصفحة الرئيسية
│   ├── style.css     # تنسيق CSS
│   └── script.js     # كود JavaScript
├── routes/
│   ├── upload.js     # رفع ومعالجة الملفات
│   └── messages.js  # إدارة الرسائل والقوالب
├── uploads/          # مجلد الرفع المؤقت
├── server.js         # السيرفر الرئيسي
├── package.json      # التبعيات
└── README.md         # هذا الملف
```

## API Endpoints

### رفع ملف Excel
```
POST /api/upload
Content-Type: multipart/form-data
Body: file (Excel/CSV)
```

### تصدير جهات الاتصال
```
POST /api/export
Body: { contacts: [...] }
```

### جلب القوالب
```
GET /api/templates
```

### إضافة قالب
```
POST /api/templates
Body: { name: "...", content: "..." }
```

### حذف قالب
```
DELETE /api/templates/:id
```

## إعدادات البيئة

إنشاء ملف `.env`:

```env
PORT=3000
MAX_FILE_SIZE=10485760
NODE_ENV=development
```

## التقنيات المستخدمة

- **Express.js** - إطار عمل Node.js
- **xlsx** - قراءة وكتابة ملفات Excel
- **express-fileupload** - رفع الملفات
- **cors** - دعم Cross-Origin
- **dotenv** - متغيرات البيئة

## الملاحظات

- هذا التطبيق يعمل كواجهة أمامية فقط (Frontend)
- يحتاج ربط بـ WhatsApp API (مثل Twilio أو Official API) لإرسال الرسائل الفعلي
-_supported_ فقط ملفات Excel و CSV

## الترخيص

ISC