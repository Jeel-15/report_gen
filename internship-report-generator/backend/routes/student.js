const router = require('express').Router();
const User = require('../models/User');
const Degree = require('../models/Degree');
const Major = require('../models/Major');
const University = require('../models/University');
const College = require('../models/College');
const Industry = require('../models/Industry');
const Service = require('../models/Service');
const { auth } = require('../middleware/auth');

// ══════════ DEGREES & MAJORS (Read only for students) ══════════

router.get('/degrees', auth, async (req, res) => {
  const degrees = await Degree.find({ isActive: true }).sort('name');
  res.json(degrees);
});

router.get('/majors/:degreeId', auth, async (req, res) => {
  const majors = await Major.find({ degree: req.params.degreeId, isActive: true })
    .select('name reportLanguage reportContentType')
    .sort('name');
  res.json(majors);
});

router.get('/major/:id', auth, async (req, res) => {
  const m = await Major.findById(req.params.id).populate('degree', 'name');
  m ? res.json(m) : res.status(404).json({ message: 'Not found' });
});

// ══════════ UNIVERSITY — Search or Create ══════════

router.get('/universities', auth, async (req, res) => {
  const { q } = req.query;
  const filter = { isActive: true };
  if (q) filter.name = { $regex: q, $options: 'i' };
  const unis = await University.find(filter).sort('name').limit(50);
  res.json(unis);
});

router.post('/universities', auth, async (req, res) => {
  try {
    // Check for similar name (fuzzy)
    const existing = await University.findOne({
      name: { $regex: `^${req.body.name.trim()}$`, $options: 'i' },
    });
    if (existing) return res.json(existing); // Return existing instead of duplicate

    const uni = await University.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(uni);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ══════════ COLLEGE — Search or Create ══════════

router.get('/colleges', auth, async (req, res) => {
  const { q, university } = req.query;
  const filter = { isActive: true };
  if (q) filter.name = { $regex: q, $options: 'i' };
  if (university) filter.university = university;
  const colleges = await College.find(filter).populate('university', 'name').sort('name').limit(50);
  res.json(colleges);
});

router.post('/colleges', auth, async (req, res) => {
  try {
    const existing = await College.findOne({
      name: { $regex: `^${req.body.name.trim()}$`, $options: 'i' },
      university: req.body.university,
    });
    if (existing) return res.json(existing);

    const col = await College.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(col);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ══════════ INDUSTRY — Search or Create ══════════

router.get('/industries', auth, async (req, res) => {
  const { q } = req.query;
  const filter = { isActive: true };
  if (q) filter.name = { $regex: q, $options: 'i' };
  const industries = await Industry.find(filter).sort('name').limit(50);
  res.json(industries);
});

router.post('/industries', auth, async (req, res) => {
  try {
    const existing = await Industry.findOne({
      name: { $regex: `^${req.body.name.trim()}$`, $options: 'i' },
    });
    if (existing) return res.json(existing);

    const ind = await Industry.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json(ind);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ══════════ PROFILE — Update all sections ══════════

router.put('/profile/personal', auth, async (req, res) => {
  const fields = ['name', 'villageCityName', 'tehsil', 'district', 'state', 'phone', 'whatsapp'];
  const update = {};
  fields.forEach(f => { if (req.body[f] !== undefined) update[f] = req.body[f]; });
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
  res.json(user);
});

router.put('/profile/college', auth, async (req, res) => {
  const fields = ['university', 'college', 'degree', 'major', 'rollNumber', 'enrollmentNumber'];
  const update = {};
  fields.forEach(f => {
    if (req.body[f] !== undefined) {
      // Skip empty strings for ObjectId fields
      if (['university', 'college', 'degree', 'major'].includes(f) && req.body[f] === '') return;
      update[f] = req.body[f];
    }
  });
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
  res.json(user);
});

router.put('/profile/industry', auth, async (req, res) => {
  const fields = ['industry', 'supervisorName', 'supervisorContact'];
  const update = {};
  fields.forEach(f => {
    if (req.body[f] !== undefined) {
      // Skip empty strings for ObjectId field
      if (f === 'industry' && req.body[f] === '') return;
      update[f] = req.body[f];
    }
  });
  update.profileCompleted = true;
  const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select('-password');
  res.json(user);
});

// Full profile with populated refs
router.get('/profile', auth, async (req, res) => {
  const user = await User.findById(req.user._id)
    .select('-password')
    .populate('university', 'name villageCityName state')
    .populate('college', 'name villageCityName state logo website')
    .populate('industry', 'name villageCityName state logo website')
    .populate('degree', 'name')
    .populate('major', 'name reportLanguage');
  res.json(user);
});

// ══════════ SERVICES (Read only) ══════════

router.get('/services', auth, async (req, res) => {
  const services = await Service.find({ isActive: true }).populate('degreePricing.degree', 'name');
  res.json(services);
});

module.exports = router;