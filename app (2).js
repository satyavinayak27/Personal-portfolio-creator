
window.Folio = window.Folio || {};

/* ----------------------------------------------------------------------------
 * 1. TEMPLATE REGISTRY
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const templates = [];

  Folio.registerTemplate = function (template) {
    templates.push(template);
    templates.sort((a, b) => a.id - b.id);
  };

  Folio.getTemplates = () => templates;

  Folio.getTemplate = (id) =>
    templates.find((t) => t.id === Number(id)) || templates[0];

  Folio.renderPortfolio = (data) =>
    Folio.getTemplate(data.tpl).render(data, Folio.createHelpers(data));
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 2. SVG ILLUSTRATED AVATAR & SAMPLE PDF GENERATOR
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const PALETTES = [
    ['#6366f1', '#a855f7', '#ec4899'],
    ['#0f766e', '#14b8a6', '#f59e0b'],
    ['#1d4ed8', '#3b82f6', '#2dd4bf'],
    ['#be123c', '#fb7185', '#fde047'],
    ['#4338ca', '#818cf8', '#34d399'],
  ];

  /** Generates a crisp, deterministic or cycled SVG avatar data URL */
  Folio.generateSvgAvatar = function (name, seedIndex) {
    const clean = (name || 'Student').trim();
    const initials = (
      clean.split(/\s+/).map((w) => w[0]).slice(0, 2).join('') || 'ST'
    ).toUpperCase();
    const idx =
      typeof seedIndex === 'number'
        ? seedIndex % PALETTES.length
        : clean.length % PALETTES.length;
    const [c1, c2, c3] = PALETTES[idx];

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="60%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#g)"/>
      <circle cx="330" cy="80" r="110" fill="rgba(255,255,255,0.12)"/>
      <circle cx="70" cy="340" r="130" fill="rgba(0,0,0,0.14)"/>
      <circle cx="200" cy="155" r="64" fill="rgba(255,255,255,0.22)"/>
      <path d="M90 365 C90 275 310 275 310 365" fill="rgba(255,255,255,0.22)"/>
      <text x="200" y="218" text-anchor="middle" fill="#ffffff" font-family="Bricolage Grotesque, system-ui, sans-serif" font-weight="800" font-size="96" letter-spacing="-2">${initials}</text>
    </svg>`;

    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  };

  Folio.createSamplePdfResume = function (name) {
    const studentName = (name || 'Aaryan Giri').replace(/[()\\]/g, '').trim() || 'Aaryan Giri';
    const fileSlug = studentName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'Portfolio';

    const streamLines = [
      'BT',
      '/F1 20 Tf 54 730 Td (' + studentName + ') Tj',
      '/F2 11 Tf 0 -20 Td (Computer Science & Engineering Student | nagpur, India) Tj',
      '0 -16 Td (Email: aaryan.giri@example.com | GitHub: github.com/aaryangiri) Tj',
      '/F1 13 Tf 0 -30 Td (EDUCATION) Tj',
      '/F2 11 Tf 0 -18 Td (B.Tech Computer Science, 2nd Year - 9.1 CGPA, Dean\'s List) Tj',
      '/F1 13 Tf 0 -28 Td (TECHNICAL SKILLS) Tj',
      '/F2 11 Tf 0 -18 Td (JavaScript, TypeScript, React, Node.js, Python, SQL, Git, Figma) Tj',
      '/F1 13 Tf 0 -28 Td (KEY PROJECTS) Tj',
      '/F2 11 Tf 0 -18 Td (1. Campus Bus Tracker - Live GPS arrival telemetry web app for students.) Tj',
      '0 -16 Td (2. StudyFlow Planner - Turns exam dates into spaced-repetition daily tasks.) Tj',
      '0 -16 Td (3. DevSnippet Vault - Fast CLI and web snippet manager for developers.) Tj',
      'ET',
    ].join('\n');

    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /MediaBox [0 0 612 792] /Contents 6 0 R >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
      '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `6 0 obj\n<< /Length ${streamLines.length} >>\nstream\n${streamLines}\nendstream\nendobj\n`,
    ];

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
      offsets.push(pdf.length);
      pdf += objects[i];
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i < offsets.length; i++) {
      pdf += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return {
      name: `${fileSlug}_Resume.pdf`,
      data: 'data:application/pdf;base64,' + btoa(pdf),
    };
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 3. PORTFOLIO DATA MODEL & 3 STUDENT PERSONAS
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  Folio.emptyProject = () => ({ t: '', tag: '', d: '', l: '', gh: '' });
  Folio.emptyExperience = () => ({ role: '', org: '', period: '', desc: '' });

  /** A blank portfolio for a brand-new student */
  Folio.createBlankPortfolio = () => ({
    tpl: 1,
    name: '',
    role: '',
    status: '',
    location: '',
    bio: '',
    school: '',
    gpa: '',
    email: '',
    link: '',
    skills: '',
    coursework: '',
    insta: '',
    github: '',
    linkedin: '',
    photo: '',
    resume: null,
    projects: [Folio.emptyProject(), Folio.emptyProject()],
    experience: [Folio.emptyExperience()],
  });

  /** 3 student personas with Aaryan Giri as the default CS persona */
  const PERSONAS = {
    cs: () => ({
      tpl: 17,
      name: 'Aaryan Giri',
      role: 'Computer Science & Engineering Student',
      status: 'Open to Internships',
      location: 'nagpur, India',
      bio: 'I build full-stack web applications and scalable backend systems with a focus on clean architecture and developer experience. Actively seeking Summer 2026 Software Engineering Internships.',
      school: 'State Institute of Technology · B.Tech CS (2rd Year)',
      gpa: "9.1 CGPA · Dean's List (2025–26)",
      email: 'aaryan.giri@example.com',
      link: 'github.com/aaryangiri',
      skills: 'JavaScript, TypeScript, React, Node.js, Python, SQL, Docker, Git, Figma',
      coursework: 'Data Structures & Algorithms, Operating Systems, DBMS, Computer Networks, Machine Learning',
      insta: '@aaryanxpansion_',
      github: 'aaryangiri',
      linkedin: 'aaryan-giri',
      photo: Folio.generateSvgAvatar('Aaryan Giri', 0),
      resume: Folio.createSamplePdfResume('Aaryan Giri'),
      projects: [
        {
          t: 'Campus Bus Tracker',
          tag: 'React, Node.js, WebSockets, Leaflet',
          d: 'Real-time GPS transit tracker serving 1,200+ students daily with live ETA predictions and route alerts.',
          l: 'https://bus-tracker-demo.example.com',
          gh: 'https://github.com/aaryangiri/campus-bus-tracker',
        },
        {
          t: 'StudyFlow AI Planner',
          tag: 'TypeScript, Next.js, Python, PostgreSQL',
          d: 'Smart academic scheduler that converts syllabus PDFs and exam dates into adaptive daily study sprints.',
          l: 'https://studyflow-demo.example.com',
          gh: 'https://github.com/aaryangiri/studyflow',
        },
        {
          t: 'PantryChef Recipe Engine',
          tag: 'Python, FastAPI, React, Tailwind',
          d: 'Zero-waste recipe discovery engine matching household ingredients with nutritional macros and cost estimates.',
          l: 'https://pantrychef.example.com',
          gh: 'https://github.com/aaryangiri/pantrychef',
        },
      ],
      experience: [
        {
          role: 'Software Engineering Intern',
          org: 'TechNova Labs',
          period: 'May 2025 – Aug 2025',
          desc: 'Built REST APIs and automated reporting pipelines, reducing dashboard query latency by 38%.',
        },
        {
          role: 'Technical Lead',
          org: 'Google Developer Student Club (GDSC)',
          period: 'Aug 2024 – Present',
          desc: 'Mentored 150+ students in web development bootcamps and organized the annual 36-hour campus hackathon.',
        },
      ],
    }),

    ux: () => ({
      tpl: 23,
      name: 'snehal puri',
      role: 'Product Design & HCI Undergraduate',
      status: 'Seeking Product Design Internships',
      location: 'nagpur, India',
      bio: 'I bridge user research, interactive prototyping, and front-end code to craft intuitive digital products. Obsessed with design systems, micro-interactions, and WCAG accessibility.',
      school: 'shree sant gajanan maharaj college of engineering  • B.tech 2nd Year',
      gpa: '8.9 CGPA • Best Studio Project Award',
      email: 'snehalpuri804@example.com',
      link: 'snehal.design',
      skills: 'Figma, Design Systems, User Research, Prototyping, Wireframing, Framer, HTML & CSS, React, Usability Testing',
      coursework: 'Interaction Design, Cognitive Ergonomics, Visual Communication, Design Research Methods, Information Visualization',
      insta: '@__snehal._01_',
      github: 'github.com/aaryangiri',
      linkedin: 'aaryan-giri',
      photo: Folio.generateSvgAvatar('snehal puri', 1),
      resume: Folio.createSamplePdfResume('snehal puri'),
      projects: [
        {
          t: 'Aura – Multi-Brand Design System',
          tag: 'Figma Tokens, Storybook, WCAG AAA',
          d: 'A 60+ component accessible design system with automated dark-mode token pipelines and interactive documentation.',
          l: 'https://aura-ds.example.com',
          gh: 'https://github.com/mayalin-ux/aura-tokens',
        },
        {
          t: 'MetroPulse Commuter Experience',
          tag: 'UX Case Study, Mobile App, Prototyping',
          d: 'Redesigned multimodal ticketing for daily commuters after interviewing 45 riders, cutting ticket checkout taps from 9 to 3.',
          l: 'https://metropulse.example.com',
          gh: '',
        },
        {
          t: 'Kala – Artisans Marketplace',
          tag: 'Service Design, Voice UI, Multilingual',
          d: 'Voice-assisted onboarding flow enabling rural craftspeople to catalog handmade goods in regional languages.',
          l: 'https://kala-ux.example.com',
          gh: '',
        },
      ],
      experience: [
        {
          role: 'Product Design Intern',
          org: 'NovaPay Consumer Apps',
          period: 'May 2025 – Jul 2025',
          desc: 'Redesigned the split-bill flow and conducted 18 moderated usability sessions, increasing task completion from 64% to 91%.',
        },
        {
          role: 'Design Lead',
          org: 'Campus Design Collective',
          period: '2024 – Present',
          desc: 'Led a 14-member student team across brand identity, wayfinding signage, and the mobile festival companion app.',
        },
      ],
    }),

    ds: () => ({
      tpl: 21,
      name: 'aditya muttepawar',
      role: 'Data Science & Machine Learning Researcher',
      status: 'Open to ML Research & Data Science Roles',
      location: 'NANDED, India',
      bio: 'Exploring applied machine learning in climate modeling and multilingual NLP. I enjoy turning messy real-world datasets into reproducible pipelines and interpretable models.',
      school: 'MGM COLLEGE OF ENGINEERING  • B.Tech CS & MS by Research',
      gpa: '9.4 CGPA • Dean’s Research Fellow',
      email: 'adityamuttepawar@gmail.com',
      link: 'aditya.ai',
      skills: 'Python, PyTorch, Scikit-Learn, SQL, Pandas, HuggingFace, FastAPI, Docker, D3.js, MLOps',
      coursework: 'Statistical Learning Theory, Deep Learning, Natural Language Processing, Linear Algebra, Bayesian Inference',
      insta: '@aaryanxpansion_',
      github: 'aaryan-giri',
      linkedin: 'aaryan-giri',
      photo: Folio.generateSvgAvatar('Aaryangiri', 2),
      resume: Folio.createSamplePdfResume('Aaryangiri'),
      projects: [
        {
          t: 'IndicMedQA – Clinical NLP Benchmark',
          tag: 'PyTorch, LoRA, Transformers',
          d: 'Fine-tuned open-weight language models on bilingual medical triage queries with retrieval-augmented citation verification.',
          l: 'https://indicmed.example.com',
          gh: 'https://github.com/rohanverma-ai/indic-med-qa',
        },
        {
          t: 'Urban Heat Island Satellite Predictor',
          tag: 'GeoPandas, XGBoost, Streamlit',
          d: 'Analyzed Landsat thermal imagery across 12 Indian cities to forecast micro-climate heat pockets and recommend tree canopy zones.',
          l: 'https://heatisland.example.com',
          gh: 'https://github.com/rohanverma-ai/urban-heat-ml',
        },
        {
          t: 'StreamGuard Anomaly Detector',
          tag: 'Python, Kafka, Isolation Forest',
          d: 'Real-time streaming telemetry anomaly detector processing 15,000 IoT sensor events/sec with sub-50ms latency.',
          l: '',
          gh: 'https://github.com/rohanverma-ai/streamguard',
        },
      ],
      experience: [
        {
          role: 'Undergraduate Research Assistant',
          org: 'Language Technologies Lab',
          period: 'Jan 2025 – Present',
          desc: 'Co-authored a workshop paper on low-resource speech tokenization and curated a 40-hour annotated audio corpus.',
        },
        {
          role: 'Data Science Intern',
          org: 'AgriSense Analytics',
          period: 'May 2024 – Jul 2024',
          desc: 'Built crop-yield forecasting pipelines combining soil moisture telemetry and IMD rainfall data across 400+ farms.',
        },
      ],
    }),
  };

  Folio.createSamplePortfolio = (key) => {
    const maker = PERSONAS[key] || PERSONAS.cs;
    return maker();
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 4. SHARED STATE
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  Folio.state = {
    data: Folio.createSamplePortfolio('cs'),
    userEmail: null, // null when in guest demo mode
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 5. TEMPLATE HELPERS (Fixed socialUrl dot bug, external target="_blank", a11y)
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const HTML_ESCAPES = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  const esc = (value) =>
    String(value == null ? '' : value).replace(/[&<>"']/g, (c) => HTML_ESCAPES[c]);

  const toUrl = (url) => {
    const clean = String(url || '').trim();
    if (!clean) return '';
    return /^https?:\/\//i.test(clean) ? clean : 'https://' + clean;
  };

  
  function socialUrl(value, base) {
    const v = String(value || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (/^(www\.|(?:instagram|github|linkedin)\.com\/)/i.test(v) || v.includes('/')) {
      return 'https://' + v.replace(/^\/+/, '');
    }
    return base + v.replace(/^@/, '');
  }

  Folio.esc = esc;
  Folio.toUrl = toUrl;
  Folio.socialUrl = socialUrl;

  const SOCIAL_NETWORKS = [
    { label: 'GitHub', short: 'GH', field: 'github', base: 'https://github.com/' },
    { label: 'LinkedIn', short: 'in', field: 'linkedin', base: 'https://linkedin.com/in/' },
    { label: 'Instagram', short: 'IG', field: 'insta', base: 'https://instagram.com/' },
  ];

  Folio.createHelpers = function (d) {
    const skillList = () =>
      (d.skills || '').split(',').map((s) => s.trim()).filter(Boolean);

    const courseworkList = () =>
      (d.coursework || '').split(',').map((s) => s.trim()).filter(Boolean);

    const projectList = () =>
      (d.projects || []).filter((p) => (p.t && p.t.trim()) || (p.d && p.d.trim()));

    const expList = () =>
      (d.experience || []).filter((x) => (x.role && x.role.trim()) || (x.org && x.org.trim()));

    const initials = () =>
      (
        (d.name || '').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('') || '?'
      ).toUpperCase();

    const displayName = () =>
      esc(d.name) || '<span class="empty">Your name</span>';
    const firstName = () => esc((d.name || '').trim().split(/\s+/)[0] || '');
    const restOfName = () => esc((d.name || '').trim().split(/\s+/).slice(1).join(' '));

    /** Smooth-scrolls inside the preview container */
    const scrollTo = (id) =>
      `onclick='var e=document.getElementById("${id}");e&&e.scrollIntoView({behavior:"smooth",block:"start"})'`;

    const mailtoAttr = () =>
      d.email ? `href="mailto:${esc(d.email)}"` : `href="#pc"`;

    const socials = () =>
      SOCIAL_NETWORKS.filter((n) => (d[n.field] || '').trim()).map((n) => [
        n.label,
        socialUrl(d[n.field], n.base),
        n.short,
      ]);

    /** Accessible keyboard + click handler for downloading the attached resume */
    const resumeLink = (text, cls) =>
      d.resume
        ? `<a ${cls ? `class="${cls}"` : ''} role="button" tabindex="0" onclick="dlResume()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();dlResume()}">${esc(text || 'Resume ↓')}</a>`
        : '';

    /** External links always open safely in a new tab */
    const extAttr = `target="_blank" rel="noopener noreferrer"`;

    const contactLinks = () =>
      (d.email ? `<a href="mailto:${esc(d.email)}">${esc(d.email)}</a>` : '') +
      (d.link ? `<a href="${esc(toUrl(d.link))}" ${extAttr}>${esc(d.link)}</a>` : '') +
      socials().map((s) => `<a href="${esc(s[1])}" ${extAttr}>${esc(s[0])}</a>`).join('') +
      resumeLink('Resume ↓');

    const socialListItems = () =>
      socials().map((s) => `<li><a href="${esc(s[1])}" ${extAttr}>${esc(s[0])}</a></li>`).join('') +
      (d.resume ? `<li>${resumeLink('Download Resume')}</li>` : '');

    const projectLinks = (p) => {
      const links = [];
      if (p.l && p.l.trim()) {
        links.push(`<a href="${esc(toUrl(p.l))}" ${extAttr} class="plink">Live Demo ↗</a>`);
      }
      if (p.gh && p.gh.trim()) {
        links.push(`<a href="${esc(socialUrl(p.gh, 'https://github.com/'))}" ${extAttr} class="plink">Source Code ↗</a>`);
      }
      return links.length ? `<div class="plinks">${links.join('')}</div>` : '';
    };

    const projectLink = (p) => projectLinks(p);

    /** Renders uploaded/generated photo or falls back to initials avatar */
    const photo = (cssClass) =>
      d.photo
        ? `<img class="${cssClass}" src="${esc(d.photo)}" alt="${esc(d.name || 'Profile photo')}">`
        : `<div class="${cssClass} ini">${esc(initials())}</div>`;

    const metaLine = () => {
      const parts = [d.location, d.status].filter((x) => x && x.trim()).map(esc);
      return parts.length ? `<p class="p-meta">${parts.join(' • ')}</p>` : '';
    };

    // ---- Shared Page Sections across templates -------------------------
    const projectsSection = () =>
      projectList().length
        ? `<section id="pw"><h2>Projects</h2><div class="grid">${projectList()
            .map(
              (p) =>
                `<div class="card">${p.tag ? `<small class="ptag">${esc(p.tag)}</small>` : ''}<h3>${esc(p.t)}</h3><p>${esc(p.d)}</p>${projectLinks(p)}</div>`
            )
            .join('')}</div></section>`
        : '';

    const experienceSection = () =>
      expList().length
        ? `<section id="px"><h2>Experience &amp; Leadership</h2><div class="exp-list">${expList()
            .map(
              (x) =>
                `<div class="exp-item"><div class="exp-head"><strong>${esc(x.role)}</strong><span>${esc(x.org)}${x.period ? ` • ${esc(x.period)}` : ''}</span></div>${x.desc ? `<p>${esc(x.desc)}</p>` : ''}</div>`
            )
            .join('')}</div></section>`
        : '';

    const skillsSection = () =>
      skillList().length || courseworkList().length
        ? `<section id="pk"><h2>Skills &amp; Coursework</h2>
            ${skillList().length ? `<ul class="chips">${skillList().map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
            ${courseworkList().length ? `<p class="cw-line"><strong>Coursework:</strong> ${courseworkList().map(esc).join(' • ')}</p>` : ''}
          </section>`
        : '';

    const educationSection = () =>
      d.school || d.gpa
        ? `<section id="pe"><h2>Education</h2><div class="edu-box"><strong>${esc(d.school)}</strong>${d.gpa ? `<span>${esc(d.gpa)}</span>` : ''}${d.location ? `<small>${esc(d.location)}</small>` : ''}</div></section>`
        : '';

    const contactSection = () =>
      `<section id="pc"><h2>Contact</h2><div class="ct">${contactLinks()}</div></section>`;

    const allSections = () =>
      projectsSection() + experienceSection() + skillsSection() + educationSection() + contactSection();

    return {
      esc, toUrl, skillList, courseworkList, projectList, expList, initials,
      displayName, firstName, restOfName, metaLine,
      scrollTo, mailtoAttr, socials, resumeLink, contactLinks, socialListItems,
      projectLink, projectLinks, photo,
      projectsSection, experienceSection, skillsSection, educationSection, contactSection, allSections,
    };
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 6. TEMPLATE STYLES (Scoped under .pv, Print-safe, All 16 Templates)
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  Folio.FONTS_URL =
    'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800' +
    '&family=Newsreader:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;600;700' +
    '&family=Fredoka:wght@500;600;700&family=Yellowtail' +
    '&family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600&family=Mrs+Saint+Delafield' +
    '&family=Montserrat:wght@500;700;900&display=swap';

  Folio.TEMPLATE_CSS = `
.pv {
  --w: 820px;
  line-height: 1.55;
  word-wrap: break-word;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.pv *, .pv *::before, .pv *::after {
  box-sizing: border-box;
}
.pv a {
  color: inherit;
  transition: opacity 0.15s;
}
.pv a:hover {
  opacity: 0.82;
}
.pv ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.pv img.av {
  object-fit: cover;
  object-position: top;
}
.pv .ptag {
  display: inline-block;
  font-size: 11.5px;
  font-weight: 600;
  opacity: 0.78;
  margin-bottom: 5px;
  letter-spacing: 0.02em;
}
.pv .plinks {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 8px;
  font-size: 13px;
  font-weight: 600;
}
.pv .cw-line {
  margin: 14px 0 0;
  font-size: 14px;
  opacity: 0.88;
}
.pv .exp-list {
  display: grid;
  gap: 14px;
}
.pv .exp-item {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid rgba(128,128,128,0.22);
  background: rgba(128,128,128,0.04);
}
.pv .exp-head {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 4px;
}
.pv .exp-head span {
  font-size: 13.5px;
  opacity: 0.8;
}
.pv .exp-item p {
  margin: 4px 0 0;
  font-size: 14px;
  opacity: 0.88;
}
.pv .edu-box {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid rgba(128,128,128,0.22);
  background: rgba(128,128,128,0.04);
}
.pv .p-meta {
  font-size: 13.5px;
  opacity: 0.82;
  margin: 4px 0 10px;
}
.pv a[role="button"] {
  cursor: pointer;
  text-decoration: underline;
}
.pv .ini {
  display: grid;
  place-items: center;
  font-weight: 800;
}
.pv .empty {
  opacity: 0.55;
  font-style: italic;
}

/* Template 1: Clean */
.t1 {
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  background: #ffffff;
  color: #1a2230;
  padding: 48px 24px;
}
.t1 > * {
  max-width: var(--w);
  margin-inline: auto;
}
.t1 header {
  text-align: center;
  margin-bottom: 36px;
}
.t1 .av {
  width: 88px;
  height: 88px;
  border-radius: 50%;
  background: #0f766e;
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 30px;
  font-weight: 800;
  margin: 0 auto 14px;
}
.t1 h1 {
  font-size: clamp(28px, 5vw, 42px);
  margin: 0;
  letter-spacing: -0.02em;
}
.t1 .role {
  color: #0f766e;
  font-weight: 600;
  margin: 4px 0 6px;
}
.t1 .bio {
  max-width: 58ch;
  margin: 0 auto 16px;
  color: #445064;
}
.t1 .links {
  display: flex;
  gap: 14px;
  justify-content: center;
  flex-wrap: wrap;
  font-weight: 600;
  color: #0f766e;
}
.t1 h2 {
  font-size: 19px;
  margin: 32px auto 12px;
}
.t1 .chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.t1 .chips li {
  background: #e6f4f2;
  color: #0b5a53;
  border-radius: 99px;
  padding: 4px 13px;
  font-size: 13.5px;
  font-weight: 600;
}
.t1 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}
.t1 .card {
  border: 1px solid #dde3ea;
  border-radius: 10px;
  padding: 16px;
}
.t1 .card h3 {
  margin: 0 0 6px;
  font-size: 16px;
}
.t1 .card p {
  margin: 0 0 8px;
  color: #556275;
  font-size: 14px;
}
.t1 footer {
  margin-top: 36px;
  padding-top: 18px;
  border-top: 1px solid #e2e8f0;
  color: #6b7788;
  font-size: 14px;
  text-align: center;
}

/* Template 2: Bold */
.t2 {
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  background: #111418;
  color: #f1f1ee;
  padding: 56px 28px;
}
.t2 > * {
  max-width: var(--w);
  margin-inline: auto;
}
.t2 h1 {
  font-size: clamp(44px, 9vw, 88px);
  line-height: 0.95;
  margin: 0 0 14px;
  font-weight: 800;
  letter-spacing: -0.04em;
}
.t2 .role {
  font-size: 20px;
  color: #1ff1d2;
  margin: 0 0 8px;
  font-weight: 600;
}
.t2 .bio {
  font-size: 18px;
  max-width: 54ch;
  color: #c9cdd3;
  margin: 0 0 20px;
}
.t2 .links {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 40px;
}
.t2 .links a {
  color: #111418;
  background: #a264f4;
  padding: 7px 15px;
  border-radius: 4px;
  font-weight: 700;
  text-decoration: none;
  font-size: 14px;
}
.t2 h2 {
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #32e789;
  margin: 38px auto 10px;
  font-weight: 700;
}
.t2 .rows li {
  padding: 16px 0;
  border-top: 1px solid #343a43;
}
.t2 .rows h3 {
  margin: 0;
  font-size: 22px;
  letter-spacing: -0.02em;
}
.t2 .rows p {
  margin: 4px 0 0;
  color: #aeb4bc;
}
.t2 .rows a {
  color: #36ebd6;
}
.t2 .sk {
  font-size: 18px;
  color: #e8e8e4;
}
.t2 footer {
  margin-top: 44px;
  padding-top: 16px;
  border-top: 1px solid #343a43;
  color: #8a919b;
  font-size: 14px;
}

/* Template 3: Notebook */
.t3 {
  font-family: Newsreader, Georgia, serif;
  background: #f3f6ef;
  color: #26302a;
  padding: 44px 24px;
  font-size: 17px;
}
.t3 .wrap {
  max-width: 860px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 36px;
}
.t3 aside {
  border-right: 1px solid #c5d0bf;
  padding-right: 24px;
}
.t3 h1 {
  font-size: 32px;
  line-height: 1.1;
  margin: 0 0 6px;
  font-weight: 600;
}
.t3 .role {
  font-style: italic;
  color: #4e6355;
  margin: 0 0 14px;
}
.t3 h2 {
  font-size: 19px;
  margin: 0 0 8px;
  font-weight: 600;
  color: #1b2620;
}
.t3 aside section {
  margin-bottom: 22px;
  font-size: 15.5px;
}
.t3 .sk li {
  padding: 2px 0;
}
.t3 main section {
  margin-bottom: 26px;
}
.t3 .item {
  margin-bottom: 16px;
}
.t3 .item h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 600;
}
.t3 .item p {
  margin: 3px 0 0;
}
@media (max-width: 640px) {
  .t3 .wrap {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  .t3 aside {
    border: 0;
    padding: 0;
  }
}


/* Shared Nav Button inside Templates 7-16 */
.pv .nv {
  background: none;
  border: 0;
  color: #9aa3b8;
  font: inherit;
  font-size: 13px;
  padding: 7px 13px;
  border-radius: 99px;
  cursor: pointer;
}
.pv .nv.on {
  background: #0d1a44;
  color: #fff;
  box-shadow: 0 0 0 1px #4616e3;
}

/* Shared Sections for Templates 7-16 */
.t7 section, .t8 section, .t9 section, .t10 section, .t11 section, .t12 section, .t13 section, .t14 section, .t15 section {
  padding: 24px 28px;
  max-width: var(--w);
  margin: 0 auto;
}
.t7 h2, .t8 h2, .t9 h2, .t10 h2, .t11 h2, .t12 h2, .t13 h2, .t14 h2, .t15 h2, .t16 h2 {
  font-size: 21px;
  margin: 0 0 14px;
}
.t7 .grid, .t8 .grid, .t9 .grid, .t10 .grid, .t11 .grid, .t12 .grid, .t13 .grid, .t14 .grid, .t15 .grid, .t16 .grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}
.t7 .chips, .t8 .chips, .t9 .chips, .t10 .chips, .t11 .chips, .t12 .chips, .t13 .chips, .t14 .chips, .t15 .chips, .t16 .chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.t7 .ct, .t8 .ct, .t9 .ct, .t10 .ct, .t11 .ct, .t12 .ct, .t13 .ct, .t14 .ct, .t15 .ct, .t16 .ct {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

/* Template 7: Spotlight */
.t7 {
  background: #05060a;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  overflow: hidden;
}
.t7 nav {
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 4px;
  padding: 14px 18px;
}
.t7 .hero {
  position: relative;
  min-height: 500px;
  padding: 24px 28px 44px;
  display: flex;
  align-items: center;
  max-width: var(--w);
  margin: 0 auto;
}
.t7 .wm {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-size: clamp(54px, 15vw, 150px);
  font-weight: 800;
  letter-spacing: -0.03em;
  color: rgba(255, 255, 255, 0.04);
  pointer-events: none;
}
.t7 .ph {
  position: absolute;
  left: 52%;
  bottom: 0;
  transform: translateX(-50%);
  height: 92%;
  max-width: 48%;
  object-fit: cover;
  object-position: top;
  border-radius: 16px 16px 0 0;
  -webkit-mask-image: linear-gradient(#000 72%, transparent);
  mask-image: linear-gradient(#000 72%, transparent);
}
.t7 .glow {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 320px;
  height: 320px;
  transform: translate(-50%, -50%);
  background: radial-gradient(rgba(46, 91, 255, 0.35), transparent 65%);
}
.t7 .hl {
  position: relative;
  z-index: 2;
  max-width: 340px;
}
.t7 .hi {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}
.t7 h1 {
  font-size: clamp(34px, 6vw, 54px);
  line-height: 1.02;
  margin: 0 0 14px;
  letter-spacing: -0.02em;
}
.t7 .b1 {
  color: #2e5bff;
}
.t7 .bio {
  color: #9aa3b8;
  font-size: 14px;
  margin: 0 0 20px;
}
.t7 .bts {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.t7 .bt {
  background: #0b0e16;
  color: #fff;
  border: 1px solid #232a3a;
  border-radius: 99px;
  padding: 10px 20px;
  font: inherit;
  font-size: 13.5px;
  cursor: pointer;
  text-decoration: none;
}
.t7 .rt {
  position: absolute;
  right: 28px;
  bottom: 44px;
  text-align: right;
  z-index: 2;
  max-width: 240px;
}
.t7 .rt small {
  display: block;
  color: #7d6dff;
  font-weight: 700;
  font-size: 14px;
}
.t7 .rt b {
  font-size: clamp(20px, 3vw, 28px);
  line-height: 1.1;
}
.t7 .card {
  background: #0b0e16;
  border: 1px solid #1d2435;
  border-top: 3px solid #2e5bff;
  border-radius: 10px;
  padding: 16px;
}
.t7 .card h3 { margin: 0 0 6px; }
.t7 .card p { margin: 0 0 8px; color: #9aa3b8; font-size: 14px; }
.t7 .chips li {
  border: 1px solid #232a3a;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
}
@media (max-width: 640px) {
  .t7 .hero { flex-direction: column; align-items: flex-start; }
  .t7 .ph { position: static; transform: none; max-width: 75%; height: auto; margin: 16px auto; }
  .t7 .rt { position: static; text-align: left; margin-top: 16px; }
}

/* Template 8: Glow */
.t8 {
  background: #030108;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  text-align: center;
}
.t8 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 16px 24px;
  max-width: var(--w);
  margin: 0 auto;
}
.t8 .lg {
  font-family: Yellowtail, cursive;
  font-size: 30px;
  color: #8b5cf6;
}
.t8 .nv { color: #fff; font-size: 14px; }
.t8 .nv.on { color: #8b5cf6; background: none; box-shadow: none; }
.t8 .hero {
  padding: 52px 24px 44px;
  max-width: 720px;
  margin: 0 auto;
}
.t8 .pill {
  display: inline-block;
  border: 1px solid #4a3a8a;
  background: #1b1238;
  border-radius: 99px;
  padding: 6px 18px;
  font-size: 13.5px;
  margin-bottom: 22px;
}
.t8 h1 {
  font-size: clamp(38px, 8vw, 64px);
  margin: 0 0 12px;
  letter-spacing: -0.02em;
}
.t8 h1 span { color: #8b5cf6; }
.t8 .role {
  font-size: clamp(20px, 4vw, 28px);
  font-weight: 700;
  color: #cfcfd8;
  margin: 0 0 16px;
}
.t8 .bio {
  color: #e4e4ea;
  max-width: 54ch;
  margin: 0 auto 26px;
  font-size: 16.5px;
}
.t8 .bts {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
}
.t8 .bt {
  border-radius: 99px;
  padding: 12px 26px;
  font: inherit;
  font-size: 15px;
  cursor: pointer;
  text-decoration: none;
  color: #fff;
  border: 1px solid #7c5cff;
  background: transparent;
}
.t8 .bt.p { background: #7c5cff; }
.t8 section { text-align: left; }
.t8 .card {
  background: #0f0b1d;
  border: 1px solid #2a2250;
  border-radius: 14px;
  padding: 18px;
}
.t8 .card h3 { margin: 0 0 6px; }
.t8 .card p { margin: 0 0 8px; color: #b9b4cf; font-size: 14px; }
.t8 .chips li {
  border: 1px solid #4a3a8a;
  border-radius: 99px;
  padding: 5px 15px;
  font-size: 13.5px;
}
.t8 a { color: #b79cff; }
.t8 a.bt { color: #fff; }

/* Template 9: Gradient */
.t9 {
  background: #0b100f;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  overflow: hidden;
}
.t9 .hero {
  position: relative;
  min-height: 520px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px 70px;
  overflow: hidden;
}
.t9 .blob {
  position: absolute;
  left: -10%;
  right: -10%;
  bottom: -25%;
  height: 65%;
  background:
    radial-gradient(ellipse at 15% 70%, #ff8a00 0, transparent 45%),
    radial-gradient(ellipse at 55% 80%, #e8267a 0, transparent 50%),
    radial-gradient(ellipse at 100% 40%, #6b2bd9 0, transparent 40%);
  filter: blur(28px);
}
.t9 .tape {
  position: relative;
  z-index: 2;
  font-family: Yellowtail, cursive;
  font-size: 26px;
  color: #222;
  background: #f3f1ec;
  padding: 4px 18px;
  transform: rotate(-5deg);
  margin-bottom: -14px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.3);
}
.t9 h1 {
  position: relative;
  z-index: 1;
  margin: 0;
  font-size: clamp(54px, 14vw, 136px);
  line-height: 0.88;
  font-weight: 800;
  background: linear-gradient(180deg, #fff 0, #9aa3a8 45%, #fff 62%, #8a8f94);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.t9 .pills {
  position: relative;
  z-index: 2;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
  margin: 22px 0 14px;
}
.t9 .pills li {
  border: 1px solid #fff;
  border-radius: 99px;
  padding: 3px 15px;
  font-size: 13px;
}
.t9 .sub {
  position: relative;
  z-index: 2;
  font-size: 20px;
  font-weight: 500;
  margin: 0;
}
.t9 .ab {
  font-size: 17px;
  color: #cfd8d4;
  max-width: 60ch;
  margin: 0;
}
.t9 .card {
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.16);
  border-radius: 10px;
  padding: 16px;
}
.t9 .card h3 { margin: 0 0 6px; }
.t9 .card p { color: #b5bcc0; font-size: 14px; margin: 0 0 8px; }
.t9 .chips li {
  border: 1px solid #fff;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
}

/* Template 10: Serif Dark */
.t10 {
  background: #000;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
}
.t10 nav {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 18px 28px;
  max-width: var(--w);
  margin: 0 auto;
  font-size: 14px;
}
.t10 .hero {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 18px;
  align-items: center;
  padding: 10px 28px 30px;
  max-width: var(--w);
  margin: 0 auto;
}
.t10 h1 {
  font-family: Newsreader, Georgia, serif;
  font-size: clamp(34px, 6vw, 52px);
  line-height: 1.08;
  margin: 0 0 10px;
  font-weight: 600;
}
.t10 h1 span { color: #ef5350; }
.t10 .role { font-size: 17px; margin: 0 0 18px; color: #d4d4d8; }
.t10 .hire {
  display: inline-block;
  background: #ef5350;
  color: #fff;
  border-radius: 8px;
  padding: 10px 22px;
  text-decoration: none;
  font-weight: 600;
}
.t10 .soc {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 20px;
  font-size: 14px;
  color: #aaa;
}
.t10 .ph {
  width: 100%;
  aspect-ratio: 3/4;
  object-fit: cover;
  object-position: top;
  border-radius: 12px;
  -webkit-mask-image: linear-gradient(#000 75%, transparent);
  mask-image: linear-gradient(#000 75%, transparent);
}
.t10 .ini {
  aspect-ratio: 1;
  border-radius: 50%;
  background: #1a1a1a;
  font-size: 64px;
  color: #ef5350;
}
.t10 .rt small { color: #ef5350; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; }
.t10 .rt .b { font-size: 16px; margin: 6px 0 12px; color: #e4e4e7; }
.t10 .rt .g { color: #a8a8a8; font-size: 14px; margin: 0; }
.t10 .cv {
  display: inline-block;
  color: #ef5350;
  border-bottom: 1px solid #ef5350;
  margin-top: 14px;
  text-decoration: none;
}
.t10 .card {
  background: #0e0e0e;
  border: 1px solid #222;
  border-top: 3px solid #ef5350;
  border-radius: 8px;
  padding: 16px;
}
.t10 .card h3 { margin: 0 0 6px; }
.t10 .card p { color: #b5bcc0; font-size: 14px; margin: 0 0 8px; }
.t10 .chips li {
  border: 1px solid #333;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
}
@media (max-width: 700px) {
  .t10 .hero { grid-template-columns: 1fr; }
}

/* Template 11: Editorial */
.t11 {
  background: #fcfcfd;
  color: #14141c;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
}
.t11 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 28px;
  max-width: var(--w);
  margin: 0 auto;
}
.t11 .lg {
  font-family: Newsreader, Georgia, serif;
  font-size: 22px;
  font-weight: 600;
}
.t11 .tk {
  background: #14141c;
  color: #fff !important;
  padding: 9px 18px;
  text-decoration: none;
  font-size: 13px;
  border-radius: 6px;
}
.t11 .hero {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 24px;
  align-items: end;
  padding: 20px 28px 0;
  max-width: var(--w);
  margin: 0 auto;
}
.t11 .hi {
  color: #6d4fc2;
  font-size: 13.5px;
  font-weight: 600;
  margin: 0 0 10px;
}
.t11 h1 {
  font-family: Newsreader, Georgia, serif;
  font-weight: 400;
  font-size: clamp(32px, 5.5vw, 50px);
  line-height: 1.1;
  margin: 0 0 14px;
}
.t11 .bio {
  color: #444;
  max-width: 44ch;
  margin: 0 0 20px;
}
.t11 .bts {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  padding-bottom: 28px;
}
.t11 .bt {
  padding: 10px 18px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid #14141c;
  text-decoration: none;
  color: #14141c;
  background: transparent;
}
.t11 .bt.d {
  background: #14141c;
  color: #fff;
}
.t11 .pw {
  position: relative;
  align-self: end;
}
.t11 .pw::before {
  content: "";
  position: absolute;
  left: 6%;
  right: 6%;
  top: 8%;
  bottom: 0;
  background: #e7e1fa;
  border-radius: 50% 50% 0 0;
}
.t11 .ph {
  position: relative;
  display: block;
  width: 100%;
  max-height: 360px;
  object-fit: cover;
  object-position: top;
  border-radius: 16px 16px 0 0;
}
.t11 .ini {
  height: 260px;
  font-size: 80px;
  color: #6d4fc2;
}
.t11 h2 {
  font-family: Newsreader, Georgia, serif;
  font-weight: 400;
  font-size: 26px;
}
.t11 .card {
  background: #fff;
  border: 1px solid #e3e3ea;
  border-radius: 8px;
  padding: 16px;
}
.t11 .card h3 { margin: 0 0 6px; }
.t11 .card p { color: #555; font-size: 14px; margin: 0 0 8px; }
.t11 .chips li {
  border: 1px solid #d8d0f0;
  color: #6d4fc2;
  padding: 4px 14px;
  font-size: 13.5px;
  border-radius: 6px;
}
.t11 .cta {
  background: #e7e1fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  padding: 22px 28px;
  max-width: var(--w);
  margin: 10px auto;
  border-radius: 10px;
}
.t11 .cta b {
  font-family: Newsreader, Georgia, serif;
  font-size: 22px;
  font-weight: 400;
}
@media (max-width: 640px) {
  .t11 .hero { grid-template-columns: 1fr; }
}

/* Template 12: Browser */
.t12 {
  background: linear-gradient(135deg, #f3e8ff 0%, #c9a5ff 45%, #7c2cf2 100%);
  padding: 32px 16px;
  color: #14141c;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
}
.t12 .win {
  max-width: var(--w);
  margin: 0 auto;
  background: #fcfcfc;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(60, 20, 140, 0.3);
}
.t12 .chrome {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 10px 14px;
  background: #f1f1f4;
  border-bottom: 1px solid #e2e2e8;
}
.t12 .chrome i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ff5f56;
}
.t12 .chrome i:nth-child(2) { background: #ffbd2e; }
.t12 .chrome i:nth-child(3) { background: #27c93f; }
.t12 .chrome span {
  flex: 1;
  margin-left: 14px;
  background: #fff;
  border: 1px solid #dcdce2;
  border-radius: 6px;
  font-size: 11.5px;
  color: #666;
  padding: 3px 10px;
  overflow: hidden;
  white-space: nowrap;
}
.t12 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  padding: 12px 22px;
  font-size: 13px;
}
.t12 nav .nv { color: #444; }
.t12 nav .nv.on { background: #efe8ff; color: #6d28d9; box-shadow: none; font-weight: 700; }
.t12 .hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 20px;
  align-items: center;
  padding: 24px 28px 34px;
}
.t12 .hey { margin: 0 0 6px; font-size: 15px; color: #6d28d9; font-weight: 600; }
.t12 h1 {
  font-size: clamp(32px, 6.5vw, 54px);
  line-height: 1;
  letter-spacing: -0.03em;
  margin: 0 0 14px;
  font-weight: 800;
}
.t12 h1 span { color: #6d28d9; }
.t12 .bio { color: #555; margin: 0 0 20px; }
.t12 .bts { display: flex; gap: 10px; flex-wrap: wrap; }
.t12 .bt {
  padding: 10px 18px;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  border-radius: 6px;
  border: 0;
  background: #ececf1;
  color: #14141c;
  cursor: pointer;
  text-decoration: none;
}
.t12 .bt.d { background: #14141c; color: #fff; }
.t12 .ring {
  justify-self: center;
  width: min(240px, 100%);
  aspect-ratio: 1;
  border-radius: 50%;
  padding: 10px;
  border: 2px dashed #cdb8f7;
}
.t12 .ph {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  object-position: top;
}
.t12 .ini {
  background: #6d28d9;
  color: #fff;
  font-size: 64px;
}
.t12 .card {
  background: #fff;
  border: 1px solid #e3e3ea;
  border-radius: 12px;
  padding: 16px;
}
.t12 .card h3 { margin: 0 0 6px; }
.t12 .card p { color: #555; font-size: 14px; margin: 0 0 8px; }
.t12 .chips li {
  background: #efe8ff;
  color: #5b21b6;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
  font-weight: 600;
}
@media (max-width: 640px) {
  .t12 .hero { grid-template-columns: 1fr; }
}

/* Template 13: Studio */
.t13 {
  background: #eef0f8;
  color: #2b2d42;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 26px 14px;
}
.t13 .win {
  max-width: var(--w);
  margin: 0 auto;
  background: #f8f9fd;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 18px 50px rgba(60, 70, 120, 0.16);
}
.t13 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  padding: 18px 30px;
}
.t13 .lg { font-size: 18px; }
.t13 .nv {
  color: #444;
  font-size: 11.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.t13 .nv.on { background: none; box-shadow: none; color: #ff1744; font-weight: 700; }
.t13 .hero {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
  gap: 20px;
  align-items: center;
  padding: 24px 30px 10px;
}
.t13 .hl {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  letter-spacing: 0.14em;
  margin: 0 0 12px;
}
.t13 .hl i { width: 26px; height: 1px; background: #2b2d42; }
.t13 h1 {
  font-size: clamp(32px, 6vw, 50px);
  letter-spacing: -0.02em;
  line-height: 1.05;
  margin: 0 0 12px;
}
.t13 h1 span { color: #ff1744; }
.t13 .bio { color: #555; font-size: 14.5px; max-width: 44ch; margin: 0 0 20px; }
.t13 a.dl {
  display: inline-block;
  background: #ff1744;
  color: #fff;
  padding: 11px 22px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  border-radius: 4px;
}
.t13 .sc {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: #666;
  margin: 22px 0;
}
.t13 .pw { position: relative; align-self: end; }
.t13 .pw::before {
  content: "";
  position: absolute;
  left: 8%;
  right: 2%;
  top: 12%;
  bottom: 4%;
  background: #d8dbea;
  border-radius: 46% 54% 40% 60%;
  transform: rotate(-6deg);
}
.t13 .ph {
  position: relative;
  display: block;
  width: 100%;
  max-height: 340px;
  object-fit: cover;
  object-position: top;
  border-radius: 14px;
}
.t13 .ini { height: 260px; font-size: 80px; color: #ff1744; }
.t13 .card {
  background: #fff;
  border: 1px solid #e3e5f0;
  border-radius: 8px;
  padding: 16px;
}
.t13 .card h3 { margin: 0 0 6px; }
.t13 .card p { color: #555; font-size: 14px; margin: 0 0 8px; }
.t13 .chips li {
  border: 1px solid #d6d9ea;
  border-radius: 4px;
  padding: 4px 14px;
  font-size: 13.5px;
}
@media (max-width: 640px) {
  .t13 .hero { grid-template-columns: 1fr; }
}

/* Template 14: Glitch */
.t14 {
  background:
    radial-gradient(circle at 85% 15%, rgba(190, 30, 60, 0.55), transparent 40%),
    radial-gradient(circle at 75% 95%, rgba(90, 40, 200, 0.55), transparent 45%),
    #161616;
  padding: 28px 14px;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
}
.t14 .scr {
  max-width: var(--w);
  margin: 0 auto;
  background: #1c1c1c;
  border: 6px solid #000;
  border-radius: 12px;
  color: #fff;
  overflow: hidden;
}
.t14 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
}
.t14 .lg {
  display: inline-block;
  width: 14px;
  height: 14px;
  background: #e0182d;
  clip-path: polygon(0 0, 100% 55%, 55% 60%, 35% 100%);
}
.t14 .nv { color: #fff; font-size: 12.5px; }
.t14 .hero {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 24px;
  align-items: center;
  padding: 24px 28px 34px;
}
.t14 h1 {
  font-size: clamp(32px, 6vw, 52px);
  font-weight: 700;
  line-height: 1.05;
  margin: 0 0 10px;
}
.t14 .bio { color: #a3a3a3; font-size: 14.5px; max-width: 40ch; margin: 0 0 16px; }
.t14 a.cl {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  color: #e0182d;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
}
.t14 .cl i { width: 40px; height: 2px; background: #e0182d; }
.t14 .cir {
  position: relative;
  width: min(240px, 32vw);
  min-width: 180px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(135deg, #e81f4f, #7a2cf2 55%, #18b5e8);
  overflow: hidden;
}
.t14 .cir::after {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(0deg, transparent 0 9px, rgba(0,0,0,0.28) 9px 11px);
  pointer-events: none;
}
.t14 .ph {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
  mix-blend-mode: luminosity;
}
.t14 .ini { background: none; color: #fff; font-size: 72px; mix-blend-mode: normal; }
.t14 .vs {
  display: flex;
  flex-direction: column;
  gap: 24px;
  writing-mode: vertical-rl;
  font-size: 12px;
  letter-spacing: 0.06em;
}
.t14 .card {
  background: #242424;
  border: 1px solid #333;
  border-radius: 8px;
  padding: 16px;
}
.t14 .card h3 { margin: 0 0 6px; }
.t14 .card p { color: #a8a8a8; font-size: 14px; margin: 0 0 8px; }
.t14 .chips li {
  border: 1px solid #444;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
}
@media (max-width: 700px) {
  .t14 .hero { grid-template-columns: 1fr; }
  .t14 .vs { writing-mode: horizontal-tb; flex-direction: row; gap: 16px; }
}

/* Template 15: Violet */
.t15 {
  background: #0b0716;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 28px 14px;
}
.t15 .fr {
  max-width: var(--w);
  margin: 0 auto;
  border: 1.5px solid #a855f7;
  border-radius: 22px;
  background: radial-gradient(circle at 20% 60%, rgba(80, 50, 200, 0.25), transparent 45%), #0d0820;
  overflow: hidden;
  box-shadow: 0 0 40px rgba(168, 85, 247, 0.2);
}
.t15 nav {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 18px 28px;
}
.t15 .lg u { text-decoration: none; color: #c084fc; }
.t15 .nv { color: #d9d4f0; font-size: 12.5px; }
.t15 .nv.on { background: none; box-shadow: none; color: #c084fc; font-weight: 700; }
.t15 a.hm {
  background: linear-gradient(90deg, #c04bf0, #6366f1);
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}
.t15 .hero {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 20px;
  align-items: center;
  padding: 20px 30px 10px;
}
.t15 .bdg {
  display: inline-block;
  border: 1px solid #2a2150;
  background: #15102e;
  border-radius: 99px;
  padding: 5px 14px;
  font-size: 13px;
  margin-bottom: 14px;
}
.t15 .bdg b { color: #c084fc; }
.t15 h1 {
  font-size: clamp(32px, 6.5vw, 54px);
  line-height: 1.04;
  font-weight: 800;
  letter-spacing: -0.03em;
  margin: 0 0 14px;
  color: #f4f0ff;
}
.t15 .bio { color: #9b95c0; max-width: 44ch; margin: 0 0 22px; }
.t15 .bts { display: flex; gap: 12px; flex-wrap: wrap; padding-bottom: 24px; }
.t15 .bt {
  padding: 11px 20px;
  border-radius: 10px;
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  color: #fff;
  text-decoration: none;
  border: 1px solid #2f2656;
  background: #100a26;
}
.t15 .bt.g { background: linear-gradient(90deg, #c04bf0, #6366f1); border: 0; }
.t15 .pw { position: relative; align-self: end; }
.t15 .pw::before {
  content: "";
  position: absolute;
  left: -10%;
  right: -10%;
  top: 5%;
  bottom: 0;
  background: radial-gradient(circle, rgba(99, 70, 230, 0.5), transparent 65%);
}
.t15 .ph {
  position: relative;
  display: block;
  width: 100%;
  max-height: 340px;
  object-fit: cover;
  object-position: top;
  border-radius: 16px;
}
.t15 .ini { position: relative; height: 260px; font-size: 80px; color: #c084fc; }
.t15 .cn {
  position: absolute;
  right: 8px;
  bottom: 12px;
  font-size: 10px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #d8b4fe;
  background: rgba(13, 8, 32, 0.85);
  padding: 8px 10px;
  border-radius: 10px;
  border: 1px solid #2a2150;
}
.t15 .ic { display: flex; gap: 6px; margin-top: 6px; }
.t15 .ic a {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #0c0818;
  border: 1px solid #2a2150;
  font-size: 11px;
  font-weight: 700;
  color: #fff;
  text-decoration: none;
}
.t15 .card {
  background: #120c2a;
  border: 1px solid #2a2150;
  border-radius: 14px;
  padding: 16px;
}
.t15 .card h3 { margin: 0 0 6px; }
.t15 .card p { color: #a9a5c4; font-size: 14px; margin: 0 0 8px; }
.t15 .chips li {
  background: #1a1238;
  border: 1px solid #33286a;
  border-radius: 99px;
  padding: 4px 14px;
  font-size: 13.5px;
}
@media (max-width: 640px) {
  .t15 .hero { grid-template-columns: 1fr; }
}

/* Template 16: Product */
.t16 {
  position: relative;
  overflow: hidden;
  background: #131313;
  color: #fff;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 44px 28px;
}
.t16::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 70% 35%, rgba(120, 40, 160, 0.35), transparent 55%),
    radial-gradient(ellipse at 15% 85%, rgba(20, 140, 120, 0.25), transparent 50%);
  pointer-events: none;
}
.t16 > * {
  position: relative;
  max-width: var(--w);
  margin-inline: auto;
}
.t16 .shapes {
  position: absolute;
  right: 22px;
  top: 26px;
  width: 190px;
  height: 170px;
  max-width: none;
}
.t16 .shapes i { position: absolute; display: block; }
.t16 .c1 { right: 20px; top: 0; width: 76px; height: 76px; border: 2px solid #6d3df2; border-radius: 50%; }
.t16 .c2 { left: 0; top: 62px; width: 56px; height: 56px; background: #ff4d6d; border-radius: 50%; }
.t16 .c3 { right: 0; top: 84px; width: 34px; height: 34px; background: #2bb5b0; border-radius: 50%; }
.t16 .c4 { right: 34px; top: 128px; width: 70px; height: 35px; border: 2px solid #e8267a; border-bottom: 0; border-radius: 70px 70px 0 0; }
.t16 .bdg {
  display: inline-block;
  background: #2a2a2a;
  color: #d4d4d8;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 4px 11px;
  border-radius: 4px;
  margin-bottom: 16px;
}
.t16 h1 {
  font-size: clamp(30px, 5.5vw, 46px);
  font-weight: 600;
  line-height: 1.1;
  margin: 0 0 14px;
  max-width: 18ch;
}
.t16 .bio { color: #a8a8a8; max-width: 52ch; margin: 0 0 22px; }
.t16 a.cb {
  display: inline-block;
  background: #fff;
  color: #111;
  padding: 9px 20px;
  border-radius: 6px;
  text-decoration: none;
  font-size: 14px;
  font-weight: 600;
}
.t16 section { padding: 32px 0 0; }
.t16 .pc {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  min-height: 160px;
  padding: 40px 16px 16px;
  border-radius: 12px;
  background: linear-gradient(160deg, var(--c), rgba(0, 0, 0, 0.72));
}
.t16 .pc .tg {
  position: absolute;
  top: 12px;
  left: 12px;
  background: rgba(0,0,0,0.45);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 4px;
  font-size: 10.5px;
  padding: 2px 8px;
}
.t16 .pc h3 { margin: 0 0 4px; font-size: 20px; }
.t16 .pc p { margin: 0; font-size: 13px; opacity: 0.9; }
.t16 .chips li {
  border: 1px solid #2bb5b0;
  color: #7ae0da;
  border-radius: 6px;
  padding: 4px 14px;
  font-size: 13.5px;
}
.t16 footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 40px;
  padding-top: 18px;
  border-top: 1px solid #2a2a2a;
  font-size: 13.5px;
  color: #9ca3af;
}
@media (max-width: 640px) {
  .t16 .shapes { display: none; }
}

/* ==========================================================================
   NEW TEMPLATES 17–24 (Bento, Academic CV, Brutalist, Swiss, DevOps, Aurora, Case Study, Executive)
   ========================================================================== */

/* Template 17: Bento Grid (Apple / Linear Modular Grid) */
.t17 {
  background: #090a0f;
  color: #f8fafc;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 36px 20px;
}
.t17 .bento-wrap {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 14px;
}
.t17 .bcard {
  background: #121521;
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 20px;
  padding: 22px;
  position: relative;
  overflow: hidden;
}
.t17 .b-hero {
  grid-column: span 8;
  background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.25), transparent 60%), #121521;
}
.t17 .b-avatar {
  grid-column: span 4;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  background: linear-gradient(160deg, #1b1736, #11131f);
}
.t17 .b-avatar .av {
  width: 96px;
  height: 96px;
  border-radius: 24px;
  object-fit: cover;
  border: 2px solid rgba(168, 85, 247, 0.5);
  margin-bottom: 10px;
  font-size: 34px;
  background: #6366f1;
  color: #fff;
}
.t17 .b-stat {
  grid-column: span 4;
}
.t17 .b-skills {
  grid-column: span 8;
}
.t17 .b-full {
  grid-column: span 12;
}
.t17 .b-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(52, 211, 153, 0.14);
  color: #34d399;
  border: 1px solid rgba(52, 211, 153, 0.3);
  border-radius: 99px;
  padding: 4px 12px;
  font-size: 12px;
  font-weight: 700;
  margin-bottom: 12px;
}
.t17 h1 {
  font-size: clamp(28px, 4.5vw, 44px);
  line-height: 1.05;
  margin: 0 0 8px;
  letter-spacing: -0.03em;
}
.t17 .role {
  color: #a5b4fc;
  font-weight: 600;
  font-size: 17px;
  margin: 0 0 12px;
}
.t17 .bio {
  color: #94a3b8;
  font-size: 14.5px;
  margin: 0;
}
.t17 h2 {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #818cf8;
  margin: 0 0 12px;
  font-weight: 700;
}
.t17 .stat-val {
  font-size: 20px;
  font-weight: 800;
  color: #fff;
  margin-bottom: 4px;
}
.t17 .stat-sub {
  font-size: 13px;
  color: #94a3b8;
}
.t17 .chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
.t17 .chips li {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 4px 11px;
  font-size: 13px;
  color: #e2e8f0;
}
.t17 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 12px;
}
.t17 .card {
  background: #181c2c;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 16px;
}
.t17 .card h3 { margin: 0 0 6px; font-size: 17px; }
.t17 .card p { margin: 0 0 8px; font-size: 13.5px; color: #94a3b8; }
.t17 .ct { display: flex; flex-wrap: wrap; gap: 14px; font-weight: 600; color: #a5b4fc; }
@media (max-width: 680px) {
  .t17 .b-hero, .t17 .b-avatar, .t17 .b-stat, .t17 .b-skills { grid-column: span 12; }
}

/* Template 18: Academic CV (Ivy-League Recruiter Hybrid) */
.t18 {
  background: #ffffff;
  color: #111827;
  font-family: Newsreader, Georgia, serif;
  padding: 44px 36px;
  font-size: 16px;
}
.t18 .cv-sheet {
  max-width: 820px;
  margin: 0 auto;
}
.t18 header {
  text-align: center;
  border-bottom: 2px solid #111827;
  padding-bottom: 16px;
  margin-bottom: 22px;
}
.t18 h1 {
  font-size: clamp(28px, 4.5vw, 38px);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin: 0 0 6px;
  font-weight: 600;
}
.t18 .role {
  font-size: 16.5px;
  font-style: italic;
  color: #374151;
  margin: 0 0 8px;
}
.t18 .ct-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  font-size: 13px;
  color: #1f2937;
}
.t18 h2 {
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  border-bottom: 1px solid #d1d5db;
  padding-bottom: 4px;
  margin: 22px 0 12px;
  color: #111827;
  font-weight: 800;
}
.t18 .cv-row {
  margin-bottom: 14px;
}
.t18 .cv-row-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
  font-weight: 600;
  font-size: 16.5px;
}
.t18 .cv-row-head span {
  font-size: 14px;
  color: #4b5563;
  font-style: italic;
}
.t18 .cv-row p {
  margin: 3px 0 0;
  color: #374151;
  font-size: 15px;
}

/* Template 19: Neo-Brutalist (Gumroad / Figma Bold Pop) */
.t19 {
  background: #fffdf5;
  color: #111111;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 40px 24px;
}
.t19 .brut-wrap {
  max-width: 860px;
  margin: 0 auto;
}
.t19 .brut-hero {
  background: #a3e635;
  border: 3px solid #111;
  box-shadow: 7px 7px 0 #111;
  padding: 28px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 20px;
  align-items: center;
  margin-bottom: 24px;
}
.t19 .brut-tag {
  display: inline-block;
  background: #111;
  color: #fff;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 800;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.t19 h1 {
  font-size: clamp(34px, 6vw, 56px);
  line-height: 0.96;
  margin: 0 0 10px;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.t19 .av {
  width: 110px;
  height: 110px;
  border: 3px solid #111;
  box-shadow: 5px 5px 0 #111;
  background: #fb923c;
  color: #111;
  font-size: 38px;
  object-fit: cover;
}
.t19 .links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 28px;
}
.t19 .links a {
  background: #fb923c;
  border: 3px solid #111;
  box-shadow: 4px 4px 0 #111;
  padding: 7px 14px;
  font-weight: 800;
  text-decoration: none;
  font-size: 13.5px;
}
.t19 h2 {
  font-size: 22px;
  font-weight: 800;
  text-transform: uppercase;
  margin: 28px 0 12px;
  display: inline-block;
  background: #fde047;
  border: 2px solid #111;
  padding: 2px 12px;
  box-shadow: 3px 3px 0 #111;
}
.t19 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}
.t19 .card {
  background: #ffffff;
  border: 3px solid #111;
  box-shadow: 6px 6px 0 #111;
  padding: 18px;
}
.t19 .card h3 { margin: 0 0 6px; font-size: 19px; font-weight: 800; }
.t19 .card p { margin: 0 0 8px; font-size: 14px; }
.t19 .chips { display: flex; flex-wrap: wrap; gap: 8px; }
.t19 .chips li {
  background: #fff;
  border: 2px solid #111;
  box-shadow: 3px 3px 0 #111;
  padding: 4px 12px;
  font-weight: 700;
  font-size: 13.5px;
}
@media (max-width: 600px) {
  .t19 .brut-hero { grid-template-columns: 1fr; }
}

/* Template 20: Swiss Grid (International Typographic Style) */
.t20 {
  background: #f4f4f0;
  color: #111111;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 36px 24px;
}
.t20 .sw-grid {
  max-width: 880px;
  margin: 0 auto;
  border-top: 4px solid #111;
  border-bottom: 4px solid #111;
}
.t20 .sw-head {
  display: grid;
  grid-template-columns: 2fr 1fr;
  border-bottom: 2px solid #111;
}
.t20 .sw-title {
  padding: 28px 24px 28px 0;
  border-right: 2px solid #111;
}
.t20 .sw-meta {
  padding: 28px 0 28px 24px;
  font-size: 13.5px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.t20 h1 {
  font-size: clamp(36px, 7vw, 68px);
  line-height: 0.92;
  letter-spacing: -0.04em;
  margin: 0 0 12px;
  font-weight: 800;
  text-transform: uppercase;
}
.t20 .sw-role {
  color: #ff2a00;
  font-weight: 800;
  font-size: 18px;
  text-transform: uppercase;
  margin: 0;
}
.t20 .sw-sec {
  display: grid;
  grid-template-columns: 200px 1fr;
  border-bottom: 1px solid #111;
  padding: 24px 0;
  gap: 24px;
}
.t20 .sw-sec:last-child { border-bottom: 0; }
.t20 .sw-label {
  font-size: 13px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #ff2a00;
}
.t20 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
.t20 .card {
  border-top: 2px solid #111;
  padding-top: 10px;
}
.t20 .card h3 { margin: 0 0 6px; font-size: 18px; }
.t20 .card p { margin: 0 0 8px; font-size: 14px; color: #333; }
.t20 .chips { display: flex; flex-wrap: wrap; gap: 8px; }
.t20 .chips li {
  border: 1.5px solid #111;
  padding: 3px 11px;
  font-size: 13px;
  font-weight: 700;
}
.t20 .ct { display: flex; flex-wrap: wrap; gap: 16px; font-weight: 700; }
@media (max-width: 640px) {
  .t20 .sw-head, .t20 .sw-sec { grid-template-columns: 1fr; }
  .t20 .sw-title { border-right: 0; padding-right: 0; border-bottom: 1px solid #111; }
  .t20 .sw-meta { padding-left: 0; }
}

/* Template 21: DevOps / GitHub Dark (Developer Profile & Repo Cards) */
.t21 {
  background: #0d1117;
  color: #c9d1d9;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 36px 22px;
}
.t21 .gh-layout {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 28px;
}
.t21 .gh-side .av {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  border: 2px solid #30363d;
  object-fit: cover;
  margin-bottom: 14px;
  background: #161b22;
  color: #58a6ff;
  font-size: 52px;
}
.t21 h1 {
  font-size: 26px;
  color: #f0f6fc;
  margin: 0 0 4px;
}
.t21 .gh-role {
  color: #8b949e;
  font-size: 15px;
  margin: 0 0 12px;
}
.t21 .gh-status {
  display: inline-block;
  background: rgba(35, 134, 54, 0.2);
  border: 1px solid #238636;
  color: #3fb950;
  border-radius: 99px;
  padding: 3px 12px;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 14px;
}
.t21 .gh-bio {
  font-size: 14px;
  color: #c9d1d9;
  margin: 0 0 16px;
}
.t21 .gh-meta {
  font-size: 13px;
  color: #8b949e;
  display: grid;
  gap: 6px;
}
.t21 .gh-meta a { color: #58a6ff; text-decoration: none; }
.t21 h2 {
  font-size: 15px;
  color: #f0f6fc;
  border-bottom: 1px solid #21262d;
  padding-bottom: 8px;
  margin: 24px 0 12px;
}
.t21 h2:first-child { margin-top: 0; }
.t21 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 12px;
}
.t21 .card {
  background: #161b22;
  border: 1px solid #30363d;
  border-radius: 8px;
  padding: 16px;
}
.t21 .card h3 {
  margin: 0 0 6px;
  font-size: 15.5px;
  color: #58a6ff;
}
.t21 .card p {
  margin: 0 0 10px;
  font-size: 13px;
  color: #8b949e;
}
.t21 .chips { display: flex; flex-wrap: wrap; gap: 6px; }
.t21 .chips li {
  background: rgba(56, 139, 253, 0.15);
  color: #58a6ff;
  border: 1px solid rgba(56, 139, 253, 0.3);
  border-radius: 99px;
  padding: 2px 10px;
  font-size: 12px;
  font-family: "JetBrains Mono", monospace;
}
@media (max-width: 680px) {
  .t21 .gh-layout { grid-template-columns: 1fr; }
}

/* Template 22: Aurora Glass (Deep Space Glassmorphism) */
.t22 {
  background:
    radial-gradient(circle at 15% 20%, rgba(16, 185, 129, 0.25), transparent 45%),
    radial-gradient(circle at 85% 25%, rgba(6, 182, 212, 0.25), transparent 45%),
    radial-gradient(circle at 50% 85%, rgba(139, 92, 246, 0.25), transparent 50%),
    #040814;
  color: #f1f5f9;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 44px 22px;
}
.t22 .au-wrap {
  max-width: 840px;
  margin: 0 auto;
}
.t22 .au-glass {
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 22px;
  padding: 32px;
  margin-bottom: 20px;
}
.t22 .au-head {
  display: flex;
  align-items: center;
  gap: 22px;
  flex-wrap: wrap;
}
.t22 .av {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #2dd4bf;
  background: #0f766e;
  color: #fff;
  font-size: 32px;
}
.t22 h1 {
  font-size: clamp(30px, 5vw, 46px);
  margin: 0 0 4px;
  letter-spacing: -0.02em;
}
.t22 .role {
  color: #2dd4bf;
  font-size: 17px;
  font-weight: 600;
  margin: 0 0 8px;
}
.t22 .links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
.t22 .links a {
  background: rgba(45, 212, 191, 0.14);
  border: 1px solid rgba(45, 212, 191, 0.35);
  color: #5eead4;
  padding: 6px 14px;
  border-radius: 99px;
  text-decoration: none;
  font-size: 13.5px;
  font-weight: 600;
}
.t22 h2 {
  font-size: 19px;
  color: #38bdf8;
  margin: 0 0 14px;
}
.t22 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}
.t22 .card {
  background: rgba(30, 41, 59, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 14px;
  padding: 16px;
}
.t22 .card h3 { margin: 0 0 6px; }
.t22 .card p { margin: 0 0 8px; font-size: 14px; color: #cbd5e1; }
.t22 .chips { display: flex; flex-wrap: wrap; gap: 8px; }
.t22 .chips li {
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.3);
  color: #bae6fd;
  border-radius: 99px;
  padding: 4px 13px;
  font-size: 13px;
}

/* Template 23: UX Case Study (Product & Design Showcase) */
.t23 {
  background: #faf8f5;
  color: #18181b;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
  padding: 48px 26px;
}
.t23 > * {
  max-width: 840px;
  margin-inline: auto;
}
.t23 .cs-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e4e4e7;
  margin-bottom: 36px;
}
.t23 .cs-status {
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
  border-radius: 99px;
  padding: 4px 12px;
  font-size: 12.5px;
  font-weight: 600;
}
.t23 h1 {
  font-family: Newsreader, Georgia, serif;
  font-size: clamp(34px, 6vw, 56px);
  font-weight: 400;
  line-height: 1.06;
  margin: 0 0 16px;
}
.t23 .bio {
  font-size: 18px;
  color: #52525b;
  max-width: 58ch;
  margin: 0 0 24px;
}
.t23 .cs-work {
  display: grid;
  gap: 18px;
  margin: 20px 0 36px;
}
.t23 .cs-card {
  background: #ffffff;
  border: 1px solid #e4e4e7;
  border-radius: 16px;
  padding: 24px;
  display: grid;
  grid-template-columns: 56px 1fr;
  gap: 18px;
  align-items: start;
}
.t23 .cs-num {
  font-family: Newsreader, Georgia, serif;
  font-size: 32px;
  color: #a1a1aa;
  line-height: 1;
}
.t23 .cs-card h3 { margin: 0 0 6px; font-size: 21px; }
.t23 .cs-card p { margin: 0 0 8px; color: #52525b; }
.t23 h2 {
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #71717a;
  margin: 32px auto 12px;
}
.t23 .chips { display: flex; flex-wrap: wrap; gap: 8px; }
.t23 .chips li {
  background: #f4f4f5;
  border: 1px solid #e4e4e7;
  border-radius: 8px;
  padding: 5px 13px;
  font-size: 13.5px;
}
.t23 .ct { display: flex; flex-wrap: wrap; gap: 16px; font-weight: 600; }

/* Template 24: Executive Split (2-Column Sidebar Pro Resume/Portfolio) */
.t24 {
  background: #f8fafc;
  color: #0f172a;
  font-family: "Bricolage Grotesque", system-ui, sans-serif;
}
.t24 .ex-grid {
  max-width: 900px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px 1fr;
  min-height: 760px;
  background: #ffffff;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
}
.t24 .ex-side {
  background: #0f172a;
  color: #f8fafc;
  padding: 36px 24px;
}
.t24 .ex-side .av {
  width: 104px;
  height: 104px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #38bdf8;
  margin-bottom: 14px;
  background: #0284c7;
  color: #fff;
  font-size: 36px;
}
.t24 .ex-side h1 {
  font-size: 26px;
  line-height: 1.1;
  margin: 0 0 6px;
}
.t24 .ex-side .role {
  color: #38bdf8;
  font-size: 14.5px;
  font-weight: 600;
  margin: 0 0 20px;
}
.t24 .ex-side h2 {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94a3b8;
  border-bottom: 1px solid #1e293b;
  padding-bottom: 6px;
  margin: 24px 0 10px;
}
.t24 .ex-side ul li {
  font-size: 13.5px;
  padding: 3px 0;
  color: #e2e8f0;
}
.t24 .ex-side a { color: #7dd3fc; text-decoration: none; }
.t24 .ex-main {
  padding: 36px 32px;
}
.t24 .ex-main h2 {
  font-size: 16px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #0284c7;
  border-bottom: 2px solid #e2e8f0;
  padding-bottom: 6px;
  margin: 26px 0 14px;
}
.t24 .ex-main h2:first-child { margin-top: 0; }
.t24 .grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
}
.t24 .card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 15px;
  background: #f8fafc;
}
.t24 .card h3 { margin: 0 0 6px; font-size: 16.5px; }
.t24 .card p { margin: 0 0 8px; font-size: 13.5px; color: #475569; }
@media (max-width: 680px) {
  .t24 .ex-grid { grid-template-columns: 1fr; }
}

/* ==========================================================================
   Template 25: 3D Lanyard
   ========================================================================== */
.t25{--bg:#f1efea;--ink:#17171a;--muted:#6d6b66;--line:#dcd8cf;--blue:#1d3fd1;
  --serif:'Instrument Serif',Georgia,serif;--sans:'Inter Tight',system-ui,sans-serif;--script:'Mrs Saint Delafield','Snell Roundhand',cursive;
  background:var(--bg);color:var(--ink);font-family:var(--sans);line-height:1.5;position:relative;overflow:hidden}
.t25 *{margin:0}
.t25 a{color:inherit;text-decoration:none}
.t25 nav{position:absolute;inset:0 0 auto 0;display:flex;justify-content:space-between;align-items:center;padding:24px clamp(20px,5vw,64px);z-index:20}
.t25 .logo{font-family:var(--serif);font-size:26px;letter-spacing:.14em;text-transform:uppercase}
.t25 nav .links{display:flex;gap:28px;font-size:12px;letter-spacing:.12em;text-transform:uppercase}
.t25 nav .links button{all:unset;cursor:pointer}
.t25 .hero{min-height:700px;display:grid;grid-template-columns:1.3fr 1fr;align-items:center;padding:120px clamp(20px,5vw,64px) 60px;position:relative}
.t25 .kicker{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);display:flex;align-items:center;gap:14px;margin-bottom:28px}
.t25 .kicker::before{content:"";width:36px;height:1px;background:var(--muted)}
.t25 h1{font-family:var(--serif);font-weight:400;font-size:clamp(44px,7vw,104px);line-height:.95;letter-spacing:-.02em;color:var(--ink)}
.t25 h1 em{font-style:italic}
.t25 h1 .script{font-family:var(--script);color:var(--blue);font-size:1.45em;line-height:.7;display:inline-block;transform:rotate(-4deg);margin:.1em 0}
.t25 .lede{max-width:420px;margin:32px 0;color:var(--muted);font-size:17px}
.t25 .cta{display:flex;align-items:center;gap:28px;flex-wrap:wrap}
.t25 .btn{display:inline-flex;align-items:center;gap:14px;background:var(--blue);color:#fff;border-radius:99px;padding:6px 6px 6px 24px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;transition:transform .2s;cursor:pointer}
.t25 .btn:hover{transform:translateY(-2px)}
.t25 .btn i{width:38px;height:38px;border-radius:50%;background:#fff;color:var(--blue);display:grid;place-items:center;font-style:normal}
.t25 .ghost{font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);cursor:pointer}
.t25 .badge-wrap{position:relative;height:640px;display:flex;justify-content:center}
.t25 .swing{position:absolute;top:-130px;left:50%;width:0;height:0;transform-origin:0 0;touch-action:none;cursor:grab}
.t25 .swing:active{cursor:grabbing}
.t25 .strap{position:absolute;left:-1px;top:0;width:2px;height:240px;background:linear-gradient(#cfd2d8,#aeb2ba)}
.t25 .clip{position:absolute;left:-9px;top:230px;width:18px;height:26px;border-radius:4px;background:#c5c8cf;border:1px solid #9a9ea8}
.t25 .badge{position:absolute;left:-125px;top:250px;width:250px;border-radius:18px;background:linear-gradient(160deg,#fff,#efede8);box-shadow:0 30px 50px -20px rgba(40,35,20,.35),0 0 0 1px rgba(0,0,0,.05);padding:14px;user-select:none;color:var(--ink)}
.t25 .badge .top{display:flex;justify-content:space-between;font-family:var(--serif);letter-spacing:.14em;font-size:15px;margin-bottom:8px;text-transform:uppercase}
.t25 .photo{height:215px;border-radius:12px;background:linear-gradient(180deg,#e8e3da,#d6cfc2);display:grid;place-items:center;overflow:hidden}
.t25 .photo .lp{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:0;display:block}
.t25 .photo .ini{width:100%;height:100%;display:grid;place-items:center;font-family:var(--serif);font-size:84px;color:#fff;background:none;border-radius:0}
.t25 .who{display:flex;justify-content:space-between;align-items:flex-end;margin-top:12px;gap:8px}
.t25 .who b{font-family:var(--serif);font-weight:400;font-size:26px;line-height:1}
.t25 .who small,.t25 .tiny{display:block;font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted)}
.t25 .qr{flex:none;width:44px;height:44px;background:conic-gradient(var(--ink) 25%,#0000 0 50%,var(--ink) 0 75%,#0000 0) 0 0/11px 11px,#fff;border:3px solid #fff;outline:1px solid var(--ink)}
.t25 .avail{margin-top:12px;display:inline-flex;align-items:center;gap:8px;font-size:9px;letter-spacing:.12em;text-transform:uppercase;border:1px solid var(--line);border-radius:99px;padding:4px 10px}
.t25 .avail::before{content:"";width:6px;height:6px;border-radius:50%;background:#2fa866}
.t25 section{padding:100px clamp(20px,5vw,64px)}
.t25 h2{font-family:var(--serif);font-weight:400;font-size:clamp(34px,5vw,60px);text-align:center;letter-spacing:-.01em;color:var(--ink)}
.t25 h2 em{font-style:italic}
.t25 .sub{text-align:center;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
.t25 .work{display:flex;gap:28px;overflow-x:auto;scroll-snap-type:x mandatory;padding:56px 8vw 40px;margin:0 calc(-1 * clamp(20px,5vw,64px));scrollbar-width:none}
.t25 .work::-webkit-scrollbar{display:none}
.t25 .proj{flex:0 0 min(78%,720px);min-height:340px;scroll-snap-align:center;border-radius:28px;padding:36px;display:flex;flex-direction:column;justify-content:space-between;gap:24px;position:relative;overflow:hidden;box-shadow:0 40px 60px -30px rgba(40,35,20,.35)}
.t25 .proj .big{position:absolute;right:-2%;bottom:-14%;font-family:var(--serif);font-size:clamp(100px,18vw,240px);opacity:.14;line-height:1;pointer-events:none;white-space:nowrap}
.t25 .proj .meta{font-size:11px;letter-spacing:.16em;text-transform:uppercase;opacity:.7}
.t25 .proj h3{font-family:var(--sans);font-weight:500;font-size:clamp(22px,3vw,32px);line-height:1.15;letter-spacing:-.02em;max-width:420px}
.t25 .proj .pd{font-size:14px;opacity:.8;max-width:460px;margin-top:10px;position:relative}
.t25 .proj .row{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;position:relative}
.t25 .proj .plinks{display:flex;gap:10px;flex-wrap:wrap;margin:0}
.t25 .proj .plink{display:inline-flex;align-items:center;gap:8px;font-size:12px;padding:6px 14px;border-radius:99px;background:var(--blue);color:#fff}
.t25 .p2 .plink{background:#fff;color:var(--blue)}
.t25 .p1{background:linear-gradient(135deg,#f4d9bf,#ecc3a1)}
.t25 .p2{background:linear-gradient(135deg,#1c3fd6,#4a6cf0);color:#fff}
.t25 .p3{background:linear-gradient(135deg,#dfe8d9,#c9d9c2)}
.t25 .steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;max-width:1100px;margin:56px auto 0}
.t25 .step{border-radius:20px;padding:28px 24px 32px;min-height:260px;display:flex;flex-direction:column;box-shadow:0 30px 40px -28px rgba(40,35,20,.3);transition:transform .35s}
.t25 .step:nth-child(odd){transform:rotate(-1.5deg)}
.t25 .step:nth-child(even){transform:rotate(1.5deg) translateY(14px)}
.t25 .step:hover{transform:rotate(0) translateY(-6px)}
.t25 .step h3{font-size:24px;font-weight:600;letter-spacing:-.02em;line-height:1.15}
.t25 .step h3 em{font-family:var(--serif);font-weight:400;display:block;font-size:20px;color:var(--muted)}
.t25 .step p{font-size:14px;color:var(--muted);margin:16px 0 auto}
.t25 .step .tags{margin-top:20px;font-size:11px;color:var(--muted)}
.t25 .s1{background:#e6ead8}.t25 .s2{background:#e9e5d3}.t25 .s3{background:#dfe3ee}.t25 .s4{background:#efdccf}
.t25 .chips{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:820px;margin:40px auto 0}
.t25 .chips li{border:1px solid var(--line);background:#faf9f6;border-radius:99px;padding:7px 16px;font-size:13px}
.t25 .cw{text-align:center;color:var(--muted);font-size:14px;max-width:700px;margin:24px auto 0}
.t25 .edu{text-align:center;margin-top:28px;font-size:14px;color:var(--muted)}
.t25 .edu strong{color:var(--ink);font-weight:600}
.t25 .contact{text-align:center;padding-bottom:70px}
.t25 .contact .badge-wrap{height:560px;margin-top:-30px}
.t25 .contact .badge{padding:22px 20px;text-align:left}
.t25 .line{display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--line);padding:9px 0;font-size:12.5px;cursor:pointer}
.t25 .line:first-of-type{margin-top:12px}
.t25 .line small{font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);flex:none}
.t25 .line span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.t25 .scan{display:flex;gap:14px;align-items:center;margin-top:14px}
.t25 .scan i{font-family:var(--serif);font-size:15px}
.t25 .contact h2{margin-top:-10px}
.t25 .contact h2 em{color:var(--blue)}
.t25 .contact .cp{max-width:440px;margin:16px auto 0;color:var(--muted)}
.t25 footer{text-align:center;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:var(--muted);padding:24px}
@media(max-width:860px){
  .t25 .hero{grid-template-columns:1fr;padding-top:100px}
  .t25 .badge-wrap{height:600px;order:-1;margin-bottom:-40px}
  .t25 nav .links{gap:18px}
}
@media(prefers-reduced-motion:reduce){.t25 *{transition:none!important}}
.pdf-safe .t25 .swing{transform:none!important}

/* ==========================================================================
   Template 26: 3D Tilt (dark chrome, tilted card belts)
   ========================================================================== */
.t26{--bg:#070709;--ink:#eef1f7;--mute:#9aa3b5;--line:rgba(255,255,255,.12);--glass:rgba(255,255,255,.05);
  --chrome:linear-gradient(180deg,#fff 0%,#c9d3e6 45%,#6f7a92 100%);--f:'Montserrat','Segoe UI',Arial,sans-serif;
  background:radial-gradient(40% 30% at 20% 8%,rgba(90,110,200,.2),transparent),radial-gradient(35% 30% at 85% 60%,rgba(160,80,200,.14),transparent),var(--bg);
  color:var(--ink);font-family:var(--f);line-height:1.6;position:relative;overflow:hidden;container-type:inline-size}
.t26 *{margin:0}
.t26 a{color:inherit;text-decoration:none}
.t26 .tnav{position:absolute;top:0;left:0;right:0;z-index:10;padding:22px clamp(20px,5vw,64px)}
.t26 .tnav ul{display:flex;justify-content:center;gap:clamp(14px,3vw,36px);flex-wrap:wrap;max-width:1100px;margin:auto}
.t26 .tnav button{all:unset;cursor:pointer;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);transition:.25s}
.t26 .tnav button:hover{color:#fff}
.t26 .big{font-weight:900;text-transform:uppercase;line-height:.98;letter-spacing:-.02em;background:var(--chrome);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 30px rgba(140,160,255,.25));text-align:center;overflow-wrap:anywhere}
.t26 h1.big{font-size:clamp(2.2rem,8vw,6.5rem);font-size:clamp(2.2rem,10cqw,6.5rem);animation:t26fade 1.2s ease both}
.t26 h2.big{font-size:clamp(2rem,7vw,5.5rem);font-size:clamp(2rem,8cqw,5.5rem)}
@keyframes t26fade{from{opacity:0;letter-spacing:.06em;filter:blur(10px)}}
.t26 section{position:relative;padding:90px clamp(20px,5vw,64px);max-width:1200px;margin:auto}
.t26 .lead{max-width:62ch;margin:1.6rem auto 0;color:var(--mute);text-align:center}
.t26 .hero{min-height:720px;display:flex;flex-direction:column;justify-content:center;align-items:center;padding:110px clamp(20px,5vw,64px) 150px;position:relative;overflow:hidden}
.t26 .me{width:clamp(160px,24cqw,300px);aspect-ratio:1;margin-top:-1.5rem;position:relative;z-index:2;animation:t26rise 1.4s cubic-bezier(.2,.8,.2,1) both .3s}
.t26 .me .mi{width:100%;height:100%;object-fit:cover;object-position:top;display:block;border-radius:0;-webkit-mask-image:radial-gradient(ellipse 48% 52% at 50% 50%,#000 60%,transparent 100%);mask-image:radial-gradient(ellipse 48% 52% at 50% 50%,#000 60%,transparent 100%)}
.t26 .me .ini{display:grid;place-items:center;font-weight:900;font-size:4.5rem;color:#fff;background:radial-gradient(circle,rgba(110,130,230,.55),transparent 65%)!important;border-radius:0}
.t26 .me::after{content:"";position:absolute;inset:-30%;z-index:-1;background:radial-gradient(circle,rgba(110,130,230,.35),transparent 60%);animation:t26pulse 5s ease-in-out infinite}
@keyframes t26rise{from{opacity:0;transform:translateY(80px) scale(.9)}}
@keyframes t26pulse{50%{opacity:.55;transform:scale(1.08)}}
.t26 .hero-foot{position:absolute;left:clamp(20px,5vw,64px);right:clamp(20px,5vw,64px);bottom:36px;display:flex;justify-content:space-between;align-items:flex-end;gap:1rem;z-index:3;flex-wrap:wrap}
.t26 .hero-foot p{font-size:.7rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;max-width:30ch;line-height:1.5}
.t26 .btns{display:flex;gap:.7rem;flex-wrap:wrap;justify-content:flex-end}
.t26 .btn{display:inline-block;padding:.8rem 1.4rem;border-radius:999px;border:1px solid var(--line);background:var(--glass);font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;transition:.3s;cursor:pointer}
.t26 .btn:hover{background:#fff;color:#07070a;transform:translateY(-3px);box-shadow:0 10px 30px rgba(140,160,255,.3);opacity:1}
.t26 .btn.p{background:#fff;color:#07070a}
.t26 .btn.p:hover{background:#cfd8ff}
.t26 .stage{perspective:1200px;overflow:hidden;margin:50px calc(-1 * clamp(20px,5vw,64px)) 0;height:clamp(300px,50cqw,560px);-webkit-mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent);mask-image:linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)}
.t26 .tilt{display:flex;flex-direction:column;gap:22px;transform:rotateX(48deg) rotateZ(-9deg) translateY(-10%) scale(1.05)}
.t26 .belt{display:flex;gap:22px;width:max-content;animation:t26belt 55s linear infinite}
.t26 .belt.r{animation-direction:reverse;margin-left:-120px}
.t26 .stage:hover .belt{animation-play-state:paused}
@keyframes t26belt{to{transform:translateX(-50%)}}
.t26 .card3{position:relative;flex:none;width:clamp(150px,19cqw,240px);aspect-ratio:.82;border-radius:16px;overflow:hidden;border:1px solid var(--line);box-shadow:0 24px 60px rgba(0,0,0,.6);transition:.5s;display:flex;flex-direction:column;justify-content:flex-end;padding:14px}
.t26 .card3 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top;display:block;border-radius:0}
.t26 .card3::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,rgba(5,5,10,.8))}
.t26 .card3 b{position:relative;z-index:1;font-weight:700;font-size:.85rem;line-height:1.25}
.t26 .card3 small{position:relative;z-index:1;font-size:.62rem;letter-spacing:.14em;text-transform:uppercase;opacity:.8;margin-bottom:4px}
.t26 .card3:hover{border-color:#9db4ff;box-shadow:0 24px 70px rgba(110,140,255,.45)}
.t26 .pills{display:flex;flex-wrap:wrap;gap:.8rem;justify-content:center;margin-top:2.6rem}
.t26 .pill{padding:.75rem 1.3rem;border-radius:999px;border:1px solid var(--line);background:var(--glass);font-weight:700;font-size:.88rem;display:flex;gap:.6rem;align-items:center;transition:.3s;cursor:default}
.t26 .pill i{font-style:normal;color:#9db4ff}
.t26 .pill:hover{transform:translateY(-6px) scale(1.04);border-color:#9db4ff;box-shadow:0 12px 34px rgba(120,140,255,.25)}
.t26 .list{margin-top:3.2rem;border-top:1px solid var(--line)}
.t26 .row{display:grid;grid-template-columns:clamp(70px,12cqw,140px) 1fr 1.2fr;gap:1.5rem;align-items:center;padding:1.8rem 1rem;border-bottom:1px solid var(--line);transition:.35s}
.t26 .row:hover{background:var(--glass);padding-left:2rem}
.t26 .num{font-size:clamp(2.2rem,6cqw,4.5rem);font-weight:900;line-height:1;color:transparent;-webkit-text-stroke:1.5px rgba(255,255,255,.55);transition:.35s}
.t26 .row:hover .num{color:#fff}
.t26 .row h3{font-size:1.1rem;display:flex;gap:.7rem;align-items:center}
.t26 .row h3 i,.t26 .ph small{font-style:normal;color:#9db4ff}
.t26 .rs{display:block;color:var(--mute);font-size:.78rem;margin-top:.2rem}
.t26 .row p,.t26 .pj p{color:var(--mute);font-size:.95rem}
.t26 .pj{margin-top:3.4rem}
.t26 .ph{display:flex;align-items:flex-end;gap:1.2rem;flex-wrap:wrap;margin-bottom:1.1rem}
.t26 .ph .num{font-size:clamp(2.2rem,5cqw,4rem)}
.t26 .ph small{display:block;font-weight:700;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase}
.t26 .ph h3{font-size:clamp(1.1rem,2.4cqw,1.6rem);text-transform:uppercase}
.t26 .shot{display:block;border-radius:18px;overflow:hidden;border:1px solid var(--line);aspect-ratio:16/7;position:relative;margin-bottom:1.1rem}
.t26 .shot .art{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1.7fr;gap:14px;padding:5%;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.t26 .shot:hover .art{transform:scale(1.07)}
.t26 .art b{border-radius:12px;background:rgba(255,255,255,.28)}
.t26 .art .win{grid-row:1/3;grid-column:2;border-radius:12px;background:rgba(10,10,20,.45);border:1px solid rgba(255,255,255,.3);padding:12px;display:grid;grid-template-rows:12px 1fr;gap:10px}
.t26 .win::before{content:"";width:46px;height:8px;background:radial-gradient(circle,#fff 3px,transparent 4px) 0 0/16px 8px;opacity:.7}
.t26 .win span{border-radius:8px;background:rgba(255,255,255,.14)}
.t26 .g1{background:linear-gradient(135deg,#f6a0c8,#e0405a)}
.t26 .g2{background:linear-gradient(135deg,#4f7cff,#7a3cff 60%,#1b2a8a)}
.t26 .g3{background:linear-gradient(135deg,#ffb36b,#e8527a 55%,#6a2c9a)}
.t26 .pj .plinks{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:1rem}
.t26 .pj .plink{display:inline-block;padding:.55rem 1.1rem;border-radius:999px;border:1px solid var(--line);background:var(--glass);font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#fff}
.t26 .contact{text-align:center}
.t26 .mail{display:block;margin:2.2rem 0 1.4rem;font-weight:700;font-size:clamp(1rem,2.4cqw,1.5rem);transition:.3s;overflow-wrap:anywhere}
.t26 .mail:hover{color:#9db4ff}
.t26 .soc{display:flex;gap:.8rem;justify-content:center;flex-wrap:wrap}
.t26 .soc a{padding:.6rem 1.2rem;border:1px solid var(--line);border-radius:999px;font-size:.78rem;font-weight:700;color:var(--mute);transition:.3s;cursor:pointer}
.t26 .soc a:hover{color:#fff;border-color:#fff;transform:translateY(-3px);opacity:1}
.t26 footer{border-top:1px solid var(--line);padding:2rem 5%;text-align:center;color:var(--mute);font-size:.8rem}
@container (max-width:820px){
  .t26 .row{grid-template-columns:70px 1fr}
  .t26 .row p{grid-column:1/-1}
  .t26 .hero{padding-bottom:210px}
  .t26 .hero-foot{flex-direction:column;align-items:flex-start}
  .t26 .btns{justify-content:flex-start}
}
@media(prefers-reduced-motion:reduce){.t26 *{animation:none!important;transition:none!important}}
.pdf-safe .t26 .big{background:none!important;-webkit-background-clip:initial!important;background-clip:initial!important;color:#fff!important;filter:none!important}
.pdf-safe .t26 .stage,.pdf-safe .t26 .me .mi{-webkit-mask-image:none!important;mask-image:none!important}
.pdf-safe .t26 .tilt{transform:none!important}
.pdf-safe .t26 .stage{height:auto!important}
.pdf-safe .t26 .belt{width:auto!important;flex-wrap:wrap;transform:none!important;margin-left:0!important}

/* ==========================================================================
   PDF-SAFE SANITIZATION RULES (Eliminates html2canvas layout/clipping bugs)
   ========================================================================== */
.pdf-safe, .pdf-safe * {
  animation: none !important;
  transition: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
.pdf-safe .t9 h1 {
  background: none !important;
  -webkit-background-clip: initial !important;
  background-clip: initial !important;
  color: #ffffff !important;
  text-shadow: 0 4px 20px rgba(232, 38, 122, 0.6);
}
.pdf-safe .t9 .blob {
  filter: none !important;
  opacity: 0.85;
}
.pdf-safe .t7 .ph,
.pdf-safe .t10 .ph {
  -webkit-mask-image: none !important;
  mask-image: none !important;
}
.pdf-safe .t14 .ph {
  mix-blend-mode: normal !important;
}
.pdf-safe .t7 .hero,
.pdf-safe .t9 .hero,
.pdf-safe .t10 .hero {
  min-height: 420px !important;
}
.pdf-safe .card,
.pdf-safe .bcard,
.pdf-safe .cs-card,
.pdf-safe .exp-item,
.pdf-safe .edu-box,
.pdf-safe .item,
.pdf-safe .pr,
.pdf-safe .cv-row,
.pdf-safe section,
.pdf-safe header,
.pdf-safe footer {
  break-inside: avoid;
  page-break-inside: avoid;
}
`;
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 7. ALL 16 PORTFOLIO TEMPLATES (Every template renders Photo, School, GPA,
 *    Experience, Coursework, Projects with Tags & Links, Skills, and Contact)
 * ---------------------------------------------------------------------------- */

/* Template 1: Clean */
Folio.registerTemplate({
  id: 1,
  name: 'Clean',
  swatch: '#0f766e',
  render: (d, h) =>
    `<div class="pv t1">
      <header>
        ${h.photo('av')}
        <h1>${h.displayName()}</h1>
        <p class="role">${h.esc(d.role)}</p>
        ${h.metaLine()}
        <p class="bio">${h.esc(d.bio)}</p>
        <div class="links">${h.contactLinks()}</div>
      </header>
      ${h.skillsSection()}
      ${h.projectsSection()}
      ${h.experienceSection()}
      ${d.school || d.gpa ? `<footer><strong>${h.esc(d.school)}</strong>${d.gpa ? ` • ${h.esc(d.gpa)}` : ''}</footer>` : ''}
    </div>`,
});

/* Template 2: Bold */
Folio.registerTemplate({
  id: 2,
  name: 'Bold',
  swatch: '#111418',
  render: (d, h) =>
    `<div class="pv t2">
      ${h.metaLine()}
      <h1>${h.displayName()}</h1>
      <p class="role">${h.esc(d.role)}</p>
      <p class="bio">${h.esc(d.bio)}</p>
      <div class="links">${h.contactLinks()}</div>
      ${h.projectList().length ? `<h2>Selected Work</h2>
        <ul class="rows">${h.projectList().map((p) => `<li>${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</li>`).join('')}</ul>` : ''}
      ${h.expList().length ? `<h2>Experience</h2>
        <ul class="rows">${h.expList().map((x) => `<li><h3>${h.esc(x.role)} — ${h.esc(x.org)}</h3><p>${x.period ? `<strong>${h.esc(x.period)}</strong> • ` : ''}${h.esc(x.desc)}</p></li>`).join('')}</ul>` : ''}
      ${h.skillList().length ? `<h2>Skills</h2><p class="sk">${h.skillList().map(h.esc).join(' • ')}</p>` : ''}
      ${h.courseworkList().length ? `<p class="cw-line"><strong>Coursework:</strong> ${h.courseworkList().map(h.esc).join(' • ')}</p>` : ''}
      ${d.school || d.gpa ? `<footer>${h.esc(d.school)}${d.gpa ? ` • ${h.esc(d.gpa)}` : ''}</footer>` : ''}
    </div>`,
});

/* Template 3: Notebook */
Folio.registerTemplate({
  id: 3,
  name: 'Notebook',
  swatch: '#c5d0bf',
  render: (d, h) =>
    `<div class="pv t3"><div class="wrap">
      <aside>
        <h1>${h.displayName()}</h1>
        <p class="role">${h.esc(d.role)}</p>
        ${h.metaLine()}
        <section>
          <h2>Contact</h2>
          <ul class="sk">
            ${d.email ? `<li><a href="mailto:${h.esc(d.email)}">${h.esc(d.email)}</a></li>` : ''}
            ${d.link ? `<li><a href="${h.esc(h.toUrl(d.link))}" target="_blank" rel="noopener noreferrer">${h.esc(d.link)}</a></li>` : ''}
            ${h.socialListItems()}
          </ul>
        </section>
        ${h.skillList().length ? `<section><h2>Skills</h2><ul class="sk">${h.skillList().map((s) => `<li>${h.esc(s)}</li>`).join('')}</ul></section>` : ''}
        ${h.courseworkList().length ? `<section><h2>Coursework</h2><ul class="sk">${h.courseworkList().map((c) => `<li>${h.esc(c)}</li>`).join('')}</ul></section>` : ''}
      </aside>
      <main>
        <section><h2>About</h2><p>${h.esc(d.bio)}</p></section>
        ${h.projectList().length ? `<section><h2>Projects</h2>${h.projectList().map((p) => `<div class="item">${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`).join('')}</section>` : ''}
        ${h.expList().length ? `<section><h2>Experience</h2>${h.expList().map((x) => `<div class="item"><h3>${h.esc(x.role)} — ${h.esc(x.org)}</h3><p><em>${h.esc(x.period)}</em> • ${h.esc(x.desc)}</p></div>`).join('')}</section>` : ''}
        ${d.school || d.gpa ? `<section><h2>Education</h2><p><strong>${h.esc(d.school)}</strong>${d.gpa ? `<br>${h.esc(d.gpa)}` : ''}</p></section>` : ''}
      </main>
    </div></div>`,
});



/* Template 8: Glow */
Folio.registerTemplate({
  id: 8,
  name: 'Glow',
  swatch: 'linear-gradient(135deg,#000 40%,#8b5cf6)',
  render: (d, h) =>
    `<div class="pv t8">
      <nav>
        <span class="lg">${h.firstName() || 'Your name'}</span>
        <div>
          <button class="nv on" type="button">Home</button>
          <button class="nv" type="button" ${h.scrollTo('pw')}>Projects</button>
          <button class="nv" type="button" ${h.scrollTo('pk')}>Skills</button>
          <button class="nv" type="button" ${h.scrollTo('pc')}>Contact</button>
        </div>
      </nav>
      <div class="hero">
        <span class="pill">${h.esc(d.status || 'Open to new opportunities')}</span>
        <h1>Hey! I’m <span>${h.firstName() || 'there'}</span></h1>
        <p class="role">${h.esc(d.role)}</p>
        <p class="bio">${h.esc(d.bio)}</p>
        <div class="bts">
          <button class="bt p" type="button" ${h.scrollTo('pw')}>View my work</button>
          <a class="bt o" ${h.mailtoAttr()}>Get in touch</a>
        </div>
      </div>
      ${h.allSections()}
    </div>`,
});



/* Template 10: Serif Dark */
Folio.registerTemplate({
  id: 10,
  name: 'Serif Dark',
  swatch: 'linear-gradient(135deg,#000 55%,#ef5350)',
  render: (d, h) =>
    `<div class="pv t10">
      <nav><b>${h.firstName() || 'Your name'}</b><span>${h.esc(d.email)}</span></nav>
      <div class="hero">
        <div class="lf">
          <h1>Hi,<br>I’m <span>${h.firstName() || 'there'}</span></h1>
          <p class="role">${h.esc(d.role)}</p>
          <a class="hire" ${h.mailtoAttr()}>Hire me</a>
          <div class="soc">${h.socials().map((x) => `<a href="${h.esc(x[1])}" target="_blank" rel="noopener noreferrer">${h.esc(x[0])}</a>`).join('')}</div>
        </div>
        ${h.photo('ph')}
        <div class="rt">
          <small>About me</small>
          <p class="b">${h.esc(d.bio)}</p>
          ${d.school ? `<p class="g">${h.esc(d.school)}${d.gpa ? ` • ${h.esc(d.gpa)}` : ''}</p>` : ''}
          ${h.resumeLink('Download CV', 'cv')}
        </div>
      </div>
      ${h.allSections()}
    </div>`,
});

/* Template 11: Editorial */
Folio.registerTemplate({
  id: 11,
  name: 'Editorial',
  swatch: 'linear-gradient(135deg,#fcfcfd 50%,#c9b8f5)',
  render: (d, h) =>
    `<div class="pv t11">
      <nav>
        <span class="lg">${h.esc(d.name) || 'Your name'}</span>
        <a class="tk" ${h.mailtoAttr()}>Let’s talk</a>
      </nav>
      <div class="hero">
        <div>
          <p class="hi">Hi, I’m ${h.esc(d.name) || 'there'}${d.status ? ` • ${h.esc(d.status)}` : ''}</p>
          <h1>${h.esc(d.role)}</h1>
          <p class="bio">${h.esc(d.bio)}</p>
          <div class="bts">
            <button class="bt d" type="button" ${h.scrollTo('pw')}>View my work</button>
            <button class="bt" type="button" ${h.scrollTo('pk')}>My skills</button>
          </div>
        </div>
        <div class="pw">${h.photo('ph')}</div>
      </div>
      ${h.skillsSection()}
      ${h.projectsSection()}
      ${h.experienceSection()}
      ${h.educationSection()}
      <div class="cta">
        <b>Let’s create something amazing together.</b>
        <a class="tk" ${h.mailtoAttr()}>Let’s work together</a>
      </div>
      ${h.contactSection()}
    </div>`,
});



/* Template 13: Studio */
Folio.registerTemplate({
  id: 13,
  name: 'Studio',
  swatch: 'linear-gradient(135deg,#eef0f8 55%,#ff1744)',
  render: (d, h) =>
    `<div class="pv t13"><div class="win">
      <nav>
        <b class="lg">${h.firstName() || 'Your name'}</b>
        <div>
          <button class="nv on" type="button">Home</button>
          <button class="nv" type="button" ${h.scrollTo('pw')}>Projects</button>
          <button class="nv" type="button" ${h.scrollTo('pk')}>Skills</button>
          <button class="nv" type="button" ${h.scrollTo('pc')}>Contact</button>
        </div>
      </nav>
      <div class="hero">
        <div class="tx">
          <p class="hl"><i></i>${h.esc(d.status || 'HELLO')}</p>
          <h1>I’m <span>${h.firstName() || 'there'}</span> ${h.restOfName()}</h1>
          <p class="bio">${h.esc(d.bio)}</p>
          ${d.resume
            ? h.resumeLink('Download CV', 'dl')
            : `<a class="dl" ${h.mailtoAttr()}>Get in touch</a>`}
          <div class="sc">${h.socials().map((s) => `<a href="${h.esc(s[1])}" target="_blank" rel="noopener noreferrer">${h.esc(s[0])}</a>`).join('')}</div>
        </div>
        <div class="pw">${h.photo('ph')}</div>
      </div>
      ${h.allSections()}
    </div></div>`,
});



/* Template 16: Product */
Folio.registerTemplate({
  id: 16,
  name: 'Product',
  cat: 'creative',
  swatch: 'linear-gradient(135deg,#131313 40%,#6d28d9,#0d9488)',
  render: (d, h) => {
    const palette = ['#6d28d9', '#0d9488', '#d97706', '#db2777', '#2563eb', '#16a34a'];
    const cards = h
      .projectList()
      .map(
        (p, i) =>
          `<div class="pc" style="--c:${palette[i % palette.length]}"><small class="tg">${h.esc(p.tag || `Project ${i + 1}`)}</small><h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`
      )
      .join('');
    return `<div class="pv t16">
      <div class="shapes"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="c4"></i></div>
      <header>
        <span class="bdg">${d.school ? h.esc(d.school) : 'Student Portfolio'}${d.gpa ? ` • ${h.esc(d.gpa)}` : ''}</span>
        <h1>Hi, I’m ${h.firstName() || 'there'}. 👋<br>${h.esc(d.role)}</h1>
        ${h.metaLine()}
        <p class="bio">${h.esc(d.bio)}</p>
        <a class="cb" ${h.mailtoAttr()}>Get in touch</a>
      </header>
      ${h.skillsSection()}
      ${cards ? `<section id="pw"><h2>Projects</h2><div class="grid">${cards}</div></section>` : ''}
      ${h.experienceSection()}
      <footer>
        <span>${h.esc(d.location || '')}</span>
        <div class="ct" id="pc">${h.contactLinks()}</div>
      </footer>
    </div>`;
  },
});


/* Template 18: Academic CV (NEW - Academic & Pro) */
Folio.registerTemplate({
  id: 18,
  name: 'Academic CV',
  cat: 'academic',
  swatch: 'linear-gradient(135deg,#ffffff 50%,#1f2937)',
  render: (d, h) =>
    `<div class="pv t18"><div class="cv-sheet">
      <header>
        <h1>${h.displayName()}</h1>
        <p class="role">${h.esc(d.role)}${d.location ? ` — ${h.esc(d.location)}` : ''}</p>
        <div class="ct-bar">${h.contactLinks()}</div>
      </header>
      ${d.bio ? `<section><h2>Profile Summary</h2><p style="margin:0">${h.esc(d.bio)}</p></section>` : ''}
      ${d.school || d.gpa ? `<section><h2>Education</h2>
        <div class="cv-row">
          <div class="cv-row-head"><strong>${h.esc(d.school)}</strong><span>${h.esc(d.gpa)}</span></div>
          ${h.courseworkList().length ? `<p><strong>Relevant Coursework:</strong> ${h.courseworkList().map(h.esc).join(', ')}</p>` : ''}
        </div>
      </section>` : ''}
      ${h.expList().length ? `<section><h2>Experience &amp; Leadership</h2>
        ${h.expList().map((x) => `<div class="cv-row"><div class="cv-row-head"><strong>${h.esc(x.role)} — ${h.esc(x.org)}</strong><span>${h.esc(x.period)}</span></div><p>${h.esc(x.desc)}</p></div>`).join('')}
      </section>` : ''}
      ${h.projectList().length ? `<section><h2>Selected Academic &amp; Technical Projects</h2>
        ${h.projectList().map((p) => `<div class="cv-row"><div class="cv-row-head"><strong>${h.esc(p.t)}</strong><span>${h.esc(p.tag)}</span></div><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`).join('')}
      </section>` : ''}
      ${h.skillList().length ? `<section><h2>Technical Skills</h2><p style="margin:0">${h.skillList().map(h.esc).join(' • ')}</p></section>` : ''}
    </div></div>`,
});



/* Template 20: Swiss Grid (NEW - Minimal & Clean) */
Folio.registerTemplate({
  id: 20,
  name: 'Swiss Grid',
  cat: 'minimal',
  swatch: 'linear-gradient(135deg,#f4f4f0 55%,#ff2a00)',
  render: (d, h) =>
    `<div class="pv t20"><div class="sw-grid">
      <div class="sw-head">
        <div class="sw-title">
          <h1>${h.displayName()}</h1>
          <p class="sw-role">${h.esc(d.role)}</p>
        </div>
        <div class="sw-meta">
          <div><strong>${h.esc(d.school)}</strong><br>${h.esc(d.gpa)}</div>
          <div style="margin-top:12px">${h.esc(d.location)}<br>${h.esc(d.status)}</div>
        </div>
      </div>
      <div class="sw-sec">
        <div class="sw-label">01 / Profile</div>
        <div><p style="margin:0;font-size:17px">${h.esc(d.bio)}</p></div>
      </div>
      ${h.projectList().length ? `<div class="sw-sec" id="pw">
        <div class="sw-label">02 / Selected Work</div>
        <div class="grid">${h.projectList().map((p) => `<div class="card">${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`).join('')}</div>
      </div>` : ''}
      ${h.expList().length ? `<div class="sw-sec" id="px">
        <div class="sw-label">03 / Experience</div>
        <div class="exp-list">${h.expList().map((x) => `<div class="exp-item"><div class="exp-head"><strong>${h.esc(x.role)}</strong><span>${h.esc(x.org)} • ${h.esc(x.period)}</span></div><p>${h.esc(x.desc)}</p></div>`).join('')}</div>
      </div>` : ''}
      <div class="sw-sec" id="pk">
        <div class="sw-label">04 / Capabilities</div>
        <div>
          <ul class="chips">${h.skillList().map((s) => `<li>${h.esc(s)}</li>`).join('')}</ul>
          ${h.courseworkList().length ? `<p class="cw-line"><strong>Coursework:</strong> ${h.courseworkList().map(h.esc).join(' • ')}</p>` : ''}
        </div>
      </div>
      <div class="sw-sec" id="pc">
        <div class="sw-label">05 / Contact</div>
        <div class="ct">${h.contactLinks()}</div>
      </div>
    </div></div>`,
});

/* Template 21: DevOps / GitHub Dark (NEW - Developer & Tech) */
Folio.registerTemplate({
  id: 21,
  name: 'GitHub Dark',
  cat: 'dev',
  swatch: 'linear-gradient(135deg,#0d1117 50%,#238636,#58a6ff)',
  render: (d, h) =>
    `<div class="pv t21"><div class="gh-layout">
      <aside class="gh-side">
        ${h.photo('av')}
        <h1>${h.displayName()}</h1>
        <p class="gh-role">${h.esc(d.role)}</p>
        ${d.status ? `<span class="gh-status">⚡ ${h.esc(d.status)}</span>` : ''}
        <p class="gh-bio">${h.esc(d.bio)}</p>
        <div class="gh-meta">
          ${d.school ? `<div>🎓 ${h.esc(d.school)}</div>` : ''}
          ${d.gpa ? `<div>🏆 ${h.esc(d.gpa)}</div>` : ''}
          ${d.location ? `<div>📍 ${h.esc(d.location)}</div>` : ''}
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:8px">${h.contactLinks()}</div>
        </div>
      </aside>
      <main>
        ${h.projectList().length ? `<h2>Pinned Repositories (${h.projectList().length})</h2>
          <div class="grid">${h.projectList().map((p) => `<div class="card"><h3>📦 ${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${p.tag ? `<small class="ptag">● ${h.esc(p.tag)}</small>` : ''}${h.projectLinks(p)}</div>`).join('')}</div>` : ''}
        ${h.skillList().length ? `<h2>Languages &amp; Tools</h2>
          <ul class="chips">${h.skillList().map((s) => `<li>${h.esc(s)}</li>`).join('')}</ul>` : ''}
        ${h.courseworkList().length ? `<p class="cw-line"><strong>CS Coursework:</strong> ${h.courseworkList().map(h.esc).join(' • ')}</p>` : ''}
        ${h.expList().length ? `<h2>Contribution &amp; Experience Activity</h2>
          <div class="exp-list">${h.expList().map((x) => `<div class="exp-item"><div class="exp-head"><strong>${h.esc(x.role)} @ ${h.esc(x.org)}</strong><span>${h.esc(x.period)}</span></div><p>${h.esc(x.desc)}</p></div>`).join('')}</div>` : ''}
      </main>
    </div></div>`,
});

/* Template 22: Aurora Glass (NEW - Creative & Bold) */
Folio.registerTemplate({
  id: 22,
  name: 'Aurora Glass',
  cat: 'creative',
  swatch: 'linear-gradient(135deg,#040814,#10b981,#06b6d4,#8b5cf6)',
  render: (d, h) =>
    `<div class="pv t22"><div class="au-wrap">
      <div class="au-glass">
        <div class="au-head">
          ${h.photo('av')}
          <div style="flex:1;min-width:200px">
            <h1>${h.displayName()}</h1>
            <p class="role">${h.esc(d.role)}</p>
            ${h.metaLine()}
          </div>
        </div>
        <p style="margin:16px 0 0;color:#e2e8f0;font-size:16px">${h.esc(d.bio)}</p>
        <div class="links">${h.contactLinks()}</div>
      </div>
      ${h.projectList().length ? `<div class="au-glass"><h2>Featured Projects</h2><div class="grid">${h.projectList().map((p) => `<div class="card">${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`).join('')}</div></div>` : ''}
      ${h.expList().length ? `<div class="au-glass"><h2>Experience &amp; Leadership</h2><div class="exp-list">${h.expList().map((x) => `<div class="exp-item"><div class="exp-head"><strong>${h.esc(x.role)}</strong><span>${h.esc(x.org)} • ${h.esc(x.period)}</span></div><p>${h.esc(x.desc)}</p></div>`).join('')}</div></div>` : ''}
      <div class="au-glass">
        <h2>Skills &amp; Academics</h2>
        <ul class="chips">${h.skillList().map((s) => `<li>${h.esc(s)}</li>`).join('')}</ul>
        ${h.courseworkList().length ? `<p class="cw-line"><strong>Coursework:</strong> ${h.courseworkList().map(h.esc).join(' • ')}</p>` : ''}
        ${d.school ? `<p class="cw-line"><strong>Education:</strong> ${h.esc(d.school)}${d.gpa ? ` (${h.esc(d.gpa)})` : ''}</p>` : ''}
      </div>
    </div></div>`,
});

/* Template 23: UX Case Study (NEW - Minimal & Clean) */
Folio.registerTemplate({
  id: 23,
  name: 'Case Study',
  cat: 'minimal',
  swatch: 'linear-gradient(135deg,#faf8f5 50%,#18181b)',
  render: (d, h) =>
    `<div class="pv t23">
      <div class="cs-top">
        <strong>${h.displayName()} — ${h.esc(d.location || 'Portfolio')}</strong>
        ${d.status ? `<span class="cs-status">${h.esc(d.status)}</span>` : ''}
      </div>
      <h1>${h.esc(d.role) || h.displayName()}</h1>
      <p class="bio">${h.esc(d.bio)}</p>
      <div class="ct" style="margin-bottom:32px">${h.contactLinks()}</div>
      ${h.projectList().length ? `<h2>Selected Case Studies &amp; Projects</h2>
        <div class="cs-work">${h.projectList().map((p, i) => `<div class="cs-card"><div class="cs-num">0${i + 1}</div><div>${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div></div>`).join('')}</div>` : ''}
      ${h.experienceSection()}
      ${h.skillsSection()}
      ${h.educationSection()}
    </div>`,
});

/* Template 24: Executive Split (NEW - Academic & Pro) */
Folio.registerTemplate({
  id: 24,
  name: 'Executive',
  cat: 'academic',
  swatch: 'linear-gradient(90deg,#0f172a 45%,#38bdf8 45%,#ffffff)',
  render: (d, h) =>
    `<div class="pv t24"><div class="ex-grid">
      <aside class="ex-side">
        ${h.photo('av')}
        <h1>${h.displayName()}</h1>
        <p class="role">${h.esc(d.role)}</p>
        ${d.status ? `<p style="font-size:12.5px;color:#38bdf8;margin:0 0 12px">● ${h.esc(d.status)}</p>` : ''}
        <h2>Contact</h2>
        <ul>
          ${d.location ? `<li>📍 ${h.esc(d.location)}</li>` : ''}
          ${d.email ? `<li><a href="mailto:${h.esc(d.email)}">${h.esc(d.email)}</a></li>` : ''}
          ${d.link ? `<li><a href="${h.esc(h.toUrl(d.link))}" target="_blank" rel="noopener noreferrer">${h.esc(d.link)}</a></li>` : ''}
          ${h.socialListItems()}
        </ul>
        ${d.school || d.gpa ? `<h2>Education</h2><ul><li><strong>${h.esc(d.school)}</strong></li>${d.gpa ? `<li>${h.esc(d.gpa)}</li>` : ''}</ul>` : ''}
        ${h.skillList().length ? `<h2>Core Skills</h2><ul>${h.skillList().map((s) => `<li>• ${h.esc(s)}</li>`).join('')}</ul>` : ''}
      </aside>
      <main class="ex-main">
        <h2>Executive Profile</h2>
        <p style="margin:0 0 18px;color:#334155">${h.esc(d.bio)}</p>
        ${h.projectList().length ? `<h2>Key Projects</h2><div class="grid">${h.projectList().map((p) => `<div class="card">${p.tag ? `<small class="ptag">${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3><p>${h.esc(p.d)}</p>${h.projectLinks(p)}</div>`).join('')}</div>` : ''}
        ${h.expList().length ? `<h2>Experience &amp; Leadership</h2><div class="exp-list">${h.expList().map((x) => `<div class="exp-item"><div class="exp-head"><strong>${h.esc(x.role)}</strong><span>${h.esc(x.org)} • ${h.esc(x.period)}</span></div><p>${h.esc(x.desc)}</p></div>`).join('')}</div>` : ''}
        ${h.courseworkList().length ? `<h2>Relevant Coursework</h2><p style="font-size:14px;color:#475569">${h.courseworkList().map(h.esc).join(' • ')}</p>` : ''}
      </main>
    </div></div>`,
});

/* ----------------------------------------------------------------------------
 * Lanyard physics (used by template 25). Self-contained so it can be embedded
 * verbatim into exported HTML files.
 * ---------------------------------------------------------------------------- */
function folioSwing(root) {
  (root || document).querySelectorAll('[data-swing]').forEach(function (el) {
    if (el.dataset.swingInit) return;
    el.dataset.swingInit = '1';
    var ang = 0, vel = 0, dragging = false, raf;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function apply() { el.style.transform = 'rotate(' + ang + 'deg)'; }
    function step() {
      if (!dragging) {
        vel += -ang * 0.012; vel *= 0.985; ang += vel; apply();
        if (Math.abs(ang) < 0.05 && Math.abs(vel) < 0.02) { ang = 0; vel = 0; apply(); return; }
      }
      raf = requestAnimationFrame(step);
    }
    function angleFrom(e) {
      var p = el.getBoundingClientRect();
      return Math.max(-35, Math.min(35, Math.atan2(-(e.clientX - p.left), e.clientY - p.top) * 180 / Math.PI));
    }
    el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button,[role="button"]')) return;
      dragging = true; el.setPointerCapture(e.pointerId); cancelAnimationFrame(raf); step();
    });
    el.addEventListener('pointermove', function (e) {
      if (dragging) { var a = angleFrom(e); vel = a - ang; ang = a; apply(); }
    });
    function end() { dragging = false; }
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    var now = Date.now();
    if (!reduce && !(window.__swingAt && now - window.__swingAt < 4000)) { ang = 14; step(); }
    window.__swingAt = now;
  });
}
window.Folio.folioSwing = folioSwing;
window.Folio.SWING_SRC = '(' + folioSwing.toString() + ')(document);';
(function () {
  var pending = false;
  new MutationObserver(function () {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () { pending = false; folioSwing(document); });
  }).observe(document.body, { childList: true, subtree: true });
  folioSwing(document);
})();

/* Template 25: 3D Lanyard */
Folio.registerTemplate({
  id: 25,
  name: '3D Lanyard',
  cat: 'creative',
  swatch: 'linear-gradient(135deg,#f1efea 50%,#1d3fd1 50%)',
  render: (d, h) => {
    const projs = h.projectList();
    const exps = h.expList();
    const skills = h.skillList();
    const cw = h.courseworkList();
    const first = h.firstName() || 'Your name';
    const bare = (u) => h.esc(String(u).replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''));
    const lines = [];
    if (d.email) lines.push(`<a class="line" href="mailto:${h.esc(d.email)}"><small>Email</small><span>${h.esc(d.email)}</span></a>`);
    if (d.link) lines.push(`<a class="line" href="${h.esc(h.toUrl(d.link))}" target="_blank" rel="noopener noreferrer"><small>Website</small><span>${bare(d.link)}</span></a>`);
    h.socials().forEach((s) => lines.push(`<a class="line" href="${h.esc(s[1])}" target="_blank" rel="noopener noreferrer"><small>${h.esc(s[0])}</small><span>${bare(s[1])}</span></a>`));
    if (d.resume) lines.push(`<a class="line" role="button" tabindex="0" onclick="dlResume()" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();dlResume()}"><small>Resume</small><span>Download PDF</span></a>`);
    const wrapH = Math.max(560, 470 + lines.length * 38);
    const meta = [d.location, d.status].filter((x) => x && x.trim()).map(h.esc).join(' · ');
    const stepCls = ['s1', 's2', 's3', 's4'];
    const projCls = ['p1', 'p2', 'p3'];
    return `<div class="pv t25">
      <nav>
        <span class="logo">${h.esc(first)}</span>
        <div class="links">
          ${projs.length ? `<button type="button" ${h.scrollTo('pw')}>Work</button>` : ''}
          ${exps.length ? `<button type="button" ${h.scrollTo('px')}>About</button>` : ''}
          <button type="button" ${h.scrollTo('pc')}>Contact</button>
        </div>
      </nav>
      <header class="hero">
        <div>
          <p class="kicker">${meta || 'Portfolio'}</p>
          <h1>Hello,<br><span class="script">I’m ${h.esc(first)}</span>${d.role ? `<br><em>${h.esc(d.role)}</em>` : ''}</h1>
          ${d.bio ? `<p class="lede">${h.esc(d.bio)}</p>` : ''}
          <div class="cta">
            <a class="btn" ${h.scrollTo('pc')}>Get in touch <i>→</i></a>
            ${projs.length ? `<a class="ghost" ${h.scrollTo('pw')}>See my work</a>` : ''}
          </div>
        </div>
        <div class="badge-wrap">
          <div class="swing" data-swing>
            <div class="strap"></div><div class="clip"></div>
            <div class="badge">
              <div class="top"><span>${h.esc(first)}</span><span>⌁</span></div>
              <div class="photo">${h.photo('lp')}</div>
              <div class="who">
                <div><b>${h.esc(first)}</b><small>${h.esc(d.role || 'Portfolio')}</small></div>
                <div class="qr" aria-hidden="true"></div>
              </div>
              ${d.status ? `<div class="avail">${h.esc(d.status)}</div>` : ''}
            </div>
          </div>
        </div>
      </header>
      ${projs.length ? `<section id="pw">
        <p class="sub">Case studies</p><h2>Selected <em>work</em></h2>
        <div class="work">${projs.map((p, i) => `<div class="proj ${projCls[i % 3]}">
          <div class="meta">${h.esc(p.tag || 'Project')} · 0${i + 1}</div>
          <div><h3>${h.esc(p.t)}</h3>${p.d ? `<p class="pd">${h.esc(p.d)}</p>` : ''}</div>
          <div class="row">${h.projectLinks(p) || '<span></span>'}</div>
          <span class="big">${h.esc((p.t || '').trim().split(/\s+/)[0] || '')}</span>
        </div>`).join('')}</div>
      </section>` : ''}
      ${exps.length ? `<section id="px">
        <p class="sub">Experience</p><h2>My <em>journey</em></h2>
        <div class="steps">${exps.map((x, i) => `<article class="step ${stepCls[i % 4]}">
          <h3>${h.esc(x.role)}<em>${h.esc(x.org)}</em></h3>
          ${x.desc ? `<p>${h.esc(x.desc)}</p>` : ''}
          ${x.period ? `<div class="tags">${h.esc(x.period)}</div>` : ''}
        </article>`).join('')}</div>
      </section>` : ''}
      ${skills.length || cw.length || d.school || d.gpa ? `<section id="pk">
        <p class="sub">Toolkit</p><h2>Skills &amp; <em>education</em></h2>
        ${skills.length ? `<ul class="chips">${skills.map((s) => `<li>${h.esc(s)}</li>`).join('')}</ul>` : ''}
        ${cw.length ? `<p class="cw">Coursework: ${cw.map(h.esc).join(' · ')}</p>` : ''}
        ${d.school || d.gpa ? `<p class="edu"><strong>${h.esc(d.school)}</strong>${d.gpa ? ` · ${h.esc(d.gpa)}` : ''}</p>` : ''}
      </section>` : ''}
      <section class="contact" id="pc">
        <div class="badge-wrap" style="height:${wrapH}px">
          <div class="swing" data-swing>
            <div class="strap"></div><div class="clip"></div>
            <div class="badge">
              <div class="top"><span>${h.esc(first)}</span><small class="tiny">Contact</small></div>
              ${lines.join('')}
              <div class="scan"><div class="qr" aria-hidden="true"></div><i>Scan to connect</i></div>
            </div>
          </div>
        </div>
        <h2>Let’s build something <em>beautiful.</em></h2>
        <p class="cp">I’m open to collaborations, ambitious ideas and creative partnerships.</p>
      </section>
      <footer>© ${new Date().getFullYear()} ${h.displayName()}</footer>
    </div>`;
  },
});

/* Template 26: 3D Tilt */
Folio.registerTemplate({
  id: 26,
  name: '3D Tilt',
  cat: 'creative',
  swatch: 'linear-gradient(135deg,#070709 50%,#6f8cff 50%)',
  render: (d, h) => {
    const projs = h.projectList();
    const exps = h.expList();
    const skills = h.skillList();
    const cw = h.courseworkList();
    const first = h.firstName() || 'Your name';
    const meta = [d.location, d.status].filter((x) => x && x.trim()).map(h.esc).join(' · ');
    const grads = ['g1', 'g2', 'g3'];
    const icons = ['&lt;/&gt;', '{ }', '◑', '✎', '✦', '◫'];
    // cards for the tilted belts: photo, projects, experience, skills (padded to 6+)
    let items = [];
    if (d.photo) items.push(`<figure class="card3"><img src="${h.esc(d.photo)}" alt="${h.esc(d.name || 'Profile photo')}"><b>${h.esc(first)}</b></figure>`);
    projs.forEach((p, i) => items.push(`<figure class="card3 ${grads[i % 3]}">${p.tag ? `<small>${h.esc(p.tag)}</small>` : ''}<b>${h.esc(p.t)}</b></figure>`));
    exps.forEach((x, i) => items.push(`<figure class="card3 ${grads[(i + 1) % 3]}"><small>${h.esc(x.org)}</small><b>${h.esc(x.role)}</b></figure>`));
    skills.forEach((s, i) => items.push(`<figure class="card3 ${grads[(i + 2) % 3]}"><b>${h.esc(s)}</b></figure>`));
    if (!items.length) items.push(`<figure class="card3 g1"><b>${h.esc(first)}</b></figure>`, `<figure class="card3 g2"><b>Portfolio</b></figure>`);
    const base = items.slice();
    while (items.length < 6) items = items.concat(base);
    const row1 = items.join('');
    const row2 = items.slice().reverse().join('');
    const mail = d.email ? h.esc(d.email) : '';
    const socialLinks = h.socials().map((s) => `<a href="${h.esc(s[1])}" target="_blank" rel="noopener noreferrer">${h.esc(s[0])}</a>`).join('')
      + (d.link ? `<a href="${h.esc(h.toUrl(d.link))}" target="_blank" rel="noopener noreferrer">Website</a>` : '')
      + h.resumeLink('Resume ↓');
    return `<div class="pv t26">
      <nav class="tnav"><ul>
        <li><button type="button" ${h.scrollTo('pa')}>About</button></li>
        ${skills.length || cw.length ? `<li><button type="button" ${h.scrollTo('pk')}>Skills</button></li>` : ''}
        ${exps.length ? `<li><button type="button" ${h.scrollTo('px')}>Experience</button></li>` : ''}
        ${projs.length ? `<li><button type="button" ${h.scrollTo('pw')}>Projects</button></li>` : ''}
        <li><button type="button" ${h.scrollTo('pc')}>Contact</button></li>
      </ul></nav>
      <header class="hero">
        <h1 class="big">Hi, I’m ${h.esc(first)}</h1>
        <div class="me">${h.photo('mi')}</div>
        <div class="hero-foot">
          <p>${h.esc(d.role || 'Portfolio')}${meta ? `<br>${meta}` : ''}</p>
          <div class="btns">
            ${projs.length ? `<a class="btn" ${h.scrollTo('pw')}>View Projects</a>` : ''}
            <a class="btn p" ${h.scrollTo('pc')}>Contact Me</a>
          </div>
        </div>
      </header>
      <section id="pa">
        <h2 class="big">About Me</h2>
        ${d.bio ? `<p class="lead">${h.esc(d.bio)}</p>` : ''}
        ${d.school || d.gpa ? `<p class="lead" style="margin-top:1rem;color:#fff"><strong>${h.esc(d.school)}</strong>${d.gpa ? ` · ${h.esc(d.gpa)}` : ''}</p>` : ''}
        <div class="stage" aria-hidden="true"><div class="tilt">
          <div class="belt">${row1}${row1}</div>
          <div class="belt r">${row2}${row2}</div>
        </div></div>
      </section>
      ${skills.length || cw.length ? `<section id="pk">
        <h2 class="big">Skills</h2>
        <div class="pills">${skills.map((s, i) => `<span class="pill"><i>${icons[i % icons.length]}</i>${h.esc(s)}</span>`).join('')}${cw.map((c) => `<span class="pill"><i>✦</i>${h.esc(c)}</span>`).join('')}</div>
      </section>` : ''}
      ${exps.length ? `<section id="px">
        <h2 class="big">Experience</h2>
        <div class="list">${exps.map((x, i) => `<article class="row"><span class="num">${String(i + 1).padStart(2, '0')}</span>
          <div><h3><i>${icons[i % icons.length]}</i>${h.esc(x.role)}</h3><span class="rs">${h.esc(x.org)}${x.period ? ` · ${h.esc(x.period)}` : ''}</span></div>
          <p>${h.esc(x.desc)}</p></article>`).join('')}</div>
      </section>` : ''}
      ${projs.length ? `<section id="pw">
        <h2 class="big">Selected Projects</h2>
        ${projs.map((p, i) => `<article class="pj">
          <div class="ph"><span class="num">${String(i + 1).padStart(2, '0')}</span><div>${p.tag ? `<small>${h.esc(p.tag)}</small>` : ''}<h3>${h.esc(p.t)}</h3></div></div>
          <div class="shot"><div class="art ${grads[i % 3]}"><b></b><div class="win"><span></span></div><b></b></div></div>
          ${p.d ? `<p>${h.esc(p.d)}</p>` : ''}
          ${h.projectLinks(p)}
        </article>`).join('')}
      </section>` : ''}
      <section class="contact" id="pc">
        <h2 class="big">Let’s build something amazing</h2>
        <p class="lead">Have an idea, project, or opportunity in mind? Let’s connect and create something meaningful together.</p>
        ${mail ? `<div style="margin-top:2rem"><a class="btn p" href="mailto:${mail}">Get in Touch</a></div><a class="mail" href="mailto:${mail}">${mail}</a>` : ''}
        <div class="soc" style="margin-top:1.4rem">${socialLinks}</div>
      </section>
      <footer><p>© ${new Date().getFullYear()} ${h.displayName()}. All rights reserved.</p></footer>
    </div>`;
  },
});

/* Assign categories to original templates 1–16 so category filter works across all 24 */
(function (Folio) {
  const catMap = {
    1: 'minimal', 2: 'creative', 3: 'academic', 4: 'dev',
    5: 'creative', 6: 'dev', 7: 'creative', 8: 'dev',
    9: 'creative', 10: 'academic', 11: 'minimal', 12: 'dev',
    13: 'minimal', 14: 'dev', 15: 'creative', 16: 'minimal',
  };
  Folio.getTemplates().forEach((t) => {
    if (!t.cat) t.cat = catMap[t.id] || 'minimal';
  });
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 8. LOCAL STORAGE & QUOTA HANDLING
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const USERS_KEY = 'folio-users';
  const SESSION_KEY = 'folio-session';
  const DEMO_DATA_KEY = 'folio-demo-data-v2';
  const THEME_KEY = 'folio-theme';

  function readUsers() {
    try {
      return JSON.parse(localStorage.getItem(USERS_KEY) || '{}');
    } catch (err) {
      return {};
    }
  }

  function writeUsers(users) {
    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      return true;
    } catch (err) {
      return false;
    }
  }

  /** Returns true if saved, false if localStorage quota was exceeded */
  function saveUserData(email, data) {
    if (!email) {
      try {
        localStorage.setItem(DEMO_DATA_KEY, JSON.stringify(data));
        return true;
      } catch (err) {
        return false;
      }
    }
    const users = readUsers();
    if (users[email]) {
      users[email].data = data;
      return writeUsers(users);
    }
    return true;
  }

  function readDemoData() {
    try {
      const raw = localStorage.getItem(DEMO_DATA_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function getSession() {
    try { return localStorage.getItem(SESSION_KEY); } catch (err) { return null; }
  }

  function setSession(email) {
    try { localStorage.setItem(SESSION_KEY, email); } catch (err) { /* ignore */ }
  }

  function clearSession() {
    try { localStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
  }

  function getTheme() {
    try { return localStorage.getItem(THEME_KEY) || 'apple'; } catch (err) { return 'apple'; }
  }

  function setTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (err) { /* ignore */ }
  }

  Folio.storage = {
    readUsers, writeUsers, saveUserData, readDemoData,
    getSession, setSession, clearSession, getTheme, setTheme,
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 9. AUTHENTICATION & USER MANAGEMENT (Sign Up / Log In / Roles / Admin API)
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;
  const MIN_PASSWORD_LENGTH = 6;
  const ROLES = ['user', 'admin'];

  /** The old public demo admin (admin@demo.com / admin123) is removed on first run */
  const LEGACY_DEMO_EMAIL = 'admin@demo.com';
  const LEGACY_DEMO_PASSWORD = 'admin123';

  async function hashPassword(password, salt) {
    try {
      const bytes = await crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(salt + password)
      );
      return Array.from(new Uint8Array(bytes), (b) =>
        b.toString(16).padStart(2, '0')
      ).join('');
    } catch (err) {
      return btoa(unescape(encodeURIComponent(salt + password)));
    }
  }

  const fail = (error) => ({ ok: false, error });
  const nowIso = () => new Date().toISOString();
  const cleanEmail = (e) => (e || '').trim().toLowerCase();
  const newSalt = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

  function validateCredentials(email, password) {
    if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.';
    if (password.length < MIN_PASSWORD_LENGTH)
      return 'Use a password with at least 6 characters.';
    return null;
  }

  /** Builds a full user record (credentials + role + starter portfolio) */
  async function makeRecord({ name, email, password, role }) {
    const salt = newSalt();
    const data = role === 'admin'
      ? Object.assign(Folio.createSamplePortfolio('cs'), {
          name,
          email,
          photo: Folio.generateSvgAvatar(name, 0),
          resume: Folio.createSamplePdfResume(name),
        })
      : Object.assign(Folio.createBlankPortfolio(), { name, email });
    return {
      s: salt,
      h: await hashPassword(password, salt),
      role: ROLES.includes(role) ? role : 'user',
      status: 'active',
      createdAt: nowIso(),
      lastLogin: null,
      data,
    };
  }

  const RETIRE_KEY = 'folio-demo-admin-retired';

  /** Removes the old public demo admin if it still has its default password */
  async function retireDemoAdmin() {
    let done = false;
    try { done = !!localStorage.getItem(RETIRE_KEY); } catch (err) { /* ignore */ }
    if (done) return;
    const users = Folio.storage.readUsers();
    const legacy = users[LEGACY_DEMO_EMAIL];
    if (legacy && legacy.role === 'admin' &&
        legacy.h === (await hashPassword(LEGACY_DEMO_PASSWORD, legacy.s))) {
      delete users[LEGACY_DEMO_EMAIL];
      Folio.storage.writeUsers(users);
    }
    try { localStorage.setItem(RETIRE_KEY, '1'); } catch (err) { /* ignore */ }
  }

  /** Owner admin: stored only as a salted hash (no plaintext password in the code) */
  const OWNER_ADMIN = Object.freeze({
    name: 'Aaryan Giri',
    email: 'aaryangiri24@gmail.com',
    s: 'own7q2xv9k',
    h: 'ec4f7b86df7f15501deb22adbd238fbea1f434ee5b238f1f3c74a6e8ec2bb2c8',
  });
  const OWNER_KEY = 'folio-owner-seeded';

  /** Seeds the owner admin once; afterwards they can change email/password in My Account */
  function ensureOwnerAdmin() {
    let seeded = false;
    try { seeded = !!localStorage.getItem(OWNER_KEY); } catch (err) { /* ignore */ }
    if (seeded) return;
    const users = Folio.storage.readUsers();
    if (!users[OWNER_ADMIN.email]) {
      users[OWNER_ADMIN.email] = {
        s: OWNER_ADMIN.s,
        h: OWNER_ADMIN.h,
        role: 'admin',
        status: 'active',
        builtin: true,
        createdAt: nowIso(),
        lastLogin: null,
        data: Object.assign(Folio.createSamplePortfolio('cs'), {
          name: OWNER_ADMIN.name,
          email: OWNER_ADMIN.email,
          photo: Folio.generateSvgAvatar(OWNER_ADMIN.name, 0),
          resume: Folio.createSamplePdfResume(OWNER_ADMIN.name),
        }),
      };
      Folio.storage.writeUsers(users);
    }
    try { localStorage.setItem(OWNER_KEY, '1'); } catch (err) { /* ignore */ }
  }

  const getUser = (email) => Folio.storage.readUsers()[cleanEmail(email)] || null;
  const roleOf = (email) => (getUser(email) || {}).role || 'user';
  const isAdmin = (email) => roleOf(email) === 'admin';
  const isProtected = (email) => !!(getUser(email) || {}).builtin;

  /* ---- Public sign up / log in ---- */
  async function signUp({ name, email, password }) {
    email = cleanEmail(email);
    name = (name || '').trim();

    const problem = validateCredentials(email, password);
    if (problem) return fail(problem);
    if (!name) return fail('Enter your full name.');

    const users = Folio.storage.readUsers();
    if (users[email])
      return fail('This email already has an account. Log in instead.');

    users[email] = await makeRecord({ name, email, password, role: 'user' });
    if (!Folio.storage.writeUsers(users))
      return fail('Your browser blocked saving the account.');

    return { ok: true, email, role: 'user' };
  }

  async function logIn({ email, password }) {
    email = cleanEmail(email);

    const problem = validateCredentials(email, password);
    if (problem) return fail(problem);

    const users = Folio.storage.readUsers();
    const user = users[email];
    if (!user || user.h !== (await hashPassword(password, user.s)))
      return fail('Email or password is incorrect.');
    if (user.status === 'suspended')
      return fail('This account is suspended. Please contact an admin.');

    user.lastLogin = nowIso();
    Folio.storage.writeUsers(users);
    return { ok: true, email, role: user.role || 'user' };
  }

  function logOut() {
    Folio.state.userEmail = null;
    Folio.storage.clearSession();
  }

  /* ---- Admin-only API (every call re-checks the caller's role) ---- */
  function requireAdmin() {
    const me = Folio.state.userEmail;
    const u = me && getUser(me);
    if (!u || u.role !== 'admin' || u.status === 'suspended')
      return fail('Admin access required.');
    return null;
  }

  function listUsers() {
    if (requireAdmin()) return [];
    const users = Folio.storage.readUsers();
    return Object.keys(users).map((email) => {
      const u = users[email];
      const d = u.data || {};
      return {
        email,
        name: d.name || email,
        role: u.role || 'user',
        status: u.status || 'active',
        createdAt: u.createdAt || null,
        lastLogin: u.lastLogin || null,
        protected: isProtected(email),
        template: d.tpl,
      };
    });
  }

  async function createUser({ name, email, password, role }) {
    const denied = requireAdmin();
    if (denied) return denied;
    email = cleanEmail(email);
    name = (name || '').trim();
    const problem = validateCredentials(email, password || '');
    if (problem) return fail(problem);
    if (!name) return fail('Enter the user’s full name.');
    const users = Folio.storage.readUsers();
    if (users[email]) return fail('A user with this email already exists.');
    users[email] = await makeRecord({ name, email, password, role });
    if (!Folio.storage.writeUsers(users)) return fail('Browser storage is full.');
    return { ok: true };
  }

  function guardTarget(email, { allowSelf } = {}) {
    const denied = requireAdmin();
    if (denied) return denied;
    email = cleanEmail(email);
    if (!getUser(email)) return fail('User not found.');
    if (isProtected(email) && !(allowSelf && email === Folio.state.userEmail))
      return fail('The built-in admin account is protected.');
    if (!allowSelf && email === Folio.state.userEmail)
      return fail('You can’t do that to your own account.');
    return null;
  }

  function mutate(email, fn) {
    email = cleanEmail(email);
    const users = Folio.storage.readUsers();
    fn(users, email);
    return Folio.storage.writeUsers(users) ? { ok: true } : fail('Browser storage is full.');
  }

  function setRole(email, role) {
    const denied = guardTarget(email);
    if (denied) return denied;
    if (!ROLES.includes(role)) return fail('Unknown role.');
    return mutate(email, (users, e) => { users[e].role = role; });
  }

  function setStatus(email, status) {
    const denied = guardTarget(email);
    if (denied) return denied;
    if (!['active', 'suspended'].includes(status)) return fail('Unknown status.');
    return mutate(email, (users, e) => { users[e].status = status; });
  }

  async function resetPassword(email, newPassword) {
    const denied = guardTarget(email, { allowSelf: true });
    if (denied) return denied;
    if ((newPassword || '').length < MIN_PASSWORD_LENGTH)
      return fail('Use a password with at least 6 characters.');
    const salt = newSalt();
    const h = await hashPassword(newPassword, salt);
    return mutate(email, (users, e) => { users[e].s = salt; users[e].h = h; });
  }

  function deleteUser(email) {
    const denied = guardTarget(email);
    if (denied) return denied;
    return mutate(email, (users, e) => { delete users[e]; });
  }

  /** Lets the signed-in user change their own email and/or password (needs current password) */
  async function updateOwnCredentials({ currentPassword, newEmail, newPassword }) {
    const me = Folio.state.userEmail;
    const users = Folio.storage.readUsers();
    const u = me && users[me];
    if (!u) return fail('You need to be signed in.');
    if (u.h !== (await hashPassword(currentPassword || '', u.s)))
      return fail('Current password is incorrect.');

    const email = cleanEmail(newEmail) || me;
    if (!EMAIL_PATTERN.test(email)) return fail('Enter a valid email address.');
    if (email !== me && users[email]) return fail('That email is already used by another account.');
    if (newPassword && newPassword.length < MIN_PASSWORD_LENGTH)
      return fail('Use a new password with at least 6 characters.');
    if (email === me && !newPassword) return fail('Change your email or enter a new password first.');

    if (newPassword) {
      u.s = newSalt();
      u.h = await hashPassword(newPassword, u.s);
    }
    if (email !== me) {
      delete users[me];
      if (u.data && cleanEmail(u.data.email) === me) u.data.email = email;
      users[email] = u;
    }
    if (!Folio.storage.writeUsers(users)) return fail('Browser storage is full.');
    if (email !== me) {
      Folio.state.userEmail = email;
      Folio.storage.setSession(email);
    }
    return { ok: true, email };
  }

  function getPortfolio(email) {
    if (requireAdmin()) return null;
    const u = getUser(email);
    return u ? Object.assign(Folio.createBlankPortfolio(), u.data || {}) : null;
  }

  Folio.auth = {
    ready: retireDemoAdmin().then(ensureOwnerAdmin).catch(() => {}),
    signUp, logIn, logOut,
    isAdmin, getUser, isProtected, updateOwnCredentials,
    listUsers, createUser, setRole, setStatus, resetPassword, deleteUser, getPortfolio,
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 10. PHOTO RESIZER & RESUME ATTACHMENT HANDLER
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const MAX_SIDE = 700;
  const JPEG_QUALITY = 0.82;

  function resize(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', JPEG_QUALITY));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  Folio.photo = { resize };
})(window.Folio);

(function (Folio) {
  'use strict';

  const MAX_BYTES = 1024 * 1024;
  const ALLOWED = /\.(pdf|docx)$/i;

  function validate(file) {
    if (!ALLOWED.test(file.name)) return 'Upload a PDF or Word (.docx) file.';
    if (file.size > MAX_BYTES) return 'That file is over 1 MB. Upload a smaller one.';
    return null;
  }

  function read(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => resolve({ name: file.name, data: reader.result });
      reader.readAsDataURL(file);
    });
  }

  function download() {
    const resume = Folio.state.data.resume;
    if (!resume) return;
    const link = document.createElement('a');
    link.href = resume.data;
    link.download = resume.name || 'Resume.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  const safeJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

  function exportScript(resume) {
    if (!resume) return '';
    return (
      '<script>function dlResume(){var a=document.createElement("a");' +
      'a.href=' + safeJson(resume.data) + ';' +
      'a.download=' + safeJson(resume.name) + ';' +
      'document.body.appendChild(a);a.click();a.remove()}<\/script>'
    );
  }

  Folio.resume = { MAX_BYTES, validate, read, download, exportScript };
  window.dlResume = download;
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 11. STANDALONE HTML, ROCK-SOLID PDF & JSON EXPORT BUILDER
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  Folio.buildExportDocument = function (data) {
    return [
      '<!doctype html>',
      '<html lang="en"><head>',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      `<title>${Folio.esc(data.name || 'My')} – Portfolio</title>`,
      `<link href="${Folio.FONTS_URL}" rel="stylesheet">`,
      `<style>body{margin:0}${Folio.TEMPLATE_CSS}</style>`,
      '</head><body>',
      Folio.renderPortfolio(data),
      Folio.resume.exportScript(data.resume),
      Number(data.tpl) === 25 ? '<script>' + Folio.SWING_SRC + '<\/script>' : '',
      '</body></html>',
    ].join('\n');
  };

  Folio.downloadFile = function (filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  /**
   * Fixed, Rock-Solid PDF Generator (`Folio.exportPortfolioPdf` & `Folio.exportPdf`)
   * Fixes all html2canvas / html2pdf layout issues:
   *  1. Mounts the 900px clone at (top:0, left:0) underneath the loading overlay while
   *     temporarily resetting scroll to (0,0) so html2canvas never clips or offsets!
   *  2. Applies `.pdf-safe` class to sanitize `background-clip:text`, `-webkit-mask-image`,
   *     and `mix-blend-mode` so headings and photos never turn invisible or black.
   *  3. Supports both `seamless` (single continuous page — zero cut-off cards) and
   *     `a4` (multi-page A4 with full template background fill on every page).
   */
  Folio.exportPortfolioPdf = async function (data, mode) {
    const livePv = document.querySelector('#out .pv');
    if (!livePv) return false;

    const pdfMode = mode || (document.getElementById('pdfMode') && document.getElementById('pdfMode').value) || 'seamless';
    const cleanName = (data.name || 'Portfolio')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_|_$/g, '') || 'Portfolio';
    const filename = `${cleanName}_Portfolio.pdf`;

    if (typeof window.html2pdf !== 'function') {
      window.print();
      return filename;
    }

    const darkTemplates = [2, 4, 6, 7, 8, 9, 10, 14, 15, 16, 17, 21, 22];
    const computedBg = window.getComputedStyle(livePv).backgroundColor;
    const isTransparent = !computedBg || computedBg === 'rgba(0, 0, 0, 0)' || computedBg === 'transparent';
    const fallbackBg = darkTemplates.includes(Number(data.tpl)) ? '#0b0f17' : '#ffffff';
    const bgColor = isTransparent ? fallbackBg : computedBg;

    const overlay = document.getElementById('pdfOverlay');
    if (overlay) overlay.hidden = false;

    const savedScrollX = window.scrollX;
    const savedScrollY = window.scrollY;
    window.scrollTo(0, 0);

    // Mount at (0,0) right below the overlay so html2canvas captures exact bounds
    const stage = document.createElement('div');
    stage.style.cssText =
      `position:fixed;top:0;left:0;width:900px;z-index:9998;background:${bgColor};margin:0;padding:0;overflow:hidden;`;

    const clone = livePv.cloneNode(true);
    clone.classList.add('pdf-safe');
    clone.style.width = '900px';
    clone.style.maxWidth = '900px';
    clone.style.margin = '0';

    stage.appendChild(clone);
    document.body.appendChild(stage);

    try {
      // Wait for fonts and images inside clone
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      const imgs = Array.from(clone.querySelectorAll('img'));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((res) => {
                img.onload = res;
                img.onerror = res;
              })
        )
      );
      // Allow browser layout pass
      await new Promise((r) => setTimeout(r, 120));

      const exactWidth = 900;
      const exactHeight = Math.max(clone.scrollHeight, clone.offsetHeight, 650);

      if (pdfMode === 'seamless') {
        // Seamless 1-Page Custom-Sized PDF: Zero page cuts, zero white margins
        const opt = {
          margin: 0,
          filename: filename,
          image: { type: 'jpeg', quality: 0.97 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: bgColor,
            width: exactWidth,
            height: exactHeight,
            windowWidth: exactWidth,
            windowHeight: exactHeight,
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
          },
          jsPDF: {
            unit: 'px',
            format: [exactWidth, exactHeight],
            orientation: exactWidth > exactHeight ? 'landscape' : 'portrait',
            hotfixes: ['px_scaling'],
          },
        };
        await window.html2pdf().set(opt).from(clone).save();
      } else {
        // Standard A4 Multi-Page PDF with smart pagebreaks
        const opt = {
          margin: [0, 0, 0, 0],
          filename: filename,
          image: { type: 'jpeg', quality: 0.96 },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
          html2canvas: {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: bgColor,
            width: exactWidth,
            windowWidth: exactWidth,
            x: 0,
            y: 0,
            scrollX: 0,
            scrollY: 0,
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait',
          },
        };
        await window.html2pdf().set(opt).from(clone).save();
      }
      return filename;
    } finally {
      stage.remove();
      window.scrollTo(savedScrollX, savedScrollY);
      if (overlay) overlay.hidden = true;
    }
  };

  Folio.exportPdf = Folio.exportPortfolioPdf;
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 12. EDITOR CONTROLLER
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const FIELDS = [
    'name', 'role', 'status', 'location', 'bio', 'school', 'gpa',
    'email', 'link', 'skills', 'coursework', 'insta', 'github', 'linkedin',
  ];

  let avatarSeed = 0;
  let activeCat = 'all';

  const data = () => Folio.state.data;

  function setStatus(text, isWarn) {
    const el = $('msg');
    if (!text) {
      el.className = 'status-banner';
      el.textContent = '';
      return;
    }
    el.textContent = text;
    el.className = 'status-banner show' + (isWarn ? ' warn' : '');
  }

  function render() {
    $('out').innerHTML = Folio.renderPortfolio(data());
    save();
  }

  function save() {
    const ok = Folio.storage.saveUserData(Folio.state.userEmail, data());
    if (!ok) {
      setStatus(
        '⚠️ Browser localStorage is full (likely due to a large photo or resume). Your preview still works and you can Download HTML, or remove the resume/photo to free space.',
        true
      );
    }
    refreshStats();
  }

  function refreshStats() {
    const d = data();
    const h = Folio.createHelpers(d);
    const checks = [
      d.name, d.role, d.bio, d.school, d.email, d.skills,
      h.projectList().length ? 'yes' : '',
      h.expList().length ? 'yes' : '',
    ];
    const percent = Math.round(
      (checks.filter((v) => String(v || '').trim()).length / checks.length) * 100
    );
    $('s1').textContent = percent + '%';
    $('bar').style.width = percent + '%';
    $('s2').textContent = h.projectList().length + ' proj • ' + h.expList().length + ' exp';
    $('s3').textContent = h.skillList().length + h.courseworkList().length;
    $('s4').textContent = Folio.getTemplate(d.tpl).name;
  }

  function fillForm() {
    FIELDS.forEach((key) => {
      if ($(key)) $(key).value = data()[key] || '';
    });
  }

  function drawTemplatePicker() {
    const grid = $('tpls');
    const list = Folio.getTemplates().filter(
      (t) => activeCat === 'all' || t.cat === activeCat
    );
    grid.innerHTML = list
      .map(
        (t) =>
          `<button class="tpl" type="button" data-t="${t.id}" aria-pressed="${data().tpl === t.id}">` +
          `<i style="background:${t.swatch}"></i>${t.id}. ${t.name}</button>`
      )
      .join('');
    grid.querySelectorAll('button').forEach((btn) => {
      btn.onclick = () => {
        data().tpl = Number(btn.dataset.t);
        drawTemplatePicker();
        render();
      };
    });
  }

  function drawProjectInputs() {
    const box = $('projs');
    if (!Array.isArray(data().projects) || !data().projects.length) {
      data().projects = [Folio.emptyProject()];
    }
    box.innerHTML = data().projects
      .map(
        (p, i) => `
        <div class="item-card">
          <div class="item-card-top">
            <strong>Project #${i + 1}</strong>
            <div class="item-actions">
              <button type="button" class="icon-btn" data-act="up" data-i="${i}" title="Move Up" ${i === 0 ? 'disabled' : ''}>↑</button>
              <button type="button" class="icon-btn" data-act="down" data-i="${i}" title="Move Down" ${i === data().projects.length - 1 ? 'disabled' : ''}>↓</button>
              <button type="button" class="icon-btn del" data-act="del" data-i="${i}" title="Remove Project">✕</button>
            </div>
          </div>
          <div class="row2">
            <div>
              <label for="pt${i}">Project Title</label>
              <input id="pt${i}" data-i="${i}" data-k="t" value="${Folio.esc(p.t)}" placeholder="Project title">
            </div>
            <div>
              <label for="ptag${i}">Tech Stack / Tag</label>
              <input id="ptag${i}" data-i="${i}" data-k="tag" value="${Folio.esc(p.tag || '')}" placeholder="Tools or tech used">
            </div>
          </div>
          <label for="pd${i}">Description &amp; Impact</label>
          <input id="pd${i}" data-i="${i}" data-k="d" value="${Folio.esc(p.d)}" placeholder="What it does and who it helps">
          <div class="row2">
            <div>
              <label for="pl${i}">Live Demo Link</label>
              <input id="pl${i}" data-i="${i}" data-k="l" value="${Folio.esc(p.l)}" placeholder="https://...">
            </div>
            <div>
              <label for="pgh${i}">GitHub Repo Link</label>
              <input id="pgh${i}" data-i="${i}" data-k="gh" value="${Folio.esc(p.gh || '')}" placeholder="github.com/user/repo">
            </div>
          </div>
        </div>`
      )
      .join('');

    box.querySelectorAll('input').forEach((input) => {
      input.oninput = (e) => {
        data().projects[Number(input.dataset.i)][input.dataset.k] = e.target.value;
        render();
      };
    });

    box.querySelectorAll('button[data-act]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.i);
        const act = btn.dataset.act;
        const arr = data().projects;
        if (act === 'del') {
          arr.splice(idx, 1);
          if (!arr.length) arr.push(Folio.emptyProject());
        } else if (act === 'up' && idx > 0) {
          [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        } else if (act === 'down' && idx < arr.length - 1) {
          [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
        }
        drawProjectInputs();
        render();
      };
    });
  }

  function drawExperienceInputs() {
    const box = $('exps');
    if (!Array.isArray(data().experience)) {
      data().experience = [Folio.emptyExperience()];
    }
    box.innerHTML = data().experience
      .map(
        (x, i) => `
        <div class="item-card">
          <div class="item-card-top">
            <strong>Experience #${i + 1}</strong>
            <div class="item-actions">
              <button type="button" class="icon-btn del" data-exp-del="${i}" title="Remove Experience">✕</button>
            </div>
          </div>
          <div class="row2">
            <div>
              <label for="xr${i}">Role / Position</label>
              <input id="xr${i}" data-i="${i}" data-k="role" value="${Folio.esc(x.role)}" placeholder="Your role">
            </div>
            <div>
              <label for="xo${i}">Organization / Company</label>
              <input id="xo${i}" data-i="${i}" data-k="org" value="${Folio.esc(x.org)}" placeholder="Organization">
            </div>
          </div>
          <label for="xp${i}">Dates / Period</label>
          <input id="xp${i}" data-i="${i}" data-k="period" value="${Folio.esc(x.period)}" placeholder="Start – End">
          <label for="xd${i}">Key Highlights</label>
          <input id="xd${i}" data-i="${i}" data-k="desc" value="${Folio.esc(x.desc)}" placeholder="What you did and the result">
        </div>`
      )
      .join('');

    box.querySelectorAll('input').forEach((input) => {
      input.oninput = (e) => {
        data().experience[Number(input.dataset.i)][input.dataset.k] = e.target.value;
        render();
      };
    });

    box.querySelectorAll('button[data-exp-del]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.expDel);
        data().experience.splice(idx, 1);
        drawExperienceInputs();
        render();
      };
    });
  }

  function normalizePortfolio(raw) {
    const base = Folio.createBlankPortfolio();
    const merged = Object.assign(base, raw || {});
    merged.projects = Array.isArray(raw && raw.projects) && raw.projects.length
      ? raw.projects.map((p) => Object.assign(Folio.emptyProject(), p))
      : [Folio.emptyProject()];
    merged.experience = Array.isArray(raw && raw.experience)
      ? raw.experience.map((x) => Object.assign(Folio.emptyExperience(), x))
      : [];
    return merged;
  }

  function load(portfolio) {
    Folio.state.data = normalizePortfolio(portfolio);
    fillForm();
    drawTemplatePicker();
    drawProjectInputs();
    drawExperienceInputs();
    render();
  }

  function showPane(pane) {
    document.body.dataset.view = pane;
    $('tEdit').setAttribute('aria-pressed', pane === 'edit');
    $('tPrev').setAttribute('aria-pressed', pane === 'preview');
  }

  async function copyPortfolioHtml() {
    const html = Folio.buildExportDocument(data());
    try {
      await navigator.clipboard.writeText(html);
      setStatus('✅ Standalone HTML copied to clipboard! Paste it into index.html or deploy to GitHub Pages / Netlify.');
    } catch (err) {
      const box = document.createElement('textarea');
      box.value = html;
      document.body.appendChild(box);
      box.select();
      let copied = false;
      try { copied = document.execCommand('copy'); } catch (e) { /* ignore */ }
      box.remove();
      setStatus(
        copied
          ? '✅ Standalone HTML copied to clipboard!'
          : 'Clipboard access was blocked. Use the "Download portfolio.html" button instead.',
        !copied
      );
    }
  }

  function downloadPortfolioHtml() {
    const html = Folio.buildExportDocument(data());
    const slug = (data().name || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio';
    Folio.downloadFile(`${slug}-portfolio.html`, html, 'text/html;charset=utf-8');
    setStatus(`✅ Downloaded ${slug}-portfolio.html!`);
  }

  async function downloadPortfolioPdf() {
    const btns = [$('dlPdf'), $('topDlPdf'), $('stageDlPdf')].filter(Boolean);
    const origLabels = btns.map((b) => b.textContent);
    btns.forEach((b) => {
      b.disabled = true;
      b.textContent = '⏳ Generating PDF…';
    });
    const mode = ($('pdfMode') && $('pdfMode').value) || 'seamless';
    setStatus(`⏳ Rendering high-resolution ${mode === 'seamless' ? 'Seamless 1-Page' : 'A4'} PDF…`);

    try {
      const filename = await Folio.exportPortfolioPdf(data(), mode);
      if (typeof filename === 'string') {
        setStatus(`✅ Downloaded ${filename} (${mode === 'seamless' ? 'Seamless 1-Page' : 'A4'} layout)!`);
      }
    } catch (err) {
      setStatus('Direct PDF capture encountered an issue; opening system Print-to-PDF dialog instead.', true);
      try { window.print(); } catch (e) { /* ignore */ }
    } finally {
      btns.forEach((b, i) => {
        b.disabled = false;
        b.textContent = origLabels[i];
      });
    }
  }

  function exportPortfolioJson() {
    const slug = (data().name || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'portfolio';
    Folio.downloadFile(`${slug}-createwithaaryan-backup.json`, JSON.stringify(data(), null, 2), 'application/json');
    setStatus('✅ Exported portfolio JSON backup.');
  }

  function onImportJson(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        load(parsed);
        setStatus('✅ Portfolio data restored from JSON!');
      } catch (err) {
        setStatus('Could not parse JSON file. Make sure it is a valid createwithaaryan export.', true);
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  async function onPhotoChosen(event) {
    const file = event.target.files[0];
    if (!file) return;
    try {
      data().photo = await Folio.photo.resize(file);
      render();
      setStatus('✅ Profile photo updated.');
    } catch (err) {
      setStatus('That image could not be processed.', true);
    }
  }

  async function onResumeChosen(event) {
    const file = event.target.files[0];
    if (!file) return;
    const problem = Folio.resume.validate(file);
    if (problem) return setStatus(problem, true);
    data().resume = await Folio.resume.read(file);
    render();
    setStatus(`✅ Resume attached: ${file.name}. Click the Resume link in your preview to test downloading it.`);
  }

  function init() {
    FIELDS.forEach((key) => {
      const el = $(key);
      if (el) {
        el.oninput = (e) => {
          data()[key] = e.target.value;
          render();
        };
      }
    });

    $('addProj').onclick = () => {
      data().projects.push(Folio.emptyProject());
      drawProjectInputs();
      render();
    };

    $('addExp').onclick = () => {
      data().experience.push(Folio.emptyExperience());
      drawExperienceInputs();
      render();
    };

    $('photo').onchange = onPhotoChosen;
    $('genAvatar').onclick = () => {
      avatarSeed++;
      data().photo = Folio.generateSvgAvatar(data().name || 'Student', avatarSeed);
      render();
      setStatus('✨ Generated a fresh illustrated SVG avatar.');
    };
    $('rmPhoto').onclick = () => {
      data().photo = '';
      $('photo').value = '';
      render();
      setStatus('Profile photo removed (showing initials fallback).');
    };

    $('resume').onchange = onResumeChosen;
    $('genSampleRes').onclick = () => {
      data().resume = Folio.createSamplePdfResume(data().name || 'Student');
      render();
      setStatus(`📄 Attached ${data().resume.name}! Click "Resume ↓" or "Download CV" in the preview to download it.`);
    };
    $('rmRes').onclick = () => {
      data().resume = null;
      $('resume').value = '';
      render();
      setStatus('Resume removed.');
    };

    $('presetPicker').onchange = (e) => {
      const val = e.target.value;
      if (!val) return;
      if (!Folio.personaAllowed(val)) { e.target.value = ''; return; }
      const currentTpl = data().tpl;
      const next = val === 'blank' ? Folio.createBlankPortfolio() : Folio.createSamplePortfolio(val);
      if (val === 'blank') next.tpl = currentTpl;
      load(next);
      setStatus(val === 'blank' ? 'Cleared to a blank portfolio.' : `✨ Loaded sample persona: ${next.name}`);
      e.target.value = '';
    };

    // Sync top and panel PDF mode selectors
    if ($('pdfMode') && $('pdfModeTop')) {
      $('pdfMode').onchange = (e) => { $('pdfModeTop').value = e.target.value; };
      $('pdfModeTop').onchange = (e) => { $('pdfMode').value = e.target.value; };
    }

    // Category filter buttons for 24 templates
    document.querySelectorAll('#tplCats button').forEach((btn) => {
      btn.onclick = () => {
        activeCat = btn.dataset.cat;
        document.querySelectorAll('#tplCats button').forEach((b) =>
          b.setAttribute('aria-pressed', b === btn)
        );
        drawTemplatePicker();
      };
    });

    $('copy').onclick = copyPortfolioHtml;
    $('stageCopyHtml').onclick = copyPortfolioHtml;
    $('downloadHtml').onclick = downloadPortfolioHtml;
    $('topDlHtml').onclick = downloadPortfolioHtml;
    $('stageDlHtml').onclick = downloadPortfolioHtml;
    $('dlPdf').onclick = downloadPortfolioPdf;
    $('topDlPdf').onclick = downloadPortfolioPdf;
    $('stageDlPdf').onclick = downloadPortfolioPdf;
    $('exportJson').onclick = exportPortfolioJson;
    $('importJsonBtn').onclick = () => $('importJsonInput').click();
    $('importJsonInput').onchange = onImportJson;

    const triggerPrint = () => {
      try { window.print(); } catch (err) { setStatus('Printing is not available in this frame.', true); }
    };
    $('print').onclick = triggerPrint;
    $('stagePrint').onclick = triggerPrint;

    $('reset').onclick = () => {
      const email = Folio.state.userEmail;
      if (email && !Folio.auth.isAdmin(email)) {
        const keepTpl = data().tpl;
        const blank = Folio.createBlankPortfolio();
        blank.tpl = keepTpl;
        blank.name = data().name;
        blank.email = data().email;
        load(blank);
        setStatus('Portfolio cleared. Start fresh with your own details.');
        return;
      }
      load(Folio.createSamplePortfolio('cs'));
      setStatus('Reset to Aaryan Giri’s default portfolio.');
    };

    $('tEdit').onclick = () => showPane('edit');
    $('tPrev').onclick = () => showPane('preview');

    // Viewport width switcher
    document.querySelectorAll('.vp-btns button').forEach((btn) => {
      btn.onclick = () => {
        const vp = btn.dataset.vp;
        $('previewFrame').dataset.vp = vp;
        document.querySelectorAll('.vp-btns button').forEach((b) =>
          b.setAttribute('aria-pressed', b === btn)
        );
      };
    });
  }

  Folio.editor = { init, load, showPane, setStatus };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 13. ADMIN CONSOLE (User management – visible to admins only)
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

  const fmt = (iso) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return isNaN(d) ? '—' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };

  let lastFocus = null;

  function setMsg(text, isWarn) {
    const el = $('adMsg');
    if (!text) { el.className = 'status-banner'; el.textContent = ''; return; }
    el.textContent = text;
    el.className = 'status-banner show' + (isWarn ? ' warn' : '');
  }

  /* ---- Modal helpers ---- */
  function openModal(title, html) {
    lastFocus = document.activeElement;
    $('adModalTitle').textContent = title;
    $('adModalBody').innerHTML = html;
    $('adModal').hidden = false;
    const first = $('adModalBody').querySelector('input, button, select');
    (first || $('adModalClose')).focus();
  }

  function closeModal() {
    $('adModal').hidden = true;
    $('adModalBody').innerHTML = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---- Table rendering ---- */
  function filteredUsers() {
    const q = $('adSearch').value.trim().toLowerCase();
    const role = $('adRole').value;
    const status = $('adStatus').value;
    return Folio.auth.listUsers()
      .filter((u) => !q || u.name.toLowerCase().includes(q) || u.email.includes(q))
      .filter((u) => !role || u.role === role)
      .filter((u) => !status || u.status === status)
      .sort((a, b) => (a.role === b.role ? a.name.localeCompare(b.name) : a.role === 'admin' ? -1 : 1));
  }

  function actionButtons(u, me) {
    const e = esc(u.email);
    const view = `<button class="b alt sm" type="button" data-act="view" data-email="${e}">View</button>`;
    if (u.protected) return view + '<span class="badge b-lock" title="Built-in demo admin">Protected</span>';
    if (u.email === me) return view + '<span class="badge b-you">You</span>' +
      `<button class="b alt sm" type="button" data-act="reset" data-email="${e}">Reset password</button>`;
    return [
      view,
      `<button class="b alt sm" type="button" data-act="role" data-email="${e}">${u.role === 'admin' ? 'Make user' : 'Make admin'}</button>`,
      `<button class="b alt sm" type="button" data-act="status" data-email="${e}">${u.status === 'active' ? 'Suspend' : 'Activate'}</button>`,
      `<button class="b alt sm" type="button" data-act="reset" data-email="${e}">Reset password</button>`,
      `<button class="b danger sm" type="button" data-act="delete" data-email="${e}">Delete</button>`,
    ].join('');
  }

  function render() {
    const all = Folio.auth.listUsers();
    $('ad1').textContent = all.length;
    $('ad2').textContent = all.filter((u) => u.status === 'active').length;
    $('ad3').textContent = all.filter((u) => u.status === 'suspended').length;
    $('ad4').textContent = all.filter((u) => u.role === 'admin').length;

    const me = Folio.state.userEmail;
    const rows = filteredUsers();
    $('adCount').textContent = `${rows.length} of ${all.length} users`;

    $('adRows').innerHTML = rows.length
      ? rows.map((u) => `
        <tr>
          <td data-label="User"><strong>${esc(u.name)}</strong><br><span class="muted">${esc(u.email)}</span></td>
          <td data-label="Role"><span class="badge ${u.role === 'admin' ? 'b-admin' : 'b-user'}">${esc(u.role)}</span></td>
          <td data-label="Status"><span class="badge ${u.status === 'active' ? 'b-ok' : 'b-off'}">${esc(u.status)}</span></td>
          <td data-label="Joined">${esc(fmt(u.createdAt))}</td>
          <td data-label="Last login">${u.lastLogin ? esc(fmt(u.lastLogin)) : 'Never'}</td>
          <td class="acts">${actionButtons(u, me)}</td>
        </tr>`).join('')
      : '<tr><td colspan="6" class="empty">No users match your filters.</td></tr>';
  }

  /* ---- Actions ---- */
  function report(result, okText) {
    if (result.ok) setMsg(okText); else setMsg(result.error, true);
    render();
  }

  function viewUser(email) {
    const u = Folio.auth.listUsers().find((x) => x.email === email);
    const portfolio = Folio.auth.getPortfolio(email);
    if (!u || !portfolio) return setMsg('User not found.', true);
    openModal(`${u.name}’s portfolio`, `
      <p class="muted" style="margin:0 0 10px">${esc(u.email)} · ${esc(u.role)} · ${esc(u.status)}</p>
      <div class="admin-preview">${Folio.renderPortfolio(portfolio)}</div>`);
  }

  function resetForm(email) {
    openModal('Reset password', `
      <form id="adResetForm" novalidate>
        <p class="muted" style="margin:0 0 4px">Set a new password for <strong>${esc(email)}</strong>.</p>
        <label for="adNewPass">New password <span class="hint">Min. 6 characters</span></label>
        <input id="adNewPass" type="text" autocomplete="off" placeholder="New password">
        <div class="err" id="adModalErr" role="alert"></div>
        <div class="btns"><button class="b" type="submit">Save password</button>
        <button class="b alt" type="button" data-close>Cancel</button></div>
      </form>`);
    $('adResetForm').onsubmit = async (ev) => {
      ev.preventDefault();
      const r = await Folio.auth.resetPassword(email, $('adNewPass').value);
      if (!r.ok) { $('adModalErr').textContent = r.error; return; }
      closeModal();
      report(r, `Password updated for ${email}.`);
    };
  }

  function confirmDelete(email) {
    openModal('Delete user', `
      <p style="margin:0 0 4px">Permanently delete <strong>${esc(email)}</strong> and their saved portfolio? This can’t be undone.</p>
      <div class="btns"><button class="b danger" type="button" id="adConfirmDel">Delete user</button>
      <button class="b alt" type="button" data-close>Cancel</button></div>`);
    $('adConfirmDel').onclick = () => {
      const r = Folio.auth.deleteUser(email);
      closeModal();
      report(r, `Deleted ${email}.`);
    };
  }

  function accountForm() {
    const me = Folio.state.userEmail;
    openModal('My account', `
      <form id="adSelfForm" novalidate>
        <label for="adSelfEmail">Email</label>
        <input id="adSelfEmail" type="email" autocomplete="username" value="${esc(me)}">
        <label for="adSelfNew">New password <span class="hint">Leave blank to keep current</span></label>
        <input id="adSelfNew" type="password" autocomplete="new-password" placeholder="New password">
        <label for="adSelfCur">Current password <span class="hint">Required to save</span></label>
        <input id="adSelfCur" type="password" autocomplete="current-password" placeholder="Current password">
        <div class="err" id="adModalErr" role="alert"></div>
        <div class="btns"><button class="b" type="submit">Save changes</button>
        <button class="b alt" type="button" data-close>Cancel</button></div>
      </form>`);
    $('adSelfForm').onsubmit = async (ev) => {
      ev.preventDefault();
      const oldEmail = Folio.state.userEmail;
      const r = await Folio.auth.updateOwnCredentials({
        currentPassword: $('adSelfCur').value,
        newEmail: $('adSelfEmail').value,
        newPassword: $('adSelfNew').value,
      });
      if (!r.ok) { $('adModalErr').textContent = r.error; return; }
      closeModal();
      // keep the portfolio's contact email in step if it matched the old login email
      const d = Folio.state.data;
      if (r.email !== oldEmail && d && d.email === oldEmail) {
        Folio.editor.load(Object.assign({}, d, { email: r.email }));
      }
      if (Folio.auth.isAdmin(r.email)) {
        $('adHi').textContent = 'Signed in as ' + r.email;
        setMsg('Your account was updated.');
        render();
      }
      Folio.editor.setStatus('✅ Your account was updated.');
    };
  }

  function onRowClick(ev) {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const email = btn.dataset.email;
    const u = Folio.auth.listUsers().find((x) => x.email === email);
    if (!u) return;
    switch (btn.dataset.act) {
      case 'view': viewUser(email); break;
      case 'role': {
        const next = u.role === 'admin' ? 'user' : 'admin';
        report(Folio.auth.setRole(email, next), `${email} is now ${next === 'admin' ? 'an admin' : 'a regular user'}.`);
        break;
      }
      case 'status': {
        const next = u.status === 'active' ? 'suspended' : 'active';
        report(Folio.auth.setStatus(email, next), `${email} ${next === 'active' ? 'activated' : 'suspended'}.`);
        break;
      }
      case 'reset': resetForm(email); break;
      case 'delete': confirmDelete(email); break;
      default: break;
    }
  }

  async function onAddUser(ev) {
    ev.preventDefault();
    $('adAddErr').textContent = '';
    const r = await Folio.auth.createUser({
      name: $('adName').value,
      email: $('adEmail').value,
      password: $('adPass').value,
      role: $('adNewRole').value,
    });
    if (!r.ok) { $('adAddErr').textContent = r.error; return; }
    setMsg(`Created ${$('adEmail').value.trim().toLowerCase()}.`);
    $('adAddForm').reset();
    $('adAddWrap').hidden = true;
    render();
  }

  function exportUsers() {
    const blob = new Blob([JSON.stringify(Folio.auth.listUsers(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'createwithaaryan-users.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setMsg('Exported user list (passwords are never included).');
  }

  function init() {
    $('adRows').onclick = onRowClick;
    ['adSearch', 'adRole', 'adStatus'].forEach((id) => {
      $(id).oninput = render;
      $(id).onchange = render;
    });
    $('adAddToggle').onclick = () => {
      $('adAddWrap').hidden = !$('adAddWrap').hidden;
      if (!$('adAddWrap').hidden) $('adName').focus();
    };
    $('adAddCancel').onclick = () => { $('adAddWrap').hidden = true; };
    $('adAddForm').onsubmit = onAddUser;
    $('adExport').onclick = exportUsers;
    $('adAccount').onclick = accountForm;
    $('adModalClose').onclick = closeModal;
    $('adModal').onclick = (ev) => {
      if (ev.target === $('adModal') || ev.target.hasAttribute('data-close')) closeModal();
    };
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !$('adModal').hidden) closeModal();
    });
  }

  Folio.adminUI = {
    init,
    open() { setMsg(''); render(); },
    openAccount: accountForm,
    render,
  };
})(window.Folio);

/* ----------------------------------------------------------------------------
 * 14. APP SHELL (Landing Page, Auth, Theme Switcher, Instant Demo Mode, Admin routing)
 * ---------------------------------------------------------------------------- */
(function (Folio) {
  'use strict';

  const $ = (id) => document.getElementById(id);

  function showView(id) {
    ['land', 'auth', 'dash', 'admin'].forEach((v) => { $(v).hidden = v !== id; });
    window.scrollTo(0, 0);
  }

  // Theme cycle: dark -> light -> apple -> dark. Label shows the NEXT theme.
  const THEME_ORDER = ['dark', 'light', 'apple'];
  const THEME_LABELS = { dark: ' Light UI', light: 'Apple UI', apple: 'Dark UI' };
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    Folio.storage.setTheme(theme);
    ['themeToggle', 'adTheme'].forEach((id) => {
      const btn = $(id);
      if (btn) btn.textContent = THEME_LABELS[theme] || '🌙 Dark UI';
    });
  }

  let authMode = 'up';


  function setAuthMode(mode) {
    authMode = mode;
    $('mUp').setAttribute('aria-pressed', mode === 'up');
    $('mIn').setAttribute('aria-pressed', mode === 'in');
    $('fName').hidden = mode !== 'up';
    $('aGo').textContent = mode === 'up' ? 'Create account' : 'Log in';
    $('aPass').autocomplete = mode === 'up' ? 'new-password' : 'current-password';
    $('aErr').textContent = '';
  }

  function openAuth(mode) {
    setAuthMode(mode);
    showView('auth');
  }

  function openAdmin() {
    if (!Folio.state.userEmail || !Folio.auth.isAdmin(Folio.state.userEmail)) return;
    Folio.adminUI.open();
    $('adHi').textContent = 'Signed in as ' + Folio.state.userEmail;
    showView('admin');
  }

  async function onAuthSubmit(event) {
    event.preventDefault();
    $('aErr').textContent = '';

    const credentials = {
      name: $('aName').value,
      email: $('aEmail').value,
      password: $('aPass').value,
    };
    const result =
      authMode === 'up'
        ? await Folio.auth.signUp(credentials)
        : await Folio.auth.logIn(credentials);

    if (!result.ok) {
      $('aErr').textContent = result.error;
      return;
    }
    enterDashboard(result.email);
    if (result.role === 'admin') openAdmin(); // admins land on the console
  }

  let allPersonaOptions = null;
  let personaMode = 'demo';

  /** Which sample personas each kind of visitor may load */
  const PERSONA_RULES = {
    admin: null,                    // everything
    demo: ['', 'cs', 'blank'],      // front-page Instant Demo: Aaryan Giri sample + blank
    user: ['', 'blank'],            // signed-in students: blank portfolio only
  };

  Folio.personaAllowed = (val) => {
    const rule = PERSONA_RULES[personaMode];
    return !rule || rule.includes(val);
  };

  function applyPersonaAccess(mode) {
    personaMode = mode;
    const picker = $('presetPicker');
    if (!picker) return;
    if (!allPersonaOptions) {
      allPersonaOptions = Array.from(picker.options).map((o) => ({ value: o.value, text: o.textContent }));
    }
    picker.innerHTML = '';
    allPersonaOptions.filter((o) => Folio.personaAllowed(o.value)).forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.text;
      picker.appendChild(opt);
    });
    picker.value = '';
    // Signed-in students start from a blank portfolio, so "reset" means clear
    const resetBtn = $('reset');
    if (resetBtn) resetBtn.textContent = mode === 'user' ? 'Clear my portfolio' : 'Reset to Aaryan Giri';
  }

  function enterDashboard(email, initialTemplateId) {
    const admin = !!email && Folio.auth.isAdmin(email);
    $('openAdmin').hidden = !admin;
    $('openAccount').hidden = !email;
    applyPersonaAccess(admin ? 'admin' : email ? 'user' : 'demo');

    if (email) {
      const user = Folio.storage.readUsers()[email];
      Folio.state.userEmail = email;
      Folio.storage.setSession(email);
      const base = admin ? Folio.createSamplePortfolio('cs') : Folio.createBlankPortfolio();
      const portfolio = Object.assign(base, user ? user.data : {});
      if (initialTemplateId) portfolio.tpl = initialTemplateId;
      Folio.editor.load(portfolio);
      $('hi').textContent = 'Signed in as ' + (portfolio.name || email) + (admin ? ' · Admin' : '');
    } else {
      // Instant Demo Mode
      Folio.state.userEmail = null;
      const savedDemo = Folio.storage.readDemoData();
      const portfolio = savedDemo || Folio.createSamplePortfolio('cs');
      if (initialTemplateId) portfolio.tpl = initialTemplateId;
      Folio.editor.load(portfolio);
      $('hi').textContent = 'Instant Demo Mode (Auto-saved in browser)';
    }

    $('aPass').value = '';
    showView('dash');
    Folio.editor.showPane('edit');
  }

  function leaveDashboard() {
    Folio.auth.logOut();
    $('aEmail').value = '';
    $('openAdmin').hidden = true;
    $('openAccount').hidden = true;
    applyPersonaAccess('demo');
    showView('land');
  }

  function boot() {
    $('pcss').textContent = Folio.TEMPLATE_CSS;

    applyTheme(Folio.storage.getTheme());
    const toggleTheme = () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = THEME_ORDER[(THEME_ORDER.indexOf(cur) + 1) % THEME_ORDER.length];
      applyTheme(next);
    };
    $('themeToggle').onclick = toggleTheme;
    $('adTheme').onclick = toggleTheme;

    Folio.editor.init();
    Folio.adminUI.init();

    $('goUp').onclick = $('goUp2').onclick = () => openAuth('up');
    $('goIn').onclick = () => openAuth('in');
    $('goDemoHero').onclick = $('authDemoBtn').onclick = () =>
      enterDashboard(null);
    $('home').onclick = () => showView('land');
    $('mUp').onclick = () => setAuthMode('up');
    $('mIn').onclick = () => setAuthMode('in');
    $('aForm').onsubmit = onAuthSubmit;
    $('logout').onclick = leaveDashboard;
    $('adLogout').onclick = leaveDashboard;
    $('openAdmin').onclick = openAdmin;
    $('openAccount').onclick = () => Folio.adminUI.openAccount();
    $('adToBuilder').onclick = () => showView('dash');

    setAuthMode('up');

    // Restore session once the demo admin has been seeded
    Folio.auth.ready.then(() => {
        const email = Folio.storage.getSession();
      const user = email && Folio.storage.readUsers()[email];
      if (user && user.status !== 'suspended') {
        enterDashboard(email);
        if (user.role === 'admin') openAdmin();
      } else if (email) {
        Folio.storage.clearSession();
      }
    });
  }

  boot();
})(window.Folio);


