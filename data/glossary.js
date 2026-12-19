// v7 中英双语考纲术语表（含 2026 新增 AWS/NVIDIA 术语）
module.exports = {
  "Amazon Bedrock": {
    "en": "Amazon Bedrock",
    "zh": "亚马逊基岩（全托管基础模型平台）",
    "plain": "不用买显卡、不搭服务器，直接通过统一 API 调用 Claude、Llama、Titan 等主流大模型的无服务器平台。",
    "trigger": "看到「无服务器(Serverless)调基础模型」「快速对比多家 FM」「Knowledge Bases / Agents / Guardrails」→ Bedrock。"
  },
  "Amazon SageMaker AI": {
    "en": "Amazon SageMaker AI",
    "zh": "全生命周期机器学习平台",
    "plain": "给专业算法/数据团队用来从零训练、深度调参、部署和监控自定义 ML 模型的“重型工厂”。",
    "trigger": "看到「从零训练」「自定义算法/容器」「超参数调优」「Clarify / Model Monitor / Ground Truth」→ SageMaker。"
  },
  "RAG": {
    "en": "Retrieval-Augmented Generation (RAG)",
    "zh": "检索增强生成",
    "plain": "让大模型“开卷考试”：先从企业最新向量知识库搜出相关段落，再喂给模型生成答案，不改模型权重。",
    "trigger": "看到「实时/频繁更新的私有数据」「减少幻觉」「成本低且不重训模型」→ RAG。"
  },
  "Guardrails": {
    "en": "Amazon Bedrock Guardrails",
    "zh": "Bedrock 安全护栏",
    "plain": "大模型对话的“安检门”，自动拦截有害/暴力内容、屏蔽禁止话题(Denied Topics)并遮蔽 PII 个人隐私。",
    "trigger": "看到「对话实时拦截有害词」「禁止讨论竞品/理财」「遮蔽手机号/身份证」→ Bedrock Guardrails。"
  },
  "LoRA": {
    "en": "LoRA (Low-Rank Adaptation)",
    "zh": "低秩自适应（高效参数微调 PEFT）",
    "plain": "冻结大模型绝大部分原参数，只外挂极小的低秩矩阵补丁来训练，显存开销骤降。",
    "trigger": "看到「显存受限」「低成本微调大模型」「PEFT 参数高效微调」→ LoRA / QLoRA。"
  },
  "Temperature": {
    "en": "Temperature（温度参数）",
    "zh": "推理随机性/创造力旋钮",
    "plain": "调低（接近 0）回答严谨稳定；调高（0.8–1.0）更有创意但也更容易胡说。",
    "trigger": "「法律/客服/事实核对要一致」→ 调低 Temperature；「广告/故事创意」→ 调高 Temperature。"
  },
  "Top-P": {
    "en": "Top-P (Nucleus Sampling)",
    "zh": "核采样概率阈值",
    "plain": "只从累积概率达到 P（如 0.9）的最可能候选词里抽样，避免模型选到极低概率的离谱词。",
    "trigger": "与 Temperature、Top-K 同属推理采样参数；调低 Top-P 让回答更聚焦保守。"
  },
  "Hallucination": {
    "en": "Hallucination（幻觉）",
    "zh": "大模型一本正经胡说八道",
    "plain": "模型基于概率拼接出听起来很合理、但完全违背事实或凭空捏造的内容。",
    "trigger": "降幻觉三板斧：RAG 挂接权威文档 + 调低 Temperature + 提示词允许回答“不知道”。"
  },
  "Embedding": {
    "en": "Embedding（词向量/嵌入）",
    "zh": "把文字/图片变成表达语义的数字向量",
    "plain": "意思相近的两句话变成向量后空间距离很近，是向量数据库与语义检索的基础。",
    "trigger": "看到「语义搜索」「向量数据库」「相似度计算」→ Embedding 模型（如 Titan Embeddings）。"
  },
  "Amazon Textract": {
    "en": "Amazon Textract",
    "zh": "智能文档提取（OCR 升级版）",
    "plain": "专门从扫描件、PDF、发票、表单里自动抠出文字、表格与键值对。",
    "trigger": "看到「扫描 PDF」「发票/保单/表单」「提取表格与字段」→ Textract。"
  },
  "Amazon Comprehend": {
    "en": "Amazon Comprehend",
    "zh": "自然语言处理(NLP)托管服务",
    "plain": "分析纯文本的情绪倾向、关键词、命名实体(NER)、语种和 PII 隐私信息。",
    "trigger": "看到「客户评论情感分析」「提取实体」「纯文本 PII 检测」→ Comprehend。"
  },
  "Amazon Rekognition": {
    "en": "Amazon Rekognition",
    "zh": "图像与视频视觉分析",
    "plain": "自动识别图片/视频里的物体、场景、人脸、文字以及违规画面审核。",
    "trigger": "看到「图片/视频审核」「物体识别」「人脸比对」→ Rekognition。"
  },
  "Amazon Kendra": {
    "en": "Amazon Kendra",
    "zh": "企业级智能搜索引擎",
    "plain": "用自然语言搜索企业内部多个数据源（SharePoint、S3、Confluence 等）并精准定位答案。",
    "trigger": "看到「企业多源文档智能搜索」「直接作为 RAG 检索器」→ Kendra。"
  },
  "Amazon Q": {
    "en": "Amazon Q (Business / Developer)",
    "zh": "AWS 开箱即用生成式 AI 助手",
    "plain": "Q Business 给企业员工免代码连内网问答；Q Developer 给程序员写代码、查错和版本升级。",
    "trigger": "「免开发企业员工 AI 助手」→ Q Business；「IDE 辅助编程/代码重构」→ Q Developer。"
  },
  "SageMaker Clarify": {
    "en": "Amazon SageMaker Clarify",
    "zh": "偏差检测与模型可解释性工具",
    "plain": "查出训练数据和模型预测中的歧视偏差(Bias)，并用 SHAP 值解释哪些特征最影响结果。",
    "trigger": "看到「检测偏见(Bias)」「特征重要性」「可解释性(Explainability)」→ SageMaker Clarify。"
  },
  "SageMaker Model Monitor": {
    "en": "Amazon SageMaker Model Monitor",
    "zh": "生产模型质量与数据漂移监控",
    "plain": "模型上线后持续监控输入分布与预测质量，发生 Data Drift 时自动告警。",
    "trigger": "看到「生产环境监控」「数据漂移(Data Drift)」「模型衰退告警」→ Model Monitor。"
  },
  "Amazon A2I": {
    "en": "Amazon Augmented AI (A2I)",
    "zh": "人在回路(Human-in-the-loop)人工复核",
    "plain": "当 AI 预测置信度低于设定阈值时，自动把样本推送给人工审核员兜底。",
    "trigger": "看到「置信度低转人工复核」「Human-in-the-loop」→ Amazon A2I。"
  },
  "Amazon Macie": {
    "en": "Amazon Macie",
    "zh": "S3 敏感数据发现服务",
    "plain": "自动扫描并发现 Amazon S3 中意外存放的个人隐私（PII）或敏感信息的安全服务。",
    "trigger": "看到“发现 S3 对象存储里不该出现的身份证号/PII”秒选 Macie。"
  },
  "Shared Responsibility Model": {
    "en": "AWS Shared Responsibility Model",
    "zh": "AWS 责任共担模型",
    "plain": "AWS 负责“云本身的安全”（机房、硬件、托管底层）；客户负责“云里的安全”（数据、IAM 权限、加密配置、Prompt 合规）。",
    "trigger": "「谁负责数据加密/IAM/Prompt 合规」→ 客户；「谁负责物理机房/底层硬件」→ AWS。"
  },
  "AWS PrivateLink": {
    "en": "AWS PrivateLink",
    "zh": "私有网络直连服务",
    "plain": "让访问 AWS 模型或云服务的流量完全留在私有网络内，不经过公网暴露。",
    "trigger": "看到“访问模型接口但流量不能走公网”秒选 PrivateLink。"
  },
  "TensorRT-LLM": {
    "en": "NVIDIA TensorRT-LLM",
    "zh": "英伟达大模型推理加速引擎",
    "plain": "针对 NVIDIA GPU 编译优化大模型推理，支持 FP8/INT8/INT4 量化、算子融合、连续批处理与 KV Cache 优化。",
    "trigger": "NCA-GENL 高频：看到「GPU 推理加速」「降低首字延迟 TTFT」「FP8 量化编译」→ TensorRT-LLM。"
  },
  "NVIDIA NeMo": {
    "en": "NVIDIA NeMo Framework",
    "zh": "英伟达端到端大模型定制框架",
    "plain": "覆盖数据清洗（NeMo Curator）、预训练、SFT/LoRA/RLHF 对齐、对话护栏（NeMo Guardrails）的全栈工具箱。",
    "trigger": "NCA-GENL 高频：看到「端到端定制/微调 LLM」「数据去重清洗」「对话安全护栏」→ NeMo。"
  },
  "NeMo Guardrails": {
    "en": "NVIDIA NeMo Guardrails",
    "zh": "英伟达可编程对话护栏",
    "plain": "开源工具包，通过 Colang 规则给 LLM 加上主题限制、防越狱、事实核查和安全边界。",
    "trigger": "NCA-GENL 高频：看到「可控对话流」「阻止偏离主题/越狱」「开源护栏」→ NeMo Guardrails。"
  },
  "NeMo Curator": {
    "en": "NVIDIA NeMo Curator",
    "zh": "GPU 加速大规模语料清洗工具",
    "plain": "专门在 GPU 上高速完成海量预训练/微调文本的去重、质量过滤、语种识别与 PII 脱敏。",
    "trigger": "NCA-GENL 高频：看到「海量文本去重」「语料清洗」「训练前 PII 过滤」→ NeMo Curator。"
  },
  "Triton Inference Server": {
    "en": "NVIDIA Triton Inference Server",
    "zh": "英伟达高性能推理服务框架",
    "plain": "统一托管 PyTorch、TensorFlow、ONNX、TensorRT-LLM 等多框架模型，支持动态批处理与并发调度。",
    "trigger": "NCA-GENL 高频：看到「多框架模型统一部署」「动态批处理(Dynamic Batching)」「模型集成管道」→ Triton。"
  },
  "NVIDIA NIM": {
    "en": "NVIDIA NIM (Inference Microservices)",
    "zh": "英伟达开箱即用推理微服务",
    "plain": "把大模型与 TensorRT-LLM/Triton 打包成标准容器，提供兼容 OpenAI 的 API，云端和本地 GPU 一键跑起来。",
    "trigger": "NCA-GENL 高频：看到「容器化一键部署」「兼容 OpenAI 标准 API」「跨云/本地便携」→ NIM。"
  },
  "RAPIDS / cuDF": {
    "en": "NVIDIA RAPIDS (cuDF / cuML)",
    "zh": "GPU 加速数据科学套件",
    "plain": "cuDF 像 Pandas 一样写代码但在 GPU 上跑表格清洗；cuML 像 Scikit-learn 一样在 GPU 上跑传统 ML。",
    "trigger": "NCA-GENL 高频：看到「Pandas 太慢要 GPU 加速数据清洗」→ cuDF / RAPIDS。"
  },
  "KV Cache": {
    "en": "KV Cache（键值缓存）",
    "zh": "自回归推理加速缓存",
    "plain": "大模型逐字生成时，把之前 Token 算过的 Key/Value 存进显存复用，避免每生成一个字都重算整篇上文。",
    "trigger": "NCA-GENL 高频：看到「减少自回归重复计算」「长上下文显存占用大」→ KV Cache / PagedAttention。"
  },
  "RLHF / DPO": {
    "en": "RLHF & DPO（人类偏好对齐）",
    "zh": "让模型说话更符合人类价值观与偏好",
    "plain": "RLHF 需额外训一个奖励模型(Reward Model)再用 PPO 优化；DPO 省掉奖励模型直接用“好回答 vs 差回答”成对数据优化。",
    "trigger": "NCA-GENL 高频：看到「无需单独训练奖励模型实现人类偏好对齐」→ DPO。"
  },
  "Quantization": {
    "en": "Quantization（模型量化 FP8 / INT8 / INT4）",
    "zh": "降低权重数值精度换取省显存与提速",
    "plain": "把 16 位浮点数(FP16)压缩成 8 位或 4 位整数，显存减半甚至减至 1/4，推理更快且精度损失极小。",
    "trigger": "看到「单卡显存放不下大模型」「压缩模型体积并加速推理」→ Quantization（量化）。"
  },
  "Perplexity": {
    "en": "Perplexity（困惑度 PPL）",
    "zh": "语言模型预测下一个词的“迷茫程度”",
    "plain": "数值越低越好！代表模型对测试语料越不困惑、预测下一个 Token 越准。",
    "trigger": "NCA-GENL 高频：看到「评估预训练语言模型流畅度/预测能力，越低越好」→ Perplexity。"
  },
  "Megatron-LM": {
    "en": "NVIDIA Megatron-LM",
    "zh": "超大模型分布式并行训练框架",
    "plain": "通过张量并行(Tensor Parallelism)和流水线并行(Pipeline Parallelism)，把千亿参数模型切分到成百上千张 GPU 上训练。",
    "trigger": "NCA-GENL 高频：看到「千亿模型多机多卡并行训练」「张量并行/流水线并行」→ Megatron-LM。"
  },
  "Amazon Nova": {
    "en": "Amazon Nova",
    "zh": "亚马逊 Nova 基础模型系列",
    "plain": "亚马逊自研的新一代基础模型家族（文本/多模态），通常通过 Amazon Bedrock 调用。",
    "trigger": "考题区分“模型”与“平台”时：Nova 是模型，Bedrock 是调用通道。"
  },
  "Amazon Quick": {
    "en": "Amazon Quick",
    "zh": "Amazon Quick 生成式工作台",
    "plain": "面向业务人员的生成式工作台（由 QuickSight 演进而来），用自然语言连接业务数据、做分析与自动化。",
    "trigger": "看到“业务人员用自然语言连数据做分析与工作流”优先选 Quick，别选 SageMaker。"
  },
  "Kiro": {
    "en": "Kiro",
    "zh": "Kiro 智能体开发环境",
    "plain": "面向开发者的带智能体 IDE，用于整理开发规格并与智能体协作编写、修改软件代码。",
    "trigger": "看到“开发者在带智能体的环境里写软件定规格”选 Kiro。"
  },
  "Strands Agents": {
    "en": "Strands Agents",
    "zh": "Strands 智能体开源工具包",
    "plain": "用代码编写智能体的开源框架：指定模型、提示和工具，让模型决定何时调用工具。",
    "trigger": "区分：Strands 偏“写出来”，Bedrock AgentCore 偏“放进生产安全跑起来”。"
  },
  "Amazon Bedrock AgentCore": {
    "en": "Amazon Bedrock AgentCore",
    "zh": "Bedrock 智能体生产托管平台",
    "plain": "把智能体安全投入生产的托管平台，提供运行时、身份、记忆、工具连接、策略拦截与可观测性。",
    "trigger": "看到“在生产环境安全运行并约束智能体工具调用权限”选 AgentCore。"
  },
  "AWS Transform": {
    "en": "AWS Transform",
    "zh": "AWS 智能体迁移改造服务",
    "plain": "使用智能体帮企业完成服务器迁移、旧应用现代化改造和减少技术债的服务。",
    "trigger": "看到“用智能体改造老旧系统与技术债”选 AWS Transform。"
  },
  "MCP": {
    "en": "Model Context Protocol (MCP)",
    "zh": "模型上下文协议",
    "plain": "让智能体以统一标准方式连接外部工具与数据源的开放协议，避免每个系统写一套私有插头。",
    "trigger": "看到“智能体用统一协议连接外部工具与系统”即指 MCP。"
  },
  "AWS Artifact": {
    "en": "AWS Artifact",
    "zh": "云平台合规报告门户",
    "plain": "用于自助下载 AWS 官方合规报告（如 SOC、ISO）和协议文档以应对审计的服务。",
    "trigger": "审计员要“云平台侧合规报告文档”选 Artifact；要“谁调了 API”选 CloudTrail。"
  },
  "AWS Config": {
    "en": "AWS Config",
    "zh": "资源配置合规检查服务",
    "plain": "持续记录并评估 AWS 资源配置是否偏离既定安全与合规规则。",
    "trigger": "CloudTrail 记“谁调了 API”，Config 查“资源配置还在不在规矩里”。"
  },
  "spaCy": {
    "en": "spaCy",
    "zh": "Python 常规 NLP 库",
    "plain": "用于分词、词性标注、命名实体识别（如抽人名/订单号）的高效 Python 自然语言处理库。",
    "trigger": "NCA-GENL 考“从句子抽实体而非生成长文”选 spaCy。"
  },
  "Keras": {
    "en": "Keras",
    "zh": "高层神经网络接口",
    "plain": "用于快速搭建神经网络层并训练传统深度学习模型的高层 Python API。",
    "trigger": "看到“高层接口搭神经网络训练”选 Keras，别和 NumPy 或向量库混淆。"
  },
  "BERTScore": {
    "en": "BERTScore",
    "zh": "基于嵌入的语义评估指标",
    "plain": "用上下文嵌入比较生成文本与参考文本在语义上是否接近，而不只数表面相同词汇。",
    "trigger": "ROUGE 看摘要词面重叠，BLEU 看翻译重叠，BERTScore 看语义接近度。"
  },
  "解释方差": {
    "en": "Explained Variance",
    "zh": "解释方差比例",
    "plain": "回归评估指标，衡量模型解释了目标变量中多少比例的起伏波动。",
    "trigger": "回归看误差与解释方差，分类看查准率/查全率/F1。"
  },
  "数据泄漏": {
    "en": "Data Leakage",
    "zh": "数据泄漏",
    "plain": "训练特征中混入了预测时尚不可知的事后信息，或拿测试集反复调参，导致离线虚高、线上失效。",
    "trigger": "看到“线下好得出奇、上线失效”或“用测试集挑超参”即数据泄漏。"
  }
};
