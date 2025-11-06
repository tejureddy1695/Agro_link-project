const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
    console.log(`Created upload directory: ${uploadDir}`);
}

// Set up storage engine
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, 'product-' + uniqueSuffix + ext);
    }
});

// Check file type
function checkFileType(file, cb) {
    const filetypes = /jpe?g|png|gif|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Error: Images only! (jpeg, jpg, png, gif, webp)'));
    }
}

// Initialize upload
const upload = multer({
    storage: storage,
    limits: { 
        fileSize: 5 * 1024 * 1024, // 5MB limit
        files: 1
    },
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
}).single('image');

// Middleware to handle file upload
const uploadProductImage = (req, res, next) => {
    console.log('File upload request received');
    
    upload(req, res, (err) => {
        if (err) {
            console.error('File upload error:', err.message);
            return res.status(400).json({
                success: false,
                message: err.message || 'Error uploading file',
                error: process.env.NODE_ENV === 'development' ? err.stack : undefined
            });
        }
        
        // Check if file was uploaded
        if (!req.file) {
            console.log('No file was uploaded');
            return res.status(400).json({
                success: false,
                message: 'No file uploaded. Please select an image to upload.'
            });
        }
        
        console.log('File uploaded successfully:', {
            originalname: req.file.originalname,
            filename: req.file.filename,
            size: req.file.size,
            path: req.file.path
        });
        
        next();
    });
};

module.exports = uploadProductImage;
