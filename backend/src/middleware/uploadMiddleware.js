const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '../../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const createUploader = (folderName, allowedExts, maxBytes = 5 * 1024 * 1024) => {
  const dest = path.join(uploadsDir, folderName);
  fs.mkdirSync(dest, { recursive: true });

  const storage = multer.diskStorage({
    destination(_req, _file, cb) {
      cb(null, dest);
    },
    filename(_req, file, cb) {
      const safeExt = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, safeExt)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      cb(null, `${base}-${Date.now()}${safeExt}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExts.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed: ${allowedExts.join(', ')}`));
    }
  };

  return multer({ storage, fileFilter, limits: { fileSize: maxBytes } });
};

const uploadResume = createUploader('resumes', ['.pdf', '.doc', '.docx'], 5 * 1024 * 1024);
const uploadImage = createUploader('images', ['.jpg', '.jpeg', '.png', '.webp'], 3 * 1024 * 1024);

module.exports = { uploadResume, uploadImage };
