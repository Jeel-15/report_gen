const router = require('express').Router();
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { auth } = require('../middleware/auth');

// Ensure upload dirs exist
['uploads/colleges', 'uploads/industries'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  },
});

// Upload & resize logo to 300x300
router.post('/logo/:type', auth, upload.single('logo'), async (req, res) => {
  try {
    const { type } = req.params; // 'college' or 'industry'
    if (!['college', 'industry'].includes(type))
      return res.status(400).json({ message: 'Invalid type' });

    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const folder = type === 'college' ? 'colleges' : 'industries';
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.png`;
    const filepath = path.join('uploads', folder, filename);

    // Resize to 300x300
    await sharp(req.file.buffer)
      .resize(300, 300, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
      .png()
      .toFile(filepath);

    res.json({ path: `/${filepath}`, filename });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;