const router = require('express').Router();
const axios = require('axios');
const { chromium } = require('playwright');
const Report = require('../models/Report');
const Major = require('../models/Major');
const College = require('../models/College');
const Industry = require('../models/Industry');
const University = require('../models/University');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const toParagraphsHtml = (value = '') => {
  const lines = String(value || '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return '<p class="body">-</p>';
  return lines.map((line) => `<p class="body">${escapeHtml(line)}</p>`).join('');
};

const normalizeAssetUrl = (url, req) => {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:image/')) return url;
  if (/^https?:\/\//i.test(url)) return url;

  const baseBackendUrl = (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
  if (url.startsWith('/')) return `${baseBackendUrl}${url}`;
  return `${baseBackendUrl}/${url.replace(/^\/+/, '')}`;
};

const humanizeKey = (key = '') => key
  .replace(/_/g, ' ')
  .replace(/([a-z])([A-Z])/g, '$1 $2')
  .replace(/^./, (c) => c.toUpperCase());

const hasLatinText = (value = '') => /[A-Za-z]/.test(String(value));

const GUJARATI_TEXT = {
  reportTitle: 'ઇન્ટર્નશિપ અહેવાલ',
  tableOfContents: 'વિષય સૂચિ',
  noGeneratedContent: 'હાલમાં કોઈ સામગ્રી ઉપલબ્ધ નથી.',
  defaultSectionTitle: 'વિભાગ',
  tocDefaultItem: 'પરિચય',
  preparedFooter: 'ઇન્ટર્નશિપ શૈક્ષણિક સબમિશન માટે તૈયાર કરાયેલ',
  majorFallback: 'અભ્યાસક્રમ અહેવાલ',
  untitledProject: 'શીર્ષક ઉપલબ્ધ નથી',
  metaLabels: {
    studentName: 'વિદ્યાર્થીનું નામ',
    rollNumber: 'રોલ નંબર',
    enrollmentNumber: 'નોંધણી નંબર',
    degreeMajor: 'ડિગ્રી / મુખ્ય વિષય',
    college: 'કૉલેજ',
    university: 'યુનિવર્સિટી',
    industry: 'ઇન્ડસ્ટ્રી',
    internshipTitle: 'ઇન્ટર્નશિપ શીર્ષક',
    academicYear: 'શૈક્ષણિક વર્ષ',
    startDate: 'શરુઆતની તારીખ',
    endDate: 'અંતિમ તારીખ',
  },
};

const ENGLISH_TEXT = {
  reportTitle: 'INTERNSHIP REPORT',
  tableOfContents: 'Table Of Contents',
  noGeneratedContent: 'No generated content is available yet.',
  defaultSectionTitle: 'Section',
  tocDefaultItem: 'Introduction',
  preparedFooter: 'Prepared as part of internship academic submission',
  majorFallback: 'Major',
  untitledProject: 'Untitled Project',
  metaLabels: {
    studentName: 'Student Name',
    rollNumber: 'Roll Number',
    enrollmentNumber: 'Enrollment Number',
    degreeMajor: 'Degree / Major',
    college: 'College',
    university: 'University',
    industry: 'Industry',
    internshipTitle: 'Internship Title',
    academicYear: 'Academic Year',
    startDate: 'Start Date',
    endDate: 'End Date',
  },
};

const GUJARATI_SECTION_TITLE_MAP = {
  introduction: 'પરિચય',
  abstract: 'સારાંશ',
  acknowledgement: 'આભાર પ્રકરણ',
  objective: 'ઉદ્દેશ્યો',
  objectives: 'ઉદ્દેશ્યો',
  scope: 'વ્યાપ',
  methodology: 'પદ્ધતિ',
  literaturereview: 'સાહિત્ય સમીક્ષા',
  companyprofile: 'કંપની પરિચય',
  internshipdetails: 'ઇન્ટર્નશિપ વિગતો',
  workdone: 'કરેલ કાર્ય',
  tasksperformed: 'કરેલ કાર્યો',
  implementation: 'અમલીકરણ',
  testing: 'પરીક્ષણ',
  deployment: 'ડિપ્લોયમેન્ટ',
  challenges: 'આવેલ પડકારો',
  learningoutcomes: 'શીખેલ બાબતો',
  conclusion: 'નિષ્કર્ષ',
  references: 'સંદર્ભો',
};

const normalizeLookup = (value = '') => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '');

const localizeSectionTitle = ({ section, language, labels }) => {
  const baseTitle = section?.title || humanizeKey(section?.key || labels.defaultSectionTitle);
  if (language !== 'gujarati') return baseTitle;

  const byKey = normalizeLookup(section?.key || '');
  const byTitle = normalizeLookup(baseTitle);
  return GUJARATI_SECTION_TITLE_MAP[byKey]
    || GUJARATI_SECTION_TITLE_MAP[byTitle]
    || (hasLatinText(baseTitle) ? labels.defaultSectionTitle : baseTitle);
};

const isNonEmptyObject = (val) => (
  val && typeof val === 'object' && !Array.isArray(val) && Object.keys(val).length > 0
);

const getCoverSettings = (content = {}) => {
  const raw = content?.__cover;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { logoCount: 2, logos: [] };
  }

  const parsedCount = Number(raw.logoCount);
  const logoCount = Number.isFinite(parsedCount)
    ? Math.max(0, Math.min(4, parsedCount))
    : 2;

  const logos = Array.isArray(raw.logos)
    ? raw.logos.filter((v) => typeof v === 'string' && v.trim())
    : [];

  return { logoCount, logos };
};

const getLayoutSettings = (content = {}, report = {}, labels = ENGLISH_TEXT) => {
  const raw = content?.__layout;
  const base = {
    showHeader: true,
    showFooter: true,
    headerLeft: report?.user?.name || labels.reportTitle,
    headerRight: report?.projectTitle || report?.major?.name || labels.defaultSectionTitle,
    footerText: labels.preparedFooter,
    logoPosition: 'top',
  };

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  const logoPosition = ['top', 'below-title', 'bottom'].includes(raw.logoPosition)
    ? raw.logoPosition
    : base.logoPosition;

  return {
    showHeader: raw.showHeader !== false,
    showFooter: raw.showFooter !== false,
    headerLeft: String(raw.headerLeft || base.headerLeft),
    headerRight: String(raw.headerRight || base.headerRight),
    footerText: String(raw.footerText || base.footerText),
    logoPosition,
  };
};

const getSectionImagesMap = (content = {}) => {
  const raw = content?.__sectionImages;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const output = {};
  Object.entries(raw).forEach(([sectionKey, images]) => {
    if (!Array.isArray(images)) return;
    output[sectionKey] = images
      .filter((img) => img && typeof img === 'object')
      .map((img) => ({
        src: typeof img.src === 'string' ? img.src : '',
        caption: typeof img.caption === 'string' ? img.caption : '',
        placement: img.placement === 'after' ? 'after' : 'before',
      }))
      .filter((img) => img.src);
  });

  return output;
};

const buildReportHtml = ({ report, sections, content, req }) => {
  const rawLanguage = String(report?.reportLanguage || report?.major?.reportLanguage || 'English').toLowerCase();
  const language = rawLanguage.includes('gujarati') || rawLanguage.includes('ગુજરાતી') ? 'gujarati' : 'english';
  const labels = language === 'gujarati' ? GUJARATI_TEXT : ENGLISH_TEXT;
  const isRtl = rawLanguage.includes('urdu') || rawLanguage.includes('arabic');
  const textDirection = isRtl ? 'rtl' : 'ltr';

  const cover = getCoverSettings(content);
  const layout = getLayoutSettings(content, report, labels);
  const sectionImagesMap = getSectionImagesMap(content);
  const fallbackLogos = [
    normalizeAssetUrl(report?.college?.logo, req),
    normalizeAssetUrl(report?.industry?.logo, req),
  ].filter(Boolean);

  const selectedLogos = cover.logos
    .slice(0, cover.logoCount)
    .map((logo) => normalizeAssetUrl(logo, req))
    .filter(Boolean);

  const logosToRender = (selectedLogos.length ? selectedLogos : fallbackLogos).slice(0, cover.logoCount);
  const logoHtml = logosToRender.length
    ? `<div class="logo-row">${logosToRender.map((src) => `<img class="logo" src="${escapeHtml(src)}" alt="Logo" />`).join('')}</div>`
    : '';

  const headerHtml = layout.showHeader
    ? `<div class="running-header"><span>${escapeHtml(layout.headerLeft)}</span><span>${escapeHtml(layout.headerRight)}</span></div>`
    : '';

  const footerHtml = layout.showFooter
    ? `<div class="running-footer"><span>${escapeHtml(layout.footerText)}</span></div>`
    : '';

  const metaRows = [
    [labels.metaLabels.studentName, report?.user?.name || 'N/A'],
    [labels.metaLabels.rollNumber, report?.rollNumber || report?.user?.rollNumber || 'N/A'],
    [labels.metaLabels.enrollmentNumber, report?.user?.enrollmentNumber || 'N/A'],
    [labels.metaLabels.degreeMajor, `${report?.degree?.name || 'N/A'} / ${report?.major?.name || 'N/A'}`],
    [labels.metaLabels.college, report?.college?.name || 'N/A'],
    [labels.metaLabels.university, report?.university?.name || 'N/A'],
    [labels.metaLabels.industry, report?.industry?.name || 'N/A'],
    [labels.metaLabels.internshipTitle, report?.internshipTitle || 'N/A'],
    [labels.metaLabels.academicYear, report?.academicYear || 'N/A'],
    [labels.metaLabels.startDate, report?.startDate || 'N/A'],
    [labels.metaLabels.endDate, report?.endDate || 'N/A'],
  ];

  const metaHtml = metaRows
    .map(([label, value]) => `<div class="meta-item"><span class="meta-label">${escapeHtml(label)}:</span> ${escapeHtml(value || 'N/A')}</div>`)
    .join('');

  const tocItemsHtml = sections
    .map((sec, idx) => {
      const localizedTitle = localizeSectionTitle({ section: sec, language, labels });
      return `<li>${idx + 1}. ${escapeHtml(localizedTitle)}</li>`;
    })
    .join('');

  const sectionsHtml = sections
    .map((sec) => {
      const sectionTitle = localizeSectionTitle({ section: sec, language, labels });
      const sectionBody = content?.[sec.key] || '';
      const sectionImages = sectionImagesMap?.[sec.key] || [];
      const beforeImages = sectionImages.filter((img) => img.placement === 'before');
      const afterImages = sectionImages.filter((img) => img.placement === 'after');
      const imageBlock = (images) => images.map((img) => {
        const resolved = normalizeAssetUrl(img.src, req);
        if (!resolved) return '';
        return `
          <figure class="section-image-wrap">
            <img src="${escapeHtml(resolved)}" class="section-image" alt="Section visual" />
            ${img.caption ? `<figcaption class="section-image-caption">${escapeHtml(img.caption)}</figcaption>` : ''}
          </figure>
        `;
      }).join('');

      return `
        <section class="section page-break-inside-avoid">
          <h2>${escapeHtml(sectionTitle)}</h2>
          ${imageBlock(beforeImages)}
          ${toParagraphsHtml(sectionBody)}
          ${imageBlock(afterImages)}
        </section>
      `;
    })
    .join('');

  return `
  <!doctype html>
  <html lang="en" dir="${textDirection}">
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>${escapeHtml(report?.projectTitle || 'Internship Report')}</title>
      <style>
        @page {
          size: A4;
          margin: 18mm 14mm 18mm 14mm;
        }

        html, body {
          margin: 0;
          padding: 0;
          background: #fff;
          color: #111827;
          font-family: "Noto Sans Gujarati", "Noto Sans Devanagari", "Noto Sans Arabic", "Nirmala UI", "Segoe UI", Arial, sans-serif;
          font-size: 12pt;
          line-height: 1.6;
          -webkit-font-smoothing: antialiased;
          text-rendering: optimizeLegibility;
        }

        .page {
          page-break-after: always;
        }

        .page:last-child {
          page-break-after: auto;
        }

        .cover {
          text-align: center;
          min-height: 250mm;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
        }

        .cover-main {
          width: 100%;
          max-width: 760px;
          margin: 0 auto;
        }

        .cover-main.logo-top {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .cover-main.logo-below-title {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .cover-main.logo-bottom {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .logo-row {
          display: flex;
          gap: 20px;
          justify-content: center;
          align-items: center;
          flex-wrap: wrap;
          margin-bottom: 28px;
        }

        .logo {
          width: 100px;
          height: 100px;
          object-fit: contain;
        }

        .title {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 10px;
          letter-spacing: 0.2px;
        }

        .subtitle {
          font-size: 18px;
          margin-bottom: 12px;
        }

        .project {
          font-size: 20px;
          font-style: italic;
          margin-bottom: 18px;
        }

        .meta-grid {
          border: 1px solid #d1d5db;
          border-radius: 8px;
          padding: 12px;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px 12px;
          width: 100%;
          max-width: 720px;
          box-sizing: border-box;
          text-align: left;
          margin: 0 auto;
          font-size: 11pt;
        }

        .meta-item {
          overflow-wrap: anywhere;
        }

        .meta-label {
          font-weight: 600;
        }

        .toc {
          min-height: 250mm;
        }

        .page-shell {
          min-height: 250mm;
          display: flex;
          flex-direction: column;
        }

        .running-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 6px;
          margin-bottom: 10px;
          color: #6b7280;
          font-size: 10pt;
        }

        .running-footer {
          margin-top: auto;
          border-top: 1px solid #e5e7eb;
          padding-top: 6px;
          text-align: center;
          color: #6b7280;
          font-size: 10pt;
        }

        .toc h2,
        .section h2 {
          font-size: 18px;
          margin: 0 0 10px;
          padding-bottom: 6px;
          border-bottom: 1px solid #d1d5db;
        }

        .toc ul {
          margin: 12px 0 0;
          padding: 0 0 0 20px;
        }

        .toc li {
          margin: 6px 0;
        }

        .section {
          margin-bottom: 16px;
        }

        .body {
          margin: 0 0 9px;
          text-align: justify;
          white-space: pre-wrap;
          word-break: break-word;
        }

        .page-break-inside-avoid {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        .section-image-wrap {
          margin: 12px 0;
          text-align: center;
        }

        .section-image {
          max-width: 100%;
          max-height: 320px;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          object-fit: contain;
        }

        .section-image-caption {
          font-size: 10pt;
          color: #6b7280;
          margin-top: 6px;
        }
      </style>
    </head>
    <body>
      <div class="page cover">
        <div class="cover-main logo-${escapeHtml(layout.logoPosition)}">
          ${layout.logoPosition === 'top' ? logoHtml : ''}
          <div class="title">${escapeHtml(labels.reportTitle)}</div>
          <div class="subtitle">${escapeHtml((language === 'gujarati' && hasLatinText(report?.major?.name || '')) ? labels.majorFallback : (report?.major?.name || labels.majorFallback))}</div>
          <div class="project">"${escapeHtml((language === 'gujarati' && hasLatinText(report?.projectTitle || '')) ? labels.untitledProject : (report?.projectTitle || labels.untitledProject))}"</div>
          ${layout.logoPosition === 'below-title' ? logoHtml : ''}
          <div class="meta-grid">${metaHtml}</div>
          ${layout.logoPosition === 'bottom' ? logoHtml : ''}
        </div>
      </div>

      <div class="page toc">
        <div class="page-shell">
          ${headerHtml}
          <div>
            <h2>${escapeHtml(labels.tableOfContents)}</h2>
            <ul>${tocItemsHtml || `<li>1. ${escapeHtml(labels.tocDefaultItem)}</li>`}</ul>
          </div>
          ${footerHtml}
        </div>
      </div>

      <div class="page">
        <div class="page-shell">
          ${headerHtml}
          <div>
            ${sectionsHtml || `<section class="section"><h2>${escapeHtml(labels.tocDefaultItem)}</h2><p class="body">${escapeHtml(labels.noGeneratedContent)}</p></section>`}
          </div>
          ${footerHtml}
        </div>
      </div>
    </body>
  </html>
  `;
};

const getReportForUser = async (reportId, user) => {
  const report = await Report.findById(reportId)
    .populate('degree', 'name')
    .populate('major')
    .populate('college', 'name villageCityName tehsil district state logo website')
    .populate('university', 'name villageCityName state')
    .populate('industry', 'name villageCityName tehsil district state logo website')
    .populate('user', 'name email villageCityName tehsil district state phone rollNumber enrollmentNumber');

  if (!report) {
    return { errorCode: 404, errorMessage: 'Not found' };
  }

  if (report.user._id.toString() !== user._id.toString() && user.role !== 'admin') {
    return { errorCode: 403, errorMessage: 'Forbidden' };
  }

  return { report };
};

const resolveSectionsFromContent = (report, content) => {
  const majorSections = Array.isArray(report.major?.reportSections)
    ? report.major.reportSections.filter((s) => s?.key)
    : [];

  const fallbackSections = Object.keys(content || {})
    .filter((key) => !key.startsWith('__'))
    .map((key) => ({ key, title: humanizeKey(key), description: '' }));

  return majorSections.length ? majorSections : fallbackSections;
};

const renderPdfBufferFromHtml = async (html) => {
  let browser;
  try {
    try {
      browser = await chromium.launch({ headless: true, channel: 'chrome' });
    } catch (channelErr) {
      browser = await chromium.launch({ headless: true });
    }

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle' });

    return await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '14mm',
        right: '10mm',
        bottom: '16mm',
        left: '10mm',
      },
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: '<div style="width:100%;font-size:9px;color:#6b7280;text-align:center;padding:0 12px;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
    });
  } finally {
    if (browser) {
      await browser.close();
    }
  }
};

// MY REPORTS
router.get('/my', auth, async (req, res) => {
  const reports = await Report.find({ user: req.user._id })
    .populate('degree', 'name')
    .populate('major', 'name reportLanguage')
    .populate('industry', 'name')
    .sort('-createdAt');
  res.json(reports);
});

// GET ONE
router.get('/:id', auth, async (req, res) => {
  const r = await Report.findById(req.params.id)
    .populate('degree', 'name')
    .populate('major')
    .populate('college', 'name villageCityName tehsil district state logo website')
    .populate('university', 'name villageCityName state')
    .populate('industry', 'name villageCityName tehsil district state logo website')
    .populate('user', 'name email villageCityName tehsil district state phone rollNumber enrollmentNumber');
  if (!r) return res.status(404).json({ message: 'Not found' });
  if (r.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden' });
  res.json(r);
});

// DOWNLOAD PDF (server-side rendering for multilingual stability)
router.get('/:id/pdf', auth, async (req, res) => {
  try {
    const { report, errorCode, errorMessage } = await getReportForUser(req.params.id, req.user);
    if (!report) {
      return res.status(errorCode).json({ message: errorMessage });
    }

    const edited = isNonEmptyObject(report.editedContent) ? report.editedContent : null;
    const generated = isNonEmptyObject(report.generatedContent) ? report.generatedContent : null;
    const content = edited || generated || {};

    const sections = resolveSectionsFromContent(report, content);
    const html = buildReportHtml({ report, sections, content, req });
    const pdfBuffer = await renderPdfBufferFromHtml(html);

    await Report.findByIdAndUpdate(report._id, { $inc: { downloadCount: 1 } });

    const fileBase = (report.projectTitle || report.major?.name || 'Internship_Report')
      .replace(/[^a-zA-Z0-9\-_. ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const filename = `${fileBase || 'Internship_Report'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation failed:', err);
    const details = String(err?.message || '').toLowerCase().includes('executable')
      ? 'Browser runtime is missing. Run "npx playwright install chromium" in backend folder.'
      : err.message;
    res.status(500).json({ message: `PDF generation failed: ${details}` });
  }
});

// PREVIEW PDF using current unsaved content
router.post('/:id/pdf-preview', auth, async (req, res) => {
  try {
    const { report, errorCode, errorMessage } = await getReportForUser(req.params.id, req.user);
    if (!report) {
      return res.status(errorCode).json({ message: errorMessage });
    }

    const incoming = isNonEmptyObject(req.body?.editedContent) ? req.body.editedContent : null;
    const edited = isNonEmptyObject(report.editedContent) ? report.editedContent : null;
    const generated = isNonEmptyObject(report.generatedContent) ? report.generatedContent : null;
    const content = incoming || edited || generated || {};

    const sections = resolveSectionsFromContent(report, content);
    const html = buildReportHtml({ report, sections, content, req });
    const pdfBuffer = await renderPdfBufferFromHtml(html);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="preview.pdf"');
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF preview failed:', err);
    const details = String(err?.message || '').toLowerCase().includes('executable')
      ? 'Browser runtime is missing. Run "npx playwright install chromium" in backend folder.'
      : err.message;
    res.status(500).json({ message: `PDF preview failed: ${details}` });
  }
});

// CREATE + trigger n8n
router.post('/', auth, async (req, res) => {
  try {
    const majorDoc = await Major.findById(req.body.major).populate('degree', 'name');
    if (!majorDoc) return res.status(404).json({ message: 'Major not found' });

    const user = await User.findById(req.user._id).select('-password')
      .populate('college', 'name villageCityName tehsil district state logo website')
      .populate('university', 'name villageCityName state')
      .populate('industry', 'name villageCityName tehsil district state logo website');

    const report = await Report.create({
      ...req.body,
      user: req.user._id,
      degree: majorDoc.degree._id,
      college: user.college?._id,
      university: user.university?._id,
      industry: req.body.industry || user.industry?._id,
      rollNumber: req.body.rollNumber || user.rollNumber,
      studentEmail: user.email,
      reportLanguage: majorDoc.reportLanguage,
      status: 'generating',
    });

    // Fetch industry details
    let industryDoc = null;
    if (report.industry) {
      industryDoc = await Industry.findById(report.industry);
    }

    // Build employment opportunities text
    const empText = (majorDoc.employmentOpportunities || [])
      .map(e => `${e.companyType}: ${e.positions}`)
      .join('\n');

    // Build n8n payload
    const baseBackendUrl = (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');

    const payload = {
      reportId: report._id.toString(),
      callbackUrl: `${baseBackendUrl}/api/reports/${report._id}/generated`,
      student: {
        name: user.name,
        email: user.email,
        rollNumber: report.rollNumber || user.rollNumber,
        enrollmentNumber: user.enrollmentNumber,
        village: user.villageCityName,
        villageCityName: user.villageCityName,
        district: user.district,
        state: user.state,
      },
      college: {
        name: user.college?.name || '',
        village: user.college?.villageCityName || '',
        district: user.college?.district || '',
        state: user.college?.state || '',
        website: user.college?.website || '',
      },
      university: {
        name: user.university?.name || '',
        village: user.university?.villageCityName || '',
        district: user.university?.district || '',
        state: user.university?.state || '',
      },
      industry: {
        name: industryDoc?.name || req.body.industryName || '',
        village: industryDoc?.villageCityName || '',
        district: industryDoc?.district || '',
        state: industryDoc?.state || '',
        website: industryDoc?.website || '',
        supervisorName: report.supervisorName || user.supervisorName || '',
      },
      academic: {
        degree: majorDoc.degree.name,
        major: majorDoc.name,
        university: user.university?.name || '',
        college: user.college?.name || '',
        collegeCity: user.college?.villageCityName || '',
        collegeState: user.college?.state || '',
      },
      internship: {
        industryName: industryDoc?.name || req.body.industryName || '',
        industryCity: industryDoc?.villageCityName || '',
        industryState: industryDoc?.state || '',
        industryWebsite: industryDoc?.website || '',
        supervisorName: report.supervisorName || user.supervisorName,
        supervisorContact: report.supervisorContact,
        projectTitle: report.projectTitle,
        internshipTitle: report.internshipTitle,
        academicYear: report.academicYear,
        duration: report.duration,
        startDate: report.startDate,
        endDate: report.endDate,
        position: report.positionTitle,
        positionTitle: report.positionTitle,
        briefDescription: report.briefDescription,
        keySkills: report.keySkills,
      },
      reportConfig: {
        language: majorDoc.reportLanguage,
        contentType: majorDoc.reportContentType,
        aiContext: majorDoc.aiPromptContext,
        sections: majorDoc.reportSections,
        employmentData: empText,
        employmentOpportunities: empText,
      },
    };

    axios.post(process.env.N8N_WEBHOOK_URL, payload, { timeout: 300000 }).catch(async (err) => {
      console.error('n8n error:', err.message);
      await Report.findByIdAndUpdate(report._id, { status: 'error', errorMessage: 'Generation service unavailable' });
    });

    res.status(201).json({ message: 'Generating...', reportId: report._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// n8n CALLBACK
router.put('/:id/generated', async (req, res) => {
  try {
    const { generatedContent } = req.body;
    const r = await Report.findByIdAndUpdate(req.params.id, {
      generatedContent,
      editedContent: generatedContent,
      status: 'generated',
    }, { new: true });
    res.json({ message: 'Saved', report: r });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// USER edits
router.put('/:id/content', auth, async (req, res) => {
  const r = await Report.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Not found' });
  if (r.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Forbidden' });
  r.editedContent = req.body.editedContent;
  r.status = 'edited';
  await r.save();
  res.json(r);
});

// DELETE
router.delete('/:id', auth, async (req, res) => {
  const r = await Report.findById(req.params.id);
  if (!r) return res.status(404).json({ message: 'Not found' });
  if (r.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Forbidden' });
  await Report.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;