/* ══════════════════════════════════════════════════
   AGAVE TECHGIG — Data Layer
   Invitation codes · Qualification statuses · Storage
══════════════════════════════════════════════════ */

const DB_KEY = 'agave_v1';

// Valid invitation codes
const VALID_CODES = ['AGAVE2025', 'ELITE100', 'LATAM-TECH', 'SALESFORCE-PRO', 'AWS-EXPERT', 'AIML-2025', 'DEMO'];

const SEED = {
  users: {
    'demo_freelancer': {
      id: 'demo_freelancer', role: 'freelancer',
      email: 'freelancer@demo.io', password: 'demo1234',
      name: 'Alejandro Cruz', title: 'Salesforce Architect & AWS Solutions Engineer',
      country: '🇲🇽 México', rate: 185, available: true,
      bio: '10+ years delivering Salesforce and AWS solutions for enterprise clients across LATAM and the US. CTA certified. Specialized in complex migrations, custom development, and data architecture.',
      linkedin: 'https://linkedin.com/in/alejandrocruz', github: 'https://github.com/alecruz',
      linkedinConnected: true,
      qualStatus: 'approved', // pending | review | approved | rejected
      qualNotes: 'Excellent English proficiency. Deep Salesforce knowledge validated. 10yr experience confirmed. Pre-negotiated rate: $185/hr.',
      skills: [
        { name: 'Salesforce CRM', pct: 95, cat: 'salesforce' },
        { name: 'Apex / LWC', pct: 92, cat: 'salesforce' },
        { name: 'Salesforce CPQ', pct: 87, cat: 'salesforce' },
        { name: 'AWS Solutions Architect', pct: 88, cat: 'aws' },
        { name: 'Python / PySpark', pct: 80, cat: 'data' },
        { name: 'ML / AI Ops', pct: 70, cat: 'ai' },
        { name: 'dbt / Snowflake', pct: 75, cat: 'data' },
        { name: 'Terraform / IaC', pct: 65, cat: 'devops' },
      ],
      certs: [
        { name: 'Salesforce Certified Technical Architect', issuer: 'Salesforce', color: '#0A66C2', issued: '2021-06', expiry: '2025-06', url: '' },
        { name: 'AWS Solutions Architect Professional', issuer: 'Amazon (AWS)', color: '#F59E0B', issued: '2022-03', expiry: '2025-12', url: '' },
        { name: 'AWS Data Engineer Associate', issuer: 'Amazon (AWS)', color: '#10B981', issued: '2023-03', expiry: '2026-03', url: '' },
      ],
      portfolio: [
        { id: 'port1', title: 'Enterprise CRM Migration — FinTech USA', desc: 'Migrated 80-seat org from legacy CRM to Salesforce Sales Cloud with CPQ. 40% efficiency gain.', cat: 'salesforce', value: 18000, skills: ['Apex','CPQ','LWC','REST API'], client: 'TechBank USA', url: '' },
        { id: 'port2', title: 'AWS Data Lake — Retail Analytics', desc: 'Architected S3/Glue/Athena data lake processing 2TB/day for e-commerce intelligence.', cat: 'aws', value: 12500, skills: ['AWS Glue','Athena','Python','QuickSight'], client: 'ShopLatam', url: '' },
      ],
      reviews: [
        { rating: 5, text: 'Alejandro delivered exceptional work. Deep Salesforce knowledge and proactive communication throughout.', client: 'TechBank USA', date: '2024-10-15' },
        { rating: 5, text: 'Outstanding AWS expertise. Our data lake was delivered ahead of schedule and runs flawlessly.', client: 'ShopLatam', date: '2024-08-22' },
      ],
      rating: 4.9, jobsCompleted: 47, successRate: 98,
      bids: [], messages: [],
    },
    'demo_client': {
      id: 'demo_client', role: 'client',
      email: 'client@demo.io', password: 'demo1234',
      name: 'Patricia Mendoza', company: 'Innovatech Solutions',
      country: '🇺🇸 United States', industry: 'FinTech',
      companySize: '51–200', website: 'https://innovatech.io',
      qualStatus: 'approved',
      projectsPosted: 8, talentHired: 12, totalSpend: 145000,
      messages: [],
    }
  },
  projects: [
    { id: 'p1', title: 'Salesforce Sales Cloud Implementation', category: 'salesforce', budget: 10000, budgetType: 'fixed', duration: '2–3 months', level: 'Senior', location: 'Remote — LATAM Timezone', deadline: '2025-06-30', tags: ['Salesforce','Apex','CPQ','Pardot'], certs: ['Salesforce Certified'], desc: 'Implement Sales Cloud for 80-seat organization including CPQ workflows, Pardot integration, custom reports & dashboards, and data migration from legacy CRM.', company: 'FinTech Solutions USA', flag: '🇺🇸', postedBy: 'demo_client', postedAt: '2025-04-01', status: 'open', bids: [], views: 124 },
    { id: 'p2', title: 'AWS Data Lake & Analytics Pipeline', category: 'aws', budget: 18000, budgetType: 'fixed', duration: '2–3 months', level: 'Expert / Architect', location: 'Remote — Any Timezone', deadline: '2025-07-15', tags: ['AWS','Glue','Athena','Python','QuickSight'], certs: ['AWS Certified'], desc: 'Design and build scalable data lake on S3 with Glue ETL, Athena queries, and QuickSight dashboards. ~2TB/day from e-commerce platform. CI/CD required.', company: 'RetailMax Chile', flag: '🇨🇱', postedBy: 'ext1', postedAt: '2025-03-28', status: 'open', bids: [{ bidder: 'ext_u', name: 'Carlos Pinto', amount: 16000, delivery: '2 months', proposal: 'I have built 15+ enterprise data lakes on AWS across LATAM. I can start immediately.', status: 'pending', submittedAt: '2025-03-30' }], views: 89 },
    { id: 'p3', title: 'ML Churn Prediction Model — Production', category: 'ai', budget: 7500, budgetType: 'fixed', duration: '1 month', level: 'Senior', location: 'Remote — Any Timezone', deadline: '2025-05-30', tags: ['Python','SageMaker','ML','REST API'], certs: ['AWS Certified'], desc: 'Build and deploy production-ready customer churn prediction model using Amazon SageMaker with real-time scoring REST API, monitoring dashboard, and retraining pipeline.', company: 'Telco Brasil', flag: '🇧🇷', postedBy: 'ext2', postedAt: '2025-03-25', status: 'open', bids: [], views: 203 },
    { id: 'p4', title: 'dbt + Snowflake Modern Data Warehouse', category: 'data', budget: 14000, budgetType: 'fixed', duration: '2–3 months', level: 'Senior', location: 'Remote — LATAM Timezone', deadline: '2025-06-15', tags: ['dbt','Snowflake','SQL','Airflow','CI/CD'], certs: ['Snowflake Certified'], desc: 'Migrate legacy SQL Server DW to Snowflake with dbt models, data quality tests, Airflow DAGs, and GitHub Actions CI/CD. 15 data sources, 200+ tables.', company: 'E-commerce Colombia', flag: '🇨🇴', postedBy: 'ext1', postedAt: '2025-03-20', status: 'open', bids: [], views: 67 },
    { id: 'p5', title: 'Salesforce Field Service + SAP Integration', category: 'salesforce', budget: 22000, budgetType: 'fixed', duration: '4–6 months', level: 'Expert / Architect', location: 'Remote — LATAM Timezone', deadline: '2025-08-01', tags: ['Salesforce','FSL','SAP','MuleSoft'], certs: ['Salesforce Certified'], desc: 'Full FSL implementation for 200+ field technicians with scheduling optimization, mobile app config, and SAP S/4HANA integration via MuleSoft.', company: 'Manufacturing Corp MX', flag: '🇲🇽', postedBy: 'ext2', postedAt: '2025-03-15', status: 'open', bids: [], views: 145 },
    { id: 'p6', title: 'AI Document Intelligence Platform (RAG)', category: 'ai', budget: 14000, budgetType: 'fixed', duration: '2–3 months', level: 'Senior', location: 'Remote — Any Timezone', deadline: '2025-07-01', tags: ['Amazon Bedrock','Claude','RAG','Python','LangChain'], certs: ['AWS Certified'], desc: 'RAG-based contract Q&A using Amazon Bedrock + Claude for automated legal document review. PDF ingestion, semantic search, Q&A interface. 50K+ documents.', company: 'Legal Tech Argentina', flag: '🇦🇷', postedBy: 'ext2', postedAt: '2025-03-10', status: 'open', bids: [], views: 312 },
    { id: 'p7', title: 'Kubernetes Migration & DevOps Pipeline', category: 'devops', budget: 9000, budgetType: 'fixed', duration: '1 month', level: 'Senior', location: 'Remote — Any Timezone', deadline: '2025-05-15', tags: ['Kubernetes','Terraform','GitHub Actions','AWS EKS'], certs: ['AWS Certified'], desc: 'Migrate monolith to containerized microservices on AWS EKS. Full CI/CD with GitHub Actions, Terraform IaC, Datadog monitoring.', company: 'SaaS Startup España', flag: '🇪🇸', postedBy: 'ext3', postedAt: '2025-03-05', status: 'open', bids: [], views: 88 },
    { id: 'p8', title: 'Full-Stack React + Node.js SaaS Platform', category: 'fullstack', budget: 12000, budgetType: 'fixed', duration: '2–3 months', level: 'Mid-level', location: 'Remote — LATAM Timezone', deadline: '2025-06-01', tags: ['React','Node.js','PostgreSQL','AWS','TypeScript'], certs: [], desc: 'Build B2B SaaS platform from scratch: customer dashboard, admin portal, REST API, PostgreSQL, Stripe, AWS deployment. Full spec and wireframes provided.', company: 'PropTech Uruguay', flag: '🇺🇾', postedBy: 'ext3', postedAt: '2025-03-01', status: 'open', bids: [], views: 176 },
  ],
  talent: [
    { id: 't1', name: 'Maria Flores', title: 'Salesforce CTA', country: '🇲🇽 México', rate: 160, rating: 4.9, jobs: 52, skills: ['Salesforce','Apex','LWC','CPQ','MuleSoft'], initials: 'MF', color: '#7C3AED', cat: 'salesforce', bio: '10yr Salesforce veteran. CTA & CPQ Specialist certified. Expert in enterprise migrations.', available: true, qualStatus: 'approved', linkedinConnected: true },
    { id: 't2', name: 'Carlos Pinto', title: 'AWS Data Architect', country: '🇨🇴 Colombia', rate: 140, rating: 4.8, jobs: 38, skills: ['AWS','Python','Spark','dbt','Snowflake'], initials: 'CP', color: '#0A66C2', cat: 'aws', bio: 'AWS Solutions Architect Pro certified. Built 50+ data lakes across LATAM and the US.', available: true, qualStatus: 'approved', linkedinConnected: true },
    { id: 't3', name: 'Laura Vega', title: 'ML / AI Engineer', country: '🇦🇷 Argentina', rate: 155, rating: 5.0, jobs: 29, skills: ['PyTorch','SageMaker','MLflow','LangChain','RAG'], initials: 'LV', color: '#0D9488', cat: 'ai', bio: 'ML researcher turned production engineer. SageMaker & Bedrock specialist. Gen AI expert.', available: true, qualStatus: 'approved', linkedinConnected: false },
    { id: 't4', name: 'Diego Rios', title: 'Data Engineer', country: '🇧🇷 Brasil', rate: 120, rating: 4.7, jobs: 44, skills: ['Snowflake','dbt','Airflow','Spark','Kafka'], initials: 'DR', color: '#B45309', cat: 'data', bio: 'Modern data stack specialist. Snowflake certified. Pipelines processing 10B+ rows daily.', available: false, qualStatus: 'approved', linkedinConnected: true },
    { id: 't5', name: 'Ana Torres', title: 'Salesforce Developer', country: '🇨🇱 Chile', rate: 110, rating: 4.9, jobs: 61, skills: ['Apex','Flows','Integration','REST API','LWC'], initials: 'AT', color: '#BE185D', cat: 'salesforce', bio: 'Apex developer with deep integration expertise. 5x Salesforce certified.', available: true, qualStatus: 'approved', linkedinConnected: true },
    { id: 't6', name: 'Luis Mendez', title: 'Cloud Architect', country: '🇵🇪 Perú', rate: 175, rating: 4.8, jobs: 33, skills: ['AWS','Terraform','CDK','EKS','Lambda'], initials: 'LM', color: '#D97706', cat: 'aws', bio: 'AWS Certified Solutions Architect Pro + DevOps Pro. IaC and multi-account specialist.', available: true, qualStatus: 'approved', linkedinConnected: false },
    { id: 't7', name: 'Valentina Ruiz', title: 'Full-Stack Engineer', country: '🇨🇴 Colombia', rate: 95, rating: 4.8, jobs: 28, skills: ['React','Node.js','TypeScript','PostgreSQL','AWS'], initials: 'VR', color: '#0891B2', cat: 'fullstack', bio: 'Product-focused full-stack dev. Delivered 10+ SaaS MVPs for LatAm startups.', available: true, qualStatus: 'approved', linkedinConnected: true },
    { id: 't8', name: 'Rodrigo Salazar', title: 'DevOps Engineer', country: '🇲🇽 México', rate: 125, rating: 4.7, jobs: 21, skills: ['Kubernetes','Terraform','GitOps','Datadog','GitHub Actions'], initials: 'RS', color: '#7C3AED', cat: 'devops', bio: 'Kubernetes & GitOps expert. AWS & GCP certified. Reduced deploy times 80%.', available: true, qualStatus: 'approved', linkedinConnected: true },
  ],
  messages: {},
  pendingApplications: [], // for non-invited registrations
};

let APP = null;

function loadDB() {
  try {
    const saved = localStorage.getItem(DB_KEY);
    if (saved) {
      const p = JSON.parse(saved);
      const m = { ...SEED, ...p };
      m.projects = p.projects || SEED.projects;
      m.talent   = p.talent   || SEED.talent;
      SEED.talent.forEach(st => { if (!m.talent.find(t => t.id === st.id)) m.talent.push(st); });
      return m;
    }
  } catch(e) {}
  return JSON.parse(JSON.stringify(SEED));
}

function saveDB() { try { localStorage.setItem(DB_KEY, JSON.stringify(APP)); } catch(e) {} }
function initDB() { APP = loadDB(); }

function getUser(id)       { return APP.users[id] || null; }
function getCurrentUser()  { return APP.currentUserId ? getUser(APP.currentUserId) : null; }
function isFreelancer()    { return getCurrentUser()?.role === 'freelancer'; }
function isClient()        { return getCurrentUser()?.role === 'client'; }
function getProjects(f='all') { let p=APP.projects.filter(x=>x.status==='open'); if(f!=='all')p=p.filter(x=>x.category===f); return p; }
function getProject(id)    { return APP.projects.find(p => p.id === id); }
function getTalent(f='all') { let t=APP.talent; if(f!=='all')t=t.filter(x=>x.cat===f); return t; }
function generateId(p='id') { return p+'_'+Date.now()+'_'+Math.random().toString(36).slice(2,7); }
function formatCurrency(n)  { return '$'+Number(n).toLocaleString(); }
function timeAgo(d) {
  const s=(Date.now()-new Date(d).getTime())/1000;
  if(s<3600)return Math.floor(s/60)+'m ago';
  if(s<86400)return Math.floor(s/3600)+'h ago';
  if(s<604800)return Math.floor(s/86400)+'d ago';
  return new Date(d).toLocaleDateString();
}
function getFlagForCountry(c) {
  const f={'México':'🇲🇽','Colombia':'🇨🇴','Argentina':'🇦🇷','Brasil':'🇧🇷','Chile':'🇨🇱','Perú':'🇵🇪','Uruguay':'🇺🇾','Ecuador':'🇪🇨','Venezuela':'🇻🇪','United States':'🇺🇸','España':'🇪🇸'};
  for(const[k,v] of Object.entries(f)){if(c?.includes(k))return v;} return '🌎';
}
function isValidInviteCode(code) { return !code || VALID_CODES.includes(code.trim().toUpperCase()); }
