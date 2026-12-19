// 多厂商认证配置化注册表（支持未来无缝接入 Google Cloud / Microsoft / Hugging Face）
const CERTIFICATIONS = {
  AWS_AIF_C01: {
    id: 'AWS_AIF_C01',
    vendor: 'Amazon Web Services',
    shortName: 'AWS AIF-C01',
    fullName: 'AWS Certified AI Practitioner',
    productType: 'official_cert_prep',
    productTypeLabel: '官方认证备考',
    status: 'active',
    syllabusVersion: 'v1.1 (2026)',
    examMeta: {
      durationMin: 90,
      questionCount: 65,
      passingScore: '700 / 1000',
      fee: 'USD $100',
      language: '支持简体中文 / 英文',
      validity: '以 AWS 官方最新政策为准（通常 3 年）',
      officialGuideUrl: 'https://docs.aws.amazon.com/zh_cn/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.pdf'
    },
    readinessThresholds: { cohortJoin: 75, cohortFull: 85, guideCandidate: 90 },
    domains: [
      { id: 'D1', name: 'AI 与机器学习基础', weight: 20 },
      { id: 'D2', name: '生成式 AI 基础', weight: 24 },
      { id: 'D3', name: '基础模型企业级应用', weight: 28 },
      { id: 'D4', name: '负责任 AI 指南', weight: 14 },
      { id: 'D5', name: '安全、合规与云治理', weight: 14 }
    ]
  },
  NVIDIA_NCA_GENL: {
    id: 'NVIDIA_NCA_GENL',
    vendor: 'NVIDIA',
    shortName: 'NVIDIA NCA-GENL',
    fullName: 'NVIDIA-Certified Associate: Generative AI LLMs',
    productType: 'official_cert_prep',
    productTypeLabel: '官方认证备考',
    status: 'active',
    syllabusVersion: '2025/2026',
    examMeta: {
      durationMin: 60,
      questionCount: 55,
      passingScore: '以官方成绩单为准',
      fee: 'RMB 960（中国区线下）/ USD $125（全球线上）',
      language: '中国区支持中文 / 英文',
      validity: '发布前以 NVIDIA 官方最新政策核验',
      officialGuideUrl: 'https://www.nvidia.cn/training/certification/generative-ai-llm-associate/'
    },
    readinessThresholds: { cohortJoin: 75, cohortFull: 85, guideCandidate: 90 },
    domains: [
      { id: 'N1', name: '核心 ML 与 AI 原理', weight: 30 },
      { id: 'N2', name: '软件开发与 NVIDIA 生态', weight: 24 },
      { id: 'N3', name: '实验设计与评估', weight: 22 },
      { id: 'N4', name: '数据分析与预处理', weight: 14 },
      { id: 'N5', name: '可信 AI 与护栏', weight: 10 }
    ]
  },
  GCP_GENAI_LEADER: {
    id: 'GCP_GENAI_LEADER',
    vendor: 'Google Cloud',
    shortName: 'Google Cloud GenAI',
    fullName: 'Google Cloud Skills Boost & Generative AI 路径',
    productType: 'official_skill_course',
    productTypeLabel: '官方技能课程（规划中）',
    status: 'coming_soon',
    syllabusVersion: 'v9.x 接入预留',
    examMeta: { durationMin: 60, questionCount: 50, passingScore: '待接入', fee: '以官方为准', language: '英文 / 中文辅助', validity: '按课程徽章规则' },
    readinessThresholds: { cohortJoin: 75, cohortFull: 85, guideCandidate: 90 },
    domains: []
  },
  AZURE_AI_900: {
    id: 'AZURE_AI_900',
    vendor: 'Microsoft',
    shortName: 'Microsoft AI Skills',
    fullName: 'Microsoft Learn AI 学习与认证路径（具体考试待核验）',
    productType: 'official_cert_prep',
    productTypeLabel: '官方认证备考（规划中）',
    status: 'coming_soon',
    syllabusVersion: 'v9.x 接入预留',
    examMeta: { durationMin: 45, questionCount: 45, passingScore: '700 / 1000', fee: '以官方为准', language: '支持简体中文', validity: '以微软官方为准' },
    readinessThresholds: { cohortJoin: 75, cohortFull: 85, guideCandidate: 90 },
    domains: []
  },
  HF_LLM_COURSE: {
    id: 'HF_LLM_COURSE',
    vendor: 'Hugging Face',
    shortName: 'Hugging Face LLM',
    fullName: 'Hugging Face 开源大模型实战路径',
    productType: 'platform_course',
    productTypeLabel: '开源技能体系（规划中）',
    status: 'coming_soon',
    syllabusVersion: 'v9.x 接入预留',
    examMeta: { durationMin: 0, questionCount: 0, passingScore: '实践项目核验', fee: '免费开源', language: '英文 / 中文导读', validity: '长期有效' },
    readinessThresholds: { cohortJoin: 75, cohortFull: 85, guideCandidate: 90 },
    domains: []
  }
};

function getCertList() {
  return Object.keys(CERTIFICATIONS).map(k => CERTIFICATIONS[k]);
}

function getActiveCerts() {
  return getCertList().filter(c => c.status === 'active');
}

function getCert(certId) {
  return CERTIFICATIONS[certId] || CERTIFICATIONS.AWS_AIF_C01;
}

module.exports = { CERTIFICATIONS, getCertList, getActiveCerts, getCert };
