// v7 官方考纲中文白话精讲（含 2026 新考纲速补与易混服务速查）
module.exports = [
  {
    "id": "nv-tut-1",
    "exam": "NVIDIA_NCA_GENL",
    "domain": "N1",
    "chapter": "第 1 章",
    "title": "核心 ML 与大语言模型原理（占分 30% · 最高权重）",
    "officialSource": "对齐 NVIDIA NCA-GENL 官方考纲 Domain 1 + 推荐阅读《Attention Is All You Need》《LoRA》《P-Tuning》",
    "readMinutes": 7,
    "sections": [
      {
        "heading": "1. Transformer 三大架构变体与自回归机制",
        "body": "英伟达考试比 AWS 更偏工程原理，必须分清 Transformer 的三种形态：\n• Encoder-only（如 BERT/RoBERTa）：双向上下文理解，最适合文本分类、命名实体识别和提取 Embedding 向量。\n• Decoder-only（如 GPT/Llama）：现代主流大模型架构，采用自回归（Autoregressive）方式，根据上文逐个 Token 接龙生成下文。\n• Encoder-Decoder（如 T5/BART）：擅长机器翻译和序列到序列摘要。\n因为自注意力是并行计算的，必须依靠位置编码（Positional Encoding / RoPE）让模型知道词的先后顺序；分词常采用 BPE 等子词算法，既控制词表规模又能优雅拆分生僻词。",
        "analogy": "类比：Encoder 是“阅读理解学霸”，Decoder 是“即兴演讲高手”，位置编码是给打乱的字牌标上 1-2-3 页码。",
        "pitfall": "考场避坑：题目问“为什么 Transformer 需要位置编码”→ 因为自注意力本身并行处理，不含序列顺序信息。"
      },
      {
        "heading": "2. 训练稳定性与防过拟合基础",
        "body": "神经网络靠反向传播与梯度下降最小化损失函数（Loss）。学习率（Learning Rate）太大容易震荡发散（NaN），太小收敛极慢；梯度爆炸用梯度裁剪（Gradient Clipping）兜底。训练损失一直降而验证损失开始抬头就是过拟合，标准解法四件套：早停（Early Stopping）、Dropout（随机丢弃部分神经元）、L2 正则化（Weight Decay 惩罚过大权重）和数据增强。",
        "analogy": "类比：学习率是下山步幅——步子太大直接跨过山谷摔出去，步子太小天黑也走不到谷底。",
        "pitfall": "考场避坑：Python 生态工具也要认得脸熟：NumPy 做数值矩阵、spaCy 做传统 NLP 分词实体、scikit-learn 做传统 ML、Hugging Face Datasets 管语料集、Milvus 是常见开源向量数据库。"
      },
      {
        "heading": "3. LLM 定制与人类偏好对齐（SFT / LoRA / QLoRA / P-Tuning / DPO）",
        "body": "预训练出来的基座模型只会“续写文本”，要变成听话的助手需走三步：先做 SFT（监督指令微调）教会它听懂指令；显存不够时用 PEFT 参数高效微调——最经典的是 LoRA（冻结原权重、只训低秩矩阵）和 QLoRA（4-bit 量化 + LoRA），以及官方推荐阅读里的 P-Tuning（在输入端训练连续可学习软提示向量）。最后一步是人类偏好对齐：传统 RLHF 需要额外训一个奖励模型并用 PPO 优化，流程重；DPO（直接偏好优化）省掉奖励模型，直接拿“好回答 vs 差回答”成对数据优化，更轻更稳。",
        "analogy": "类比：全参微调像“把整栋房子推倒重装”，LoRA 像“只换软装和定制柜”，DPO 像“直接给厨师对比两盘菜说哪盘更好吃，省去请专职美食评委（奖励模型）”。",
        "pitfall": "考场避坑：看到“无需单独训练奖励模型实现人类偏好对齐”秒选 DPO；看到“单卡 24G 显存微调大模型”秒选 QLoRA/LoRA。"
      }
    ],
    "terms": [
      "LoRA",
      "RLHF / DPO",
      "Embedding",
      "RAG"
    ]
  },
  {
    "id": "nv-tut-2",
    "exam": "NVIDIA_NCA_GENL",
    "domain": "N2",
    "chapter": "第 2 章",
    "title": "软件开发与 NVIDIA 全栈生态（占分 24% · 核心拉分项）",
    "officialSource": "对齐 NVIDIA NCA-GENL 官方考纲 Domain 2 + NVIDIA AI Enterprise / ONNX 官方文档",
    "readMinutes": 7,
    "sections": [
      {
        "heading": "1. 英伟达 GenAI 四大金刚（必须滚瓜烂熟）",
        "body": "这是 NCA-GENL 区别于其他考试最核心的得分点，按从开发到上线记住四件套：\n1）NVIDIA NeMo：端到端大模型定制框架，覆盖语料清洗（NeMo Curator）、预训练、微调对齐和对话护栏（NeMo Guardrails）。\n2）TensorRT-LLM：GPU 底层推理编译加速引擎，靠 FP8/INT8/INT4 量化、算子融合与连续批处理把推理延迟压到极致。\n3）Triton Inference Server：生产级多框架推理服务器，可同时托管 PyTorch、ONNX、TensorRT-LLM 等模型，支持动态批处理（Dynamic Batching）提高 GPU 利用率。\n4）NVIDIA NIM：把上述优化好的模型和引擎直接打包成标准容器微服务，提供兼容 OpenAI 的 REST API，云端和本地 GPU 一键跑通。",
        "analogy": "类比：NeMo 是“整车研发厂”，TensorRT-LLM 是“涡轮增压调校”，Triton 是“高速多车道调度站”，NIM 是“加满油拿到钥匙直接开走的成品车”。",
        "pitfall": "考场避坑：不要把 NIM 和 NeMo 搞混——要“训练定制”找 NeMo，要“开箱即用容器化标准 API 部署”找 NIM。"
      },
      {
        "heading": "2. 大模型推理加速三大底层机制（KV Cache / 量化 / 连续批处理）",
        "body": "线上部署 LLM 绕不开三大性能瓶颈与解法：\n• KV Cache（键值缓存）：自回归每生成一个新字，不用把前面几千字重算一遍，直接复用缓存在显存里的历史 Key/Value，大幅提速（但长上下文会吃显存）。\n• Quantization（量化）：把 FP16 权重压缩成 FP8/INT8/INT4，显存减半甚至省 75%，推理显著提速。\n• Continuous / In-flight Batching（连续批处理）：不等同一批里最长的那条回答生成完，谁先结束立刻腾出槽位塞进新请求，消除 GPU 空转。\n延迟指标分清：用户等第一个字蹦出来叫 TTFT（首字延迟），后面吐字速度看 TPOT/ITL。",
        "analogy": "类比：KV Cache 就像做连加题把前 100 项的和记在草稿纸上，加第 101 项时直接拿来用，不用从 1 重头加。",
        "pitfall": "考场避坑：看到“跨框架/跨硬件转换模型格式（如 PyTorch 转到 PC/边缘推理）”选 ONNX；看到“千亿模型多机多卡张量并行/流水线并行训练”选 Megatron-LM。"
      }
    ],
    "terms": [
      "NVIDIA NeMo",
      "TensorRT-LLM",
      "Triton Inference Server",
      "NVIDIA NIM",
      "KV Cache",
      "Quantization",
      "Megatron-LM"
    ]
  },
  {
    "id": "nv-tut-3",
    "exam": "NVIDIA_NCA_GENL",
    "domain": "N3",
    "chapter": "第 3 章",
    "title": "实验设计与 LLM 评估体系（占分 22%）",
    "officialSource": "对齐 NVIDIA NCA-GENL 官方考纲 Domain 3 + Prompt Engineering & Evaluation 指南",
    "readMinutes": 6,
    "sections": [
      {
        "heading": "1. 语言模型与 RAG 核心评估指标",
        "body": "• Perplexity（困惑度 PPL）：预训练语言模型最经典指标，越低越好，代表模型预测下一个 Token 越有把握。\n• 经典公开基准：MMLU 测多学科综合知识、HumanEval 测代码生成能力、GSM8K 测数学应用题。\n• 开放问答评估：人工给一万条回答打分太贵，常用 LLM-as-a-Judge（用更强模型按清晰评分细则自动打分）配合少量人工抽检校准。\n• RAG 专项评估（RAGAS）：把 RAG 拆成“检索上下文相不相关”和“生成回答是否忠实于原文没瞎编（Faithfulness）”分别打分。",
        "analogy": "类比：Perplexity 像猜字谜时的犹豫程度——越不犹豫（数值越低），说明语感越好。",
        "pitfall": "考场避坑：Perplexity 一定是【越低越好】，题干里说“越高越好”的直接排除！"
      },
      {
        "heading": "2. 科学实验控制、交叉验证与约束解码",
        "body": "做模型/提示词对比实验必须遵守三条军规：① 单一变量原则（消融实验：换 Embedding 时不要顺手改 LLM 和提示词）；② 固定 Random Seed（随机种子）并调低 Temperature 保证结果可复现；③ 小样本用 K-Fold 交叉验证降方差，线上 A/B 测试必须随机均匀分流并等样本量达到统计显著性再拍板。如果程序强依赖合法 JSON 输出，可用结构化输出/约束解码（Guided Decoding）在采样层屏蔽非法字符。",
        "analogy": "类比：A/B 测试把白天流量给 A、半夜流量给 B，就像拿工作日早高峰和周末凌晨比哪条路更通畅，结论完全无效。",
        "pitfall": "考场避坑：同时改动多个因素无法归因效果提升，这是实验设计题最高频的错误选项。"
      }
    ],
    "terms": [
      "Perplexity",
      "Temperature",
      "Top-P",
      "Hallucination"
    ]
  },
  {
    "id": "nv-tut-4",
    "exam": "NVIDIA_NCA_GENL",
    "domain": "N4",
    "chapter": "第 4 章",
    "title": "数据分析与 GPU 语料预处理（占分 14%）",
    "officialSource": "对齐 NVIDIA NCA-GENL 官方考纲 Domain 4 + RAPIDS & NeMo Curator 文档",
    "readMinutes": 5,
    "sections": [
      {
        "heading": "1. GPU 加速数据科学（RAPIDS cuDF / cuML）与 NeMo Curator",
        "body": "传统 CPU 上的 Pandas 和 Scikit-learn 遇到几十 GB 大表格会慢到崩溃。英伟达的 RAPIDS 套件把它们搬到了 GPU 上：cuDF 对应 Pandas（支持零代码改动模式加速表格清洗聚合），cuML 对应 Scikit-learn（GPU 加速传统 ML）。而针对大模型 TB 级非结构化文本语料，使用 NVIDIA NeMo Curator 在 GPU 集群上高速完成精确/模糊去重、低质网页过滤和 PII 脱敏。",
        "analogy": "类比：Pandas 是单人拿算盘对账，RAPIDS cuDF 是几千个会计同时在 GPU 上并行算账。",
        "pitfall": "考场避坑：大表格清洗慢找 RAPIDS cuDF；大模型海量文本去重清洗找 NeMo Curator。"
      },
      {
        "heading": "2. 数据泄露防范、语料去重与 RAG 切块技巧",
        "body": "数据预处理三大高频考点：\n• Data Leakage（数据泄露）：绝不能先对全量数据做均值/方差归一化再切分训练/测试集，必须先切分，再只用训练集统计量去转换测试集。\n• 语料去重（Deduplication）：不只省训练算力，更能防止大模型死记硬背重复段落而在上线后逐字背出训练集隐私。\n• RAG 切块（Chunking）：相邻两块之间设置 Chunk Overlap（如 10%–15% 重叠），防止关键句子在边界被一刀切断。",
        "analogy": "类比：Data Leakage 就像老师把期末考卷原题夹在平时模拟卷里，模拟考 99 分一上考场就露馅。",
        "pitfall": "考场避坑：测试集表现极高但上线一塌糊涂，优先排查 Data Leakage。"
      }
    ],
    "terms": [
      "RAPIDS / cuDF",
      "NeMo Curator",
      "RAG",
      "Embedding"
    ]
  },
  {
    "id": "nv-tut-5",
    "exam": "NVIDIA_NCA_GENL",
    "domain": "N5",
    "chapter": "第 5 章",
    "title": "可信 AI、NeMo Guardrails 与红队测试（占分 10%）",
    "officialSource": "对齐 NVIDIA NCA-GENL 官方考纲 Domain 5 + NeMo Guardrails 开源指南",
    "readMinutes": 4,
    "sections": [
      {
        "heading": "1. 源头治本 + 线上护栏（NeMo Guardrails）+ 红队测试",
        "body": "构建可信企业级 LLM 应用需要三道防线：\n• 源头数据治理：微调前用 NeMo Curator 清除 PII 隐私、过滤毒性与偏见语料。\n• 线上可编程护栏：集成开源的 NVIDIA NeMo Guardrails，通过规则定义输入护栏（拦越狱注入）、主题护栏（Topical Rails，阻止客服聊政治或竞品）和输出护栏（事实验证与防敏感信息泄露）。\n• 上线前红队测试（Red Teaming）：组织安全人员主动扮演攻击者，用花式越狱话术压力测试模型底线，提前封堵漏洞。",
        "analogy": "类比：源头清洗是“把好食材采购关”，NeMo Guardrails 是“出餐前质检员”，红队测试是“开业前请神秘挑刺专家来找茬”。",
        "pitfall": "考场避坑：AWS 里护栏叫 Bedrock Guardrails，NVIDIA 开源生态里叫 NeMo Guardrails，切考时别混名字。"
      }
    ],
    "terms": [
      "NeMo Guardrails",
      "NeMo Curator",
      "Hallucination"
    ]
  },
  {
    "id": "nv-tut-6",
    "domain": "N2",
    "chapter": "第 6 章 · 考纲勘误与工程避坑",
    "title": "NCA-GENL 考纲勘误、Python 栈分工与工程实操避坑",
    "readMinutes": 6,
    "officialSource": "NVIDIA 中国区 NCA-GENL 认证页（修正中文 PDF 指南重复项）",
    "terms": [
      "spaCy",
      "Keras",
      "NeMo Guardrails",
      "BERTScore",
      "解释方差",
      "数据泄漏"
    ],
    "sections": [
      {
        "heading": "1. 重要勘误：中文学习指南 PDF 与认证页的差异",
        "body": "NVIDIA 官方中文学习指南 PDF 中，「实验（22%）」一节误复制了「数据分析（14%）」的条目。备考请严格以中国区认证页的实验大纲为准：协助训练与优化（学习率、早停、梯度累积）、预训练/微调/RLHF 三种数据准备、软硬件吞吐延迟测试与可移植性/兼容性/成本取舍、以及人类反馈（同意书）与公开榜单 vs 自有留出集基准。",
        "analogy": "不要把两章考纲背重了：数据分析考清洗、可视化、损失/解释方差与因果干扰；实验考训练调参、数据去重分词、并发压测与可控对照实验。",
        "pitfall": "NVIDIA 官方目前没有发布 NCA-GENL 官方免费题库，市面上声称“包过真题”的多为拼凑或泄题；扎实吃透五域工程概念最稳妥。"
      },
      {
        "heading": "2. Python 工具栈与 RAG/部署工程红线",
        "body": "• spaCy：常规 NLP 加工（分词、词性、抽人名/订单号实体），不是写长文的大模型。\n• NumPy：数组与数值计算底座，不是向量数据库。\n• Keras：搭神经网络的高层接口。\n• 向量数据库：存嵌入并做语义近邻搜索。\n工程四大红线：\n1) 换了嵌入模型，旧向量空间对不上，必须全库重算，不能混搜。\n2) 换了分词器或只拷权重忘了分词器，编号会错位。\n3) RAG 建库更新与用户实时问答必须拆成两条路径，不能每次提问重算全库；检索为空时要有拒答/降级逻辑。\n4) 系统指令与用户输入在代码里必须严格隔离，连接串与密钥放环境变量或秘密管理，绝不进提示或仓库。",
        "analogy": "嵌入模型就像地图坐标系，换了坐标系不能拿旧经纬度直接量距离；分词器是字典页码表，换了字典页码全乱套。",
        "pitfall": "考试爱问“只看机器温度正常，但模型开始胡答”——监控必须覆盖错误率、延迟、吞吐和输出质量，且每次发布要有版本号与回滚方案。"
      },
      {
        "heading": "3. 数据泄漏、同意范围与 NeMo Guardrails",
        "body": "• 数据泄漏：把“事后才知道的字段”（如退货原因）放进训练特征，或拿测试集反复调超参，导致线下虚高、线上崩盘。\n• 同意绑定用途：采集人类偏好（RLHF）或内部聊天记录前必须说明用途并取得同意、允许退出；“数据很有用”不等于“获得同意”。\n• NeMo Guardrails：把可信约束做成系统级行为边界，拦住跑偏话题和有害输出，但它不能替代平衡的训练数据，也不能只靠提示里写一句“请公平”来消除偏置。",
        "analogy": "验证集是平时的模拟考（用来调参和早停），测试集是封存的高考卷（只能最后考一次报分），拿高考卷反复改答案叫数据泄漏。",
        "pitfall": "两条线一起上升是相关不是因果（可能存在季节或第三方干扰因素）；总体准确率 95% 时，仍必须按人群做分组分析防止隐藏偏置。"
      }
    ]
  }
];
