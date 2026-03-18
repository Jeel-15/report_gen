require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Degree = require('../models/Degree');
const Major = require('../models/Major');
const Service = require('../models/Service');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');

  // ── Admin ──
  if (!(await User.findOne({ email: 'admin@admin.com' }))) {
    await User.create({ name: 'Admin', email: 'admin@admin.com', password: 'admin123', role: 'admin' });
    console.log('✅ Admin → admin@admin.com / admin123');
  }

  // ── Degrees ──
  const degreeNames = ['Arts', 'Commerce', 'Engineering', 'Science'];
  const degrees = {};
  for (const d of degreeNames) {
    let doc = await Degree.findOne({ name: d });
    if (!doc) doc = await Degree.create({ name: d });
    degrees[d] = doc._id;
    console.log(`✅ Degree: ${d}`);
  }

  // ── Default Report Sections (used for most majors) ──
  const defaultSections = [
    { key: 'acknowledgement', title: 'Acknowledgement', description: 'Thanks to mentors, college, company' },
    { key: 'abstract', title: 'Abstract', description: 'Brief 150-word summary of the entire report' },
    { key: 'introduction', title: 'Introduction', description: 'Internship objectives, scope, and overview' },
    { key: 'companyOverview', title: 'Company/Industry Overview', description: 'About the company, history, products, services' },
    { key: 'departmentStudy', title: 'Department/Division Study', description: 'Structure, functions of department worked in' },
    { key: 'workDescription', title: 'Work Description & Activities', description: 'Detailed daily/weekly work done during internship' },
    { key: 'learningOutcomes', title: 'Learning Outcomes', description: 'Skills, knowledge, competencies gained' },
    { key: 'challenges', title: 'Challenges & Solutions', description: 'Problems faced and how they were resolved' },
    { key: 'conclusion', title: 'Conclusion & Recommendations', description: 'Summary, future scope, suggestions' },
    { key: 'references', title: 'References', description: 'Books, websites, resources used' },
  ];

  // ── Majors with all PDF data ──
  const majorsData = [
    // SCIENCE
    {
      degree: degrees['Science'], name: 'BSC Chemistry',
      reportLanguage: 'English', reportContentType: 'Text, Chemical Formula, Images',
      aiPromptContext: `Chemistry internship report. Focus on: laboratory techniques, chemical analysis, quality control, formulation, instrumentation (HPLC, GC, spectroscopy), safety protocols, chemical reactions, pharmaceutical/industrial chemistry applications. Include chemical formulas and equations where relevant. Use scientific terminology.`,
      employmentOpportunities: [
        { companyType: 'Pharmaceutical Companies', positions: 'Research Scientist, Formulation Chemist, Quality Control Analyst, Regulatory Affairs Specialist' },
        { companyType: 'Chemical & Petrochemical Industries', positions: 'Process Engineer, Production Chemist, Safety Officer, Chemical Analyst' },
        { companyType: 'Biotechnology Firms', positions: 'Biochemist, Molecular Chemist, Lab Technician, R&D Associate' },
        { companyType: 'Food & Beverage Companies', positions: 'Food Chemist, Quality Assurance Officer, Flavor Chemist' },
        { companyType: 'Environmental Agencies & NGOs', positions: 'Environmental Chemist, Pollution Control Officer, Waste Management Specialist' },
        { companyType: 'Government Research Labs (CSIR, DRDO, BARC)', positions: 'Research Fellow, Scientist, Lab Officer, Technical Assistant' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Science'], name: 'BSC Physics',
      reportLanguage: 'English', reportContentType: 'Text, Chemical Formula, Images',
      aiPromptContext: `Physics internship report. Focus on: experimental physics, measurements, instrumentation, data analysis, computational methods, electronics, optics, materials science, energy systems. Include formulas and equations where relevant.`,
      employmentOpportunities: [
        { companyType: 'Research Institutes', positions: 'Research Scientist, Postdoctoral Fellow, Lab Technician, Project Associate' },
        { companyType: 'Aerospace & Defense Companies', positions: 'Aerospace Physicist, Propulsion Scientist, Defense Researcher' },
        { companyType: 'Electronics & Semiconductor Companies', positions: 'Solid-State Physicist, Semiconductor Engineer, R&D Scientist' },
        { companyType: 'Energy Sector', positions: 'Nuclear Physicist, Solar Energy Researcher, Wind Energy Analyst' },
        { companyType: 'Medical & Healthcare Technology', positions: 'Medical Physicist, Radiation Safety Officer, Imaging Specialist' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Science'], name: 'BSC Mathematics',
      reportLanguage: 'English', reportContentType: 'Text, Calculation, Formula, Images',
      aiPromptContext: `Mathematics internship report. Focus on: mathematical modeling, statistical analysis, computational methods, data science applications, algorithm development, numerical methods, optimization. Include calculations and formulas.`,
      employmentOpportunities: [
        { companyType: 'Finance & Banking Sector', positions: 'Quantitative Analyst, Risk Analyst, Actuary, Investment Analyst' },
        { companyType: 'IT & Software Companies', positions: 'Algorithm Developer, Data Scientist, Machine Learning Engineer, Cryptographer' },
        { companyType: 'Research Institutes', positions: 'Research Scientist, Statistician, Applied Mathematician' },
        { companyType: 'Insurance Companies', positions: 'Actuary, Risk Modeler, Statistical Analyst' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Science'], name: 'BSC IT',
      reportLanguage: 'English', reportContentType: 'Text',
      aiPromptContext: `IT/Software Development internship report. Focus on: software development methodologies (Agile/Scrum), programming languages, frameworks, system architecture, database design, API development, testing, version control (Git), CI/CD, deployment, DevOps.`,
      employmentOpportunities: [
        { companyType: 'IT & Software Companies', positions: 'Software Developer, Web Developer, Full Stack Developer, QA Engineer' },
        { companyType: 'Big Tech Companies', positions: 'Machine Learning Scientist, Data Engineer, Cloud Architect' },
        { companyType: 'E-commerce Companies', positions: 'Backend Developer, Frontend Developer, DevOps Engineer' },
      ],
      reportSections: defaultSections,
    },

    // ARTS
    {
      degree: degrees['Arts'], name: 'BA Hindi',
      reportLanguage: 'Hindi', reportContentType: 'Text',
      aiPromptContext: `हिंदी माध्यम में इंटर्नशिप रिपोर्ट लिखें। शैक्षणिक और पेशेवर हिंदी भाषा का प्रयोग करें। विषय से संबंधित तकनीकी शब्दावली का उपयोग करें। Write the internship report in Hindi language. Use academic and professional Hindi.`,
      employmentOpportunities: [
        { companyType: 'Universities & Colleges', positions: 'Lecturer (Hindi), Professor, Academic Researcher' },
        { companyType: 'Publishing Houses', positions: 'Editor, Proofreader, Copy Editor, Translator' },
        { companyType: 'Media & Journalism', positions: 'Journalist, News Anchor (Hindi media), Columnist, Content Writer' },
        { companyType: 'Government & Civil Services', positions: 'Public Relations Officer, Administrative Officer, Policy Analyst' },
        { companyType: 'Translation & Language Services', positions: 'Translator (Hindi-English), Interpreter, Localization Specialist' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Arts'], name: 'BA Gujarati',
      reportLanguage: 'Gujarati', reportContentType: 'Text',
      aiPromptContext: `ગુજરાતી ભાષામાં ઇન્ટર્નશિપ રિપોર્ટ લખો. શૈક્ષણિક અને વ્યાવસાયિક ગુજરાતી ભાષાનો ઉપયોગ કરો. Write the internship report in Gujarati language.`,
      employmentOpportunities: [
        { companyType: 'Universities & Colleges', positions: 'Lecturer (Gujarati), Professor, Academic Researcher' },
        { companyType: 'Media & Journalism', positions: 'Journalist, News Anchor (Gujarati media), Columnist' },
        { companyType: 'Publishing Houses', positions: 'Editor, Proofreader, Translator' },
        { companyType: 'Translation Services', positions: 'Translator (Gujarati-English), Interpreter' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Arts'], name: 'BA English',
      reportLanguage: 'English', reportContentType: 'Text',
      aiPromptContext: `English Literature/Language internship report. Focus on: language skills, communication, content creation, editorial work, creative writing, research methodology, literary analysis. Use eloquent and academic English.`,
      employmentOpportunities: [
        { companyType: 'Publishing Houses', positions: 'Editor, Proofreader, Copy Editor, Literary Agent' },
        { companyType: 'Media & Journalism', positions: 'Journalist, Content Writer, Sub-Editor, News Analyst' },
        { companyType: 'Advertising & Marketing', positions: 'Copywriter, Brand Strategist, Creative Writer' },
        { companyType: 'Corporate Sector', positions: 'Corporate Communications Officer, HR Specialist, Business Analyst' },
        { companyType: 'E-learning & EdTech', positions: 'Content Developer, Curriculum Designer, Instructional Writer' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Arts'], name: 'BA Sanskrit',
      reportLanguage: 'Hindi & Sanskrit', reportContentType: 'Text And Slok',
      aiPromptContext: `संस्कृत विषय में इंटर्नशिप रिपोर्ट। हिंदी और संस्कृत दोनों भाषाओं में लिखें। जहां उचित हो संस्कृत श्लोकों का प्रयोग करें। Write report in Hindi and Sanskrit with relevant Shlokas where appropriate.`,
      employmentOpportunities: [
        { companyType: 'Universities & Colleges', positions: 'Lecturer (Sanskrit), Professor, Academic Researcher' },
        { companyType: 'Cultural Preservation Institutes (ASI, Museums)', positions: 'Epigraphist, Manuscript Specialist, Heritage Researcher' },
        { companyType: 'Translation & Language Services', positions: 'Translator (Sanskrit-English/Hindi), Interpreter' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Arts'], name: 'BA Economics',
      reportLanguage: 'English', reportContentType: 'Text, Data Image, Data Analysis',
      aiPromptContext: `Economics internship report. Focus on: economic analysis, market research, data interpretation, financial modeling, policy analysis, statistical methods, econometrics. Include data analysis and interpretation.`,
      employmentOpportunities: [
        { companyType: 'Banks & Financial Institutions', positions: 'Investment Analyst, Credit Analyst, Risk Analyst, Loan Officer' },
        { companyType: 'Government & Civil Services', positions: 'Policy Analyst, Economic Advisor, Civil Servant' },
        { companyType: 'Research Institutes & Think Tanks', positions: 'Research Associate, Policy Analyst, Data Researcher' },
        { companyType: 'Corporate Sector', positions: 'Business Analyst, Market Research Analyst, Corporate Strategist' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Arts'], name: 'BA Political Science',
      reportLanguage: 'English', reportContentType: 'Text, Data Image, Data Analysis',
      aiPromptContext: `Political Science internship report. Focus on: political analysis, public policy, governance, research methodology, data collection and analysis, advocacy, international relations.`,
      employmentOpportunities: [
        { companyType: 'Government & Civil Services', positions: 'Administrative Officer, Policy Analyst, Public Relations Officer' },
        { companyType: 'International Organizations (UN, UNESCO)', positions: 'Program Officer, Diplomatic Staff, Policy Advisor' },
        { companyType: 'NGOs & Nonprofits', positions: 'Advocacy Officer, Program Coordinator, Human Rights Analyst' },
        { companyType: 'Media & Journalism', positions: 'Political Journalist, News Analyst, Editor, Columnist' },
      ],
      reportSections: defaultSections,
    },

    // COMMERCE
    {
      degree: degrees['Commerce'], name: 'BCOM Accounting',
      reportLanguage: 'English', reportContentType: 'Text, Image Of Data, Data Analysis And Interpretation',
      aiPromptContext: `Commerce/Accounting internship report. Focus on: accounting principles, financial statements, auditing, taxation (GST, Income Tax), Tally/SAP, cost accounting, banking operations, budgeting, financial analysis. Include data analysis and interpretation.`,
      employmentOpportunities: [
        { companyType: 'Accounting & Auditing Firms (Big 4)', positions: 'Auditor, Tax Consultant, Cost Accountant, Financial Analyst' },
        { companyType: 'Banks & Financial Institutions', positions: 'Credit Analyst, Loan Officer, Investment Banker, Risk Analyst' },
        { companyType: 'Corporate Sector', positions: 'Management Accountant, Finance Executive, Budget Analyst, Internal Auditor' },
        { companyType: 'Government & PSUs', positions: 'Accounts Officer, Finance Inspector, Tax Officer, Budget Controller' },
        { companyType: 'Taxation & Regulatory Bodies', positions: 'Tax Analyst, GST Consultant, Compliance Specialist' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Commerce'], name: 'BCOM Business Management',
      reportLanguage: 'English', reportContentType: 'Text, Image Of Data, Data Analysis And Interpretation',
      aiPromptContext: `Business Management internship report. Focus on: management principles, marketing, sales, HR management, operations, supply chain, business strategy, market research, CRM, business development.`,
      employmentOpportunities: [
        { companyType: 'Marketing & Advertising Agencies', positions: 'Marketing Executive, Brand Strategist, Market Research Analyst' },
        { companyType: 'Retail & E-commerce', positions: 'Marketing Manager, Sales Analyst, Pricing Strategist' },
        { companyType: 'Consulting Firms', positions: 'Business Consultant, Cost Analyst, Strategy Consultant' },
      ],
      reportSections: defaultSections,
    },

    // ENGINEERING
    {
      degree: degrees['Engineering'], name: 'Diploma Mechanical',
      reportLanguage: 'English', reportContentType: 'Text',
      aiPromptContext: `Mechanical Engineering internship report. Focus on: manufacturing processes, CNC machining, CAD/CAM, quality control, maintenance, workshop practices, material science, thermal engineering, hydraulics, pneumatics.`,
      employmentOpportunities: [
        { companyType: 'Manufacturing Industries', positions: 'Production Engineer, Quality Control Inspector, Maintenance Engineer' },
        { companyType: 'Automotive Companies', positions: 'Design Engineer, Testing Engineer, Assembly Line Supervisor' },
      ],
      reportSections: defaultSections,
    },
    {
      degree: degrees['Engineering'], name: 'Degree Mechanical',
      reportLanguage: 'English', reportContentType: 'Text',
      aiPromptContext: `Mechanical Engineering Degree internship report. Focus on: advanced manufacturing, robotics, automation, FEA/CFD analysis, product design, R&D, project management, lean manufacturing, Six Sigma.`,
      employmentOpportunities: [
        { companyType: 'Automotive & Manufacturing', positions: 'Design Engineer, R&D Engineer, Production Manager' },
        { companyType: 'Aerospace Companies', positions: 'Aerospace Engineer, Propulsion Specialist, Systems Engineer' },
        { companyType: 'Energy Sector', positions: 'Power Plant Engineer, Renewable Energy Specialist' },
      ],
      reportSections: defaultSections,
    },
  ];

  for (const m of majorsData) {
    if (!(await Major.findOne({ degree: m.degree, name: m.name }))) {
      await Major.create(m);
      console.log(`✅ Major: ${m.name}`);
    }
  }

  // ── Services ──
  const services = [
    { name: 'Professional Resume', type: 'resume', price: 0, freeLimit: 999, description: 'Free resume builder' },
    { name: 'Tasks', type: 'task', price: 49, freeLimit: 3, description: 'Free up to 3 tasks, then paid' },
    { name: 'Project Report', type: 'report', price: 199, freeLimit: 0, description: 'AI-generated internship report' },
  ];
  for (const s of services) {
    if (!(await Service.findOne({ name: s.name }))) {
      await Service.create(s);
      console.log(`✅ Service: ${s.name}`);
    }
  }

  console.log('\n🎉 Seeding complete!');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });