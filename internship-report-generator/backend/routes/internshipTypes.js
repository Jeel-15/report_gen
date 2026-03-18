const router = require('express').Router();
const InternshipType = require('../models/InternshipType');
const { auth, adminAuth } = require('../middleware/auth');

// GET active types (students)
router.get('/', auth, async (req, res) => {
  const types = await InternshipType.find({ isActive: true }).select('name description icon reportSections').sort('name');
  res.json(types);
});

// GET all types (admin)
router.get('/all', adminAuth, async (req, res) => {
  const types = await InternshipType.find().populate('createdBy', 'name').sort('-createdAt');
  res.json(types);
});

// GET one
router.get('/:id', auth, async (req, res) => {
  const t = await InternshipType.findById(req.params.id);
  t ? res.json(t) : res.status(404).json({ message: 'Not found' });
});

// CREATE (admin)
router.post('/', adminAuth, async (req, res) => {
  try {
    const t = await InternshipType.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(t);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// UPDATE (admin)
router.put('/:id', adminAuth, async (req, res) => {
  const t = await InternshipType.findByIdAndUpdate(req.params.id, req.body, { new: true });
  t ? res.json(t) : res.status(404).json({ message: 'Not found' });
});

// DELETE (admin)
router.delete('/:id', adminAuth, async (req, res) => {
  await InternshipType.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;