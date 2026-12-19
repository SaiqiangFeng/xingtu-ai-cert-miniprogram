const glossary = require('../data/glossary');
const { getCert } = require('../config/certifications');

const _cache = {};

function normalizeProvenance(q, certId) {
  const id = q.id || '';
  const cert = getCert(certId);
  let origin = 'original_authored';
  let originLabel = '平台原创精编';
  let nature = 'mock_practice';
  let natureLabel = '场景模拟';
  let verificationStatus = 'verified';
  let verificationLabel = '基础已核验';

  if (id.startsWith('ms-aws-')) {
    origin = 'open_source_community';
    originLabel = 'CloudCertPrep (MIT 开源社区)';
    nature = 'mock_practice';
    natureLabel = '双语社区模拟';
  } else if (id.startsWith('ms-nv-')) {
    origin = 'open_source_community';
    originLabel = '开源社区课程题库';
    nature = 'mock_practice';
    natureLabel = '双语社区模拟';
  } else if (id.startsWith('pred-')) {
    origin = 'original_authored';
    originLabel = '2026 考纲趋势自编';
    nature = 'predicted_2026';
    natureLabel = '2026 趋势预测';
    verificationStatus = 'pending_review';
    verificationLabel = '预测题 · 持续复核';
  } else if (id.startsWith('gb-')) {
    origin = 'original_authored';
    originLabel = '2026 新服务场景题';
    nature = 'mock_practice';
    natureLabel = '场景模拟';
  } else if (id.startsWith('user-')) {
    origin = 'user_imported';
    originLabel = '用户自定义导入';
    nature = 'user_custom';
    natureLabel = '个人练习';
    verificationStatus = 'pending_review';
    verificationLabel = '待核验';
  } else if (q.sourceTier === 'OFFICIAL') {
    origin = 'official_public';
    originLabel = '官方公开考纲风格';
    nature = 'official_style';
    natureLabel = '官方风格模拟';
  }

  return {
    origin,
    originLabel,
    nature,
    natureLabel,
    verificationStatus,
    verificationLabel,
    syllabusVersion: cert.syllabusVersion,
    cognitiveLevel: q.cognitiveLevel || (q.type === 'multiple' ? 'scenario' : (id.startsWith('pred-') ? 'architecture' : 'contrast')),
    knowledgeNodeId: q.cardId || `${q.domain || 'G1'}-core`
  };
}

function loadCertBundle(certId) {
  if (_cache[certId]) return _cache[certId];
  let questions = [];
  let cards = [];
  let tutorials = [];

  if (certId === 'AWS_AIF_C01') {
    questions = require('../data/aws_aif_c01_questions');
    const cMod = require('../data/aws_aif_c01_cards');
    cards = Array.isArray(cMod) ? cMod : (cMod.cards || []);
    tutorials = require('../data/aws_tutorials');
  } else if (certId === 'NVIDIA_NCA_GENL') {
    questions = require('../data/nvidia_nca_genl_questions');
    const cMod = require('../data/nvidia_nca_genl_cards');
    cards = Array.isArray(cMod) ? cMod : (cMod.cards || []);
    tutorials = require('../data/nvidia_tutorials');
  }

  const normalizedQuestions = questions.map(q => ({
    ...q,
    type: q.type === 'multi' ? 'multiple' : (q.type || 'single'),
    provenance: q.provenance || normalizeProvenance(q, certId)
  }));

  _cache[certId] = {
    cert: getCert(certId),
    questions: normalizedQuestions,
    cards,
    tutorials
  };
  return _cache[certId];
}

function getGlossary() {
  if (Array.isArray(glossary)) return glossary;
  return Object.keys(glossary).map(term => {
    const val = glossary[term];
    if (typeof val === 'string') return { term, zh: '', brief: val, trigger: '' };
    return {
      term,
      zh: val.zh || val.cn || '',
      brief: val.plain || val.brief || val.desc || val.def || val.explanation || '',
      trigger: val.trigger || ''
    };
  });
}

module.exports = { loadCertBundle, normalizeProvenance, getGlossary };
