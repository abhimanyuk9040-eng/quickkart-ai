const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadsRoot = path.resolve(__dirname, '../../uploads');
const allowedDirs = ['products', 'categories', 'avatars'];

for (const dir of allowedDirs) {
  fs.mkdirSync(path.join(uploadsRoot, dir), { recursive: true });
}

function createStorage(subfolder = 'products') {
  const safeFolder = allowedDirs.includes(subfolder) ? subfolder : 'products';
  return multer.diskStorage({
    destination: (req, file, cb) => {
      const target = path.join(uploadsRoot, safeFolder);
      fs.mkdirSync(target, { recursive: true });
      cb(null, target);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
      const base = path
        .basename(file.originalname || 'image', ext)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')
        .slice(0, 40);
      cb(null, `${base || 'img'}-${Date.now()}${ext}`);
    },
  });
}

function imageFileFilter(req, file, cb) {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only JPG, PNG, WEBP, and SVG images are allowed.'));
  }
  cb(null, true);
}

const uploadProductImage = multer({
  storage: createStorage('products'),
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadCategoryImage = multer({
  storage: createStorage('categories'),
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = { uploadProductImage, uploadCategoryImage, uploadsRoot };
