const router = require('express').Router();
const User = require('../models/User');
const Report = require('../models/Report');
const Degree = require('../models/Degree');
const Major = require('../models/Major');
const University = require('../models/University');
const College = require('../models/College');
const Industry = require('../models/Industry');
const Service = require('../models/Service');
const Payment = require('../models/Payment');
const { adminAuth } = require('../middleware/auth');

// ══════════ STATS ══════════
router.get('/stats', adminAuth, async (req, res) => {
  const [totalUsers, totalReports, totalDegrees, totalMajors, totalUniversities, totalColleges, totalIndustries, generated, pending, totalPayments] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Report.countDocuments(),
    Degree.countDocuments(),
    Major.countDocuments(),
    University.countDocuments(),
    College.countDocuments(),
    Industry.countDocuments(),
    Report.countDocuments({ status: { $in: ['generated', 'edited', 'final'] } }),
    Report.countDocuments({ status: { $in: ['pending', 'generating'] } }),
    Payment.countDocuments({ status: 'completed' }),
  ]);
  const totalRevenue = await Payment.aggregate([
    { $match: { status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$totalAmount' } } },
  ]);
  res.json({ totalUsers, totalReports, totalDegrees, totalMajors, totalUniversities, totalColleges, totalIndustries, generated, pending, totalPayments, totalRevenue: totalRevenue[0]?.total || 0 });
});

// ══════════ DEGREE CRUD ══════════
router.get('/degrees', adminAuth, async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  res.json(await Degree.find(filter).sort('name'));
});
router.post('/degrees', adminAuth, async (req, res) => {
  try {
    res.status(201).json(await Degree.create(req.body));
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.put('/degrees/:id', adminAuth, async (req, res) => {
  res.json(await Degree.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/degrees/:id', adminAuth, async (req, res) => {
  await Major.deleteMany({ degree: req.params.id });
  await Degree.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted with all majors' });
});

// ══════════ MAJOR CRUD ══════════
router.get('/majors', adminAuth, async (req, res) => {
  const { q, degree } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  if (degree) filter.degree = degree;
  res.json(await Major.find(filter).populate('degree', 'name').sort('name'));
});
router.get('/majors/:id', adminAuth, async (req, res) => {
  res.json(await Major.findById(req.params.id).populate('degree', 'name'));
});
router.post('/majors', adminAuth, async (req, res) => {
  try {
    res.status(201).json(await Major.create(req.body));
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.put('/majors/:id', adminAuth, async (req, res) => {
  res.json(await Major.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/majors/:id', adminAuth, async (req, res) => {
  await Major.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ══════════ UNIVERSITY CRUD ══════════
router.get('/universities', adminAuth, async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  res.json(await University.find(filter).populate('createdBy', 'name').sort('name'));
});
router.put('/universities/:id', adminAuth, async (req, res) => {
  res.json(await University.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/universities/:id', adminAuth, async (req, res) => {
  await University.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
// Merge duplicate universities
router.post('/universities/merge', adminAuth, async (req, res) => {
  const { sourceId, targetId } = req.body;
  await College.updateMany({ university: sourceId }, { university: targetId });
  await User.updateMany({ university: sourceId }, { university: targetId });
  await Report.updateMany({ university: sourceId }, { university: targetId });
  await University.findByIdAndDelete(sourceId);
  res.json({ message: 'Merged successfully' });
});

// ══════════ COLLEGE CRUD ══════════
router.get('/colleges', adminAuth, async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  res.json(await College.find(filter).populate('university', 'name').populate('createdBy', 'name').sort('name'));
});
router.put('/colleges/:id', adminAuth, async (req, res) => {
  res.json(await College.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/colleges/:id', adminAuth, async (req, res) => {
  await College.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
router.post('/colleges/merge', adminAuth, async (req, res) => {
  const { sourceId, targetId } = req.body;
  await User.updateMany({ college: sourceId }, { college: targetId });
  await Report.updateMany({ college: sourceId }, { college: targetId });
  await College.findByIdAndDelete(sourceId);
  res.json({ message: 'Merged successfully' });
});

// ══════════ INDUSTRY CRUD ══════════
router.get('/industries', adminAuth, async (req, res) => {
  const { q } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q, $options: 'i' };
  res.json(await Industry.find(filter).populate('createdBy', 'name').sort('name'));
});
router.put('/industries/:id', adminAuth, async (req, res) => {
  res.json(await Industry.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/industries/:id', adminAuth, async (req, res) => {
  await Industry.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});
router.post('/industries/merge', adminAuth, async (req, res) => {
  const { sourceId, targetId } = req.body;
  await User.updateMany({ industry: sourceId }, { industry: targetId });
  await Report.updateMany({ industry: sourceId }, { industry: targetId });
  await Industry.findByIdAndDelete(sourceId);
  res.json({ message: 'Merged successfully' });
});

// ══════════ USERS ══════════
router.get('/users', adminAuth, async (req, res) => {
  const { q } = req.query;
  const filter = { role: 'student' };
  if (q) filter.$or = [
    { name: { $regex: q, $options: 'i' } },
    { email: { $regex: q, $options: 'i' } },
  ];
  const users = await User.find(filter).select('-password')
    .populate('college', 'name')
    .populate('degree', 'name')
    .populate('major', 'name')
    .sort('-createdAt');
  res.json(users);
});
router.put('/users/:id/toggle', adminAuth, async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isActive = !user.isActive;
  await user.save();
  res.json(user);
});
router.delete('/users/:id', adminAuth, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  await Report.deleteMany({ user: req.params.id });
  await Payment.deleteMany({ user: req.params.id });
  res.json({ message: 'Deleted' });
});
// View student full details
router.get('/users/:id', adminAuth, async (req, res) => {
  const user = await User.findById(req.params.id).select('-password')
    .populate('university').populate('college').populate('industry')
    .populate('degree').populate('major');
  res.json(user);
});

// ══════════ SERVICES ══════════
router.get('/services', adminAuth, async (req, res) => {
  res.json(await Service.find().populate('degreePricing.degree', 'name').sort('name'));
});
router.post('/services', adminAuth, async (req, res) => {
  try {
    res.status(201).json(await Service.create(req.body));
  } catch (err) { res.status(500).json({ message: err.message }); }
});
router.put('/services/:id', adminAuth, async (req, res) => {
  res.json(await Service.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
router.delete('/services/:id', adminAuth, async (req, res) => {
  await Service.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// ══════════ PAYMENTS ══════════
router.get('/payments', adminAuth, async (req, res) => {
  const { from, to } = req.query;
  const filter = {};
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  res.json(await Payment.find(filter)
    .populate('user', 'name email villageCityName state')
    .populate('service', 'name type')
    .populate({ path: 'user', populate: { path: 'college', select: 'name' } })
    .sort('-createdAt'));
});

// ══════════ REPORTS ══════════
router.get('/reports', adminAuth, async (req, res) => {
  const reports = await Report.find()
    .populate('user', 'name email')
    .populate('degree', 'name')
    .populate('major', 'name')
    .populate('college', 'name')
    .populate('industry', 'name')
    .sort('-createdAt');
  res.json(reports);
});
router.delete('/reports/:id', adminAuth, async (req, res) => {
  await Report.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;