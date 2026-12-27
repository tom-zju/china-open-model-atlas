window.ATLAS = {
  "updated": "2026-12-25",
  "families": [
    {
      "id": "deepseek",
      "name": "DeepSeek",
      "org": "深度求索",
      "mark": "D",
      "color": "#4566c7",
      "tag": "压缩注意力 · 条件计算",
      "intro": "从 Dense 到细粒度 MoE，再到稀疏注意力与因果编解码，持续探索长上下文的计算与缓存效率。"
    },
    {
      "id": "kimi",
      "name": "Kimi",
      "org": "月之暗面",
      "mark": "K",
      "color": "#8c67b6",
      "tag": "KDA · 超稀疏专家",
      "intro": "从 Moonlight 的优化器探索到 K2 的万亿级 MoE，再沿 KDA、AttnRes 与多模态扩展技术路线。"
    },
    {
      "id": "glm",
      "name": "GLM",
      "org": "智谱",
      "mark": "G",
      "color": "#389888",
      "tag": "通用智能 · 混合注意力",
      "intro": "从 GLM 预训练和小型对话模型，演进到大规模专家模型、稀疏索引和线性注意力。"
    },
    {
      "id": "qwen",
      "name": "Qwen",
      "org": "阿里巴巴",
      "mark": "Q",
      "color": "#a66a37",
      "tag": "多尺寸 · 架构研究",
      "intro": "覆盖多种 Dense 与 MoE 尺寸；以代表版本梳理 GQA、Gated DeltaNet、稀疏注意力与条件记忆。"
    },
    {
      "id": "minimax",
      "name": "MiniMax",
      "org": "MiniMax",
      "mark": "M",
      "color": "#bf635a",
      "tag": "长上下文 · 稀疏注意力",
      "intro": "从 Lightning Attention 混合架构到紧凑激活的 M2，再到原生多模态、MSA 与 M4 的 MSA2 / MFlashKV。"
    },
    {
      "id": "mimo",
      "name": "MiMo",
      "org": "小米",
      "mark": "Mi",
      "color": "#748248",
      "tag": "推理训练 · 混合窗口",
      "intro": "从 7B 推理模型起步，发展到滑动窗口与全局注意力交替的大规模 MoE。"
    }
  ],
  "models": [
    {
      "id": "ds-llm",
      "family": "deepseek",
      "name": "DeepSeek LLM 67B",
      "hf": "deepseek-ai/deepseek-llm-67b-base",
      "date": "2023-11",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 67.4,
      "active": 67.4,
      "context": 4096,
      "kind": "起点",
      "attention": "GQA",
      "headline": "建立 Dense 基线",
      "change": "以 7B / 67B Dense 模型建立语言模型基线；67B 使用 GQA，7B 使用 MHA。",
      "impact": "较大 Dense 模型每个 token 参与计算的参数规模接近总规模。",
      "parent": null,
      "license": "deepseek",
      "source": "https://huggingface.co/deepseek-ai/deepseek-llm-67b-base",
      "cardSource": "https://huggingface.co/deepseek-ai/deepseek-llm-67b-base/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/deepseek-llm-67b-base/blob/main/config.json",
      "layers": 95,
      "hidden": 8192,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 4096,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 14.34451968,
            "active": 14.34451968
          },
          {
            "key": "dense",
            "total": 51.40119552,
            "active": 51.40119552
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.6777216,
            "active": 1.6777216
          },
          {
            "key": "other",
            "total": 0.001564672,
            "active": 0.001564672
          }
        ],
        "total": 67.425001472,
        "active": 67.425001472,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 67,
      "namedActive": 67,
      "parameterBasis": "official",
      "parameterNote": "67B 为型号档位；官方 DeepSeekMoE 报告 Table 6 明确列出 Dense DeepSeek 67B 的总量与激活量均为 67.4B。配置核算约 67.4250B。",
      "parameterScaleSource": "https://arxiv.org/pdf/2401.06066.pdf#page=23",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-llm"
    },
    {
      "id": "ds-moe",
      "family": "deepseek",
      "name": "DeepSeekMoE 16B",
      "hf": "deepseek-ai/deepseek-moe-16b-base",
      "date": "2024-01",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 16.4,
      "active": 2.8,
      "context": 4096,
      "kind": "架构",
      "attention": "MHA",
      "headline": "细粒度专家与共享专家",
      "change": "将前馈计算划分为细粒度路由专家，并隔离共享专家。",
      "impact": "总专家容量与每 token 激活规模开始明显分离。",
      "parent": "ds-llm",
      "license": "deepseek",
      "source": "https://huggingface.co/deepseek-ai/deepseek-moe-16b-base",
      "cardSource": "https://huggingface.co/deepseek-ai/deepseek-moe-16b-base/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/deepseek-moe-16b-base/blob/main/config.json",
      "layers": 28,
      "hidden": 2048,
      "experts": 64,
      "topK": 6,
      "shared": 2,
      "configContext": 4096,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.469762048,
            "active": 0.469762048
          },
          {
            "key": "dense",
            "total": 0.067239936,
            "active": 0.067239936
          },
          {
            "key": "routed",
            "total": 14.948499456,
            "active": 1.401421824
          },
          {
            "key": "shared",
            "total": 0.467140608,
            "active": 0.467140608
          },
          {
            "key": "router",
            "total": 0.003538944,
            "active": 0.003538944
          },
          {
            "key": "embedding",
            "total": 0.4194304,
            "active": 0.4194304
          },
          {
            "key": "other",
            "total": 0.000116736,
            "active": 0.000116736
          }
        ],
        "total": 16.375728128,
        "active": 2.828650496,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-moe",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://arxiv.org/pdf/2401.06066.pdf#page=15"
    },
    {
      "id": "ds-v2",
      "family": "deepseek",
      "name": "DeepSeek V2",
      "hf": "deepseek-ai/DeepSeek-V2",
      "date": "2024-05-06",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 236,
      "active": 21,
      "context": 131072,
      "kind": "架构",
      "attention": "MLA",
      "headline": "用低秩压缩改变 KV 缓存",
      "change": "引入 Multi-head Latent Attention，联合压缩 KV，并延续细粒度 MoE。",
      "impact": "注意力参数规模与 KV 缓存大小需要分别理解。",
      "parent": "ds-moe",
      "license": "deepseek",
      "source": "https://huggingface.co/deepseek-ai/DeepSeek-V2",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/main/config.json",
      "layers": 60,
      "hidden": 5120,
      "experts": 160,
      "topK": 6,
      "shared": 2,
      "configContext": 163840,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 8.9536512,
            "active": 8.9536512
          },
          {
            "key": "dense",
            "total": 0.18874368,
            "active": 0.18874368
          },
          {
            "key": "routed",
            "total": 222.7175424,
            "active": 8.35190784
          },
          {
            "key": "shared",
            "total": 2.78396928,
            "active": 2.78396928
          },
          {
            "key": "router",
            "total": 0.0483328,
            "active": 0.0483328
          },
          {
            "key": "embedding",
            "total": 1.048576,
            "active": 1.048576
          },
          {
            "key": "other",
            "total": 0.00061952,
            "active": 0.00061952
          }
        ],
        "total": 235.74143488,
        "active": 21.375800320000003,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v2",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V2/blob/main/README.md"
    },
    {
      "id": "ds-v3",
      "family": "deepseek",
      "name": "DeepSeek V3",
      "hf": "deepseek-ai/DeepSeek-V3",
      "date": "2024-12-26",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 671,
      "active": 37,
      "context": 131072,
      "kind": "架构",
      "attention": "MLA",
      "headline": "扩大专家规模，加入 MTP",
      "change": "延续 MLA 与 DeepSeekMoE，采用无辅助损失负载均衡、MTP 与 FP8 混合精度训练。",
      "impact": "主模型 671B；发布权重还包含约 14B MTP 模块。",
      "parent": "ds-v2",
      "license": "参见模型许可",
      "source": "https://huggingface.co/deepseek-ai/DeepSeek-V3",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 163840,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 11.413547008,
            "active": 11.413547008
          },
          {
            "key": "dense",
            "total": 1.189085184,
            "active": 1.189085184
          },
          {
            "key": "routed",
            "total": 653.908770816,
            "active": 20.434649088
          },
          {
            "key": "shared",
            "total": 2.554331136,
            "active": 2.554331136
          },
          {
            "key": "router",
            "total": 0.106445312,
            "active": 0.106445312
          },
          {
            "key": "embedding",
            "total": 1.85335808,
            "active": 1.85335808
          },
          {
            "key": "other",
            "total": 0.000881664,
            "active": 0.000881664
          }
        ],
        "total": 671.0264192,
        "active": 37.552297472,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "aux": 14,
      "auxName": "MTP",
      "contextNote": "官方发布支持 128K；当前 config 的位置上限为 163,840。拆分只统计 61 层主干。",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v3",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3/blob/main/README.md"
    },
    {
      "id": "ds-r1",
      "family": "deepseek",
      "name": "DeepSeek R1",
      "hf": "deepseek-ai/DeepSeek-R1",
      "date": "2025-01-20",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 671,
      "active": 37,
      "context": 131072,
      "kind": "训练",
      "attention": "MLA",
      "headline": "强化学习扩展推理能力",
      "change": "基于 V3 架构进行推理后训练；R1-Zero 探索直接 RL，R1 加入冷启动等训练阶段。",
      "impact": "推理能力里程碑与主体架构变化分别标记。",
      "parent": "ds-v3",
      "license": "参见模型许可",
      "source": "https://github.com/deepseek-ai/DeepSeek-R1",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-R1/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-R1/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 163840,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 11.413547008,
            "active": 11.413547008
          },
          {
            "key": "dense",
            "total": 1.189085184,
            "active": 1.189085184
          },
          {
            "key": "routed",
            "total": 653.908770816,
            "active": 20.434649088
          },
          {
            "key": "shared",
            "total": 2.554331136,
            "active": 2.554331136
          },
          {
            "key": "router",
            "total": 0.106445312,
            "active": 0.106445312
          },
          {
            "key": "embedding",
            "total": 1.85335808,
            "active": 1.85335808
          },
          {
            "key": "other",
            "total": 0.000881664,
            "active": 0.000881664
          }
        ],
        "total": 671.0264192,
        "active": 37.552297472,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "reuse": "ds-v3",
      "contextNote": "主体架构参考 V3；R1 是后训练里程碑。",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-r1",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-R1/blob/main/README.md"
    },
    {
      "id": "ds-v32",
      "family": "deepseek",
      "name": "DeepSeek V3.2",
      "hf": "deepseek-ai/DeepSeek-V3.2",
      "date": "2025-12-01",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 671,
      "active": 37,
      "context": 131072,
      "kind": "架构",
      "attention": "MLA + DSA",
      "headline": "从全量计算到稀疏索引",
      "change": "在 MLA 主干上采用 DeepSeek Sparse Attention，通过轻量索引选择相关上下文。",
      "impact": "选择上下文 token 的稀疏性与选择专家的稀疏性是两回事。",
      "parent": "ds-v3",
      "license": "mit",
      "source": "https://api-docs.deepseek.com/news/news251201/",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 163840,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 12.265071872,
            "active": 12.265071872
          },
          {
            "key": "dense",
            "total": 1.189085184,
            "active": 1.189085184
          },
          {
            "key": "routed",
            "total": 653.908770816,
            "active": 20.434649088
          },
          {
            "key": "shared",
            "total": 2.554331136,
            "active": 2.554331136
          },
          {
            "key": "router",
            "total": 0.106445312,
            "active": 0.106445312
          },
          {
            "key": "embedding",
            "total": 1.85335808,
            "active": 1.85335808
          },
          {
            "key": "other",
            "total": 0.000881664,
            "active": 0.000881664
          }
        ],
        "total": 671.877944064,
        "active": 38.403822336,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 45700,
          "shapeClasses": 28,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "family-reference",
      "parameterNote": "671B / 37B 是沿用 V3 系列的标称参考规模。本次读取的 V3.2 模型卡与报告未重新单列这组总量 / 激活量；DSA 新增索引参数已计入本页主干核算（约 671.9B / 38.4B）。参考值不能当作已独立验证的精确官方数字。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V3.2/blob/main/assets/paper.pdf",
      "parameterBasisLabel": "系列标称 · 待专项复核",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v32"
    },
    {
      "id": "ds-v4",
      "family": "deepseek",
      "name": "DeepSeek V4 Flash",
      "hf": "deepseek-ai/DeepSeek-V4-Flash",
      "date": "2026-04-24",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 284,
      "active": 13,
      "context": 1048576,
      "kind": "架构",
      "attention": "CSA + HCA",
      "headline": "压缩注意力与 mHC",
      "change": "混合 Compressed Sparse Attention 和 Heavily Compressed Attention，并引入 mHC 残差连接。",
      "impact": "将长上下文效率扩展到计算、缓存与残差传递多个层面。",
      "parent": "ds-v32",
      "license": "mit",
      "source": "https://api-docs.deepseek.com/news/news260424/",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/config.json",
      "layers": 43,
      "hidden": 4096,
      "experts": 256,
      "topK": 6,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 5.086317888,
            "active": 5.086317888
          },
          {
            "key": "dense",
            "total": 0.00232704,
            "active": 0.00232704
          },
          {
            "key": "routed",
            "total": 277.025390592,
            "active": 6.492782592
          },
          {
            "key": "shared",
            "total": 1.082130432,
            "active": 1.082130432
          },
          {
            "key": "router",
            "total": 0.045099008,
            "active": 0.045099008
          },
          {
            "key": "embedding",
            "total": 1.05906176,
            "active": 1.05906176
          },
          {
            "key": "other",
            "total": 0.034240791,
            "active": 0.034240791
          }
        ],
        "total": 284.33456751100005,
        "active": 13.801959511,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 34223,
          "shapeClasses": 87,
          "headerShards": 6
        }
      },
      "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v4",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash/blob/main/README.md"
    },
    {
      "id": "ds-v4-pro",
      "family": "deepseek",
      "name": "DeepSeek V4 Pro",
      "hf": "deepseek-ai/DeepSeek-V4-Pro",
      "date": "2026-04-24",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 1600,
      "active": 49,
      "context": 1048576,
      "kind": "同系列",
      "attention": "CSA + HCA",
      "headline": "V4 的大规模分支",
      "change": "与 Flash 同属 V4 架构系列，采用更大主干与专家规模。",
      "impact": "作为 V4 同系列分支收录，可在参数分布和对比中展开。",
      "parent": "ds-v4",
      "license": "mit",
      "source": "https://api-docs.deepseek.com/news/news260424/",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 384,
      "topK": 6,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 19.465103232,
            "active": 19.465103232
          },
          {
            "key": "dense",
            "total": 0.00232704,
            "active": 0.00232704
          },
          {
            "key": "routed",
            "total": 1547.396186112,
            "active": 24.178065408
          },
          {
            "key": "shared",
            "total": 4.029677568,
            "active": 4.029677568
          },
          {
            "key": "router",
            "total": 0.167925504,
            "active": 0.167925504
          },
          {
            "key": "embedding",
            "total": 1.85335808,
            "active": 1.85335808
          },
          {
            "key": "other",
            "total": 0.084951267,
            "active": 0.084951267
          }
        ],
        "total": 1572.9995288029997,
        "active": 49.781408099,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 71983,
          "shapeClasses": 67,
          "headerShards": 6
        }
      },
      "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v4-pro",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/README.md"
    },
    {
      "id": "ds-v41",
      "family": "deepseek",
      "name": "DeepSeek V4.1 Flash",
      "hf": "deepseek-ai/DeepSeek-V4.1-Flash",
      "date": "2026-09-10",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 552,
      "active": 16,
      "context": 1048576,
      "kind": "架构",
      "attention": "CSA2 · CED",
      "headline": "输入与生成采用不同计算路径",
      "change": "采用 20 层因果编码器与 20 层解码器；CSA2 跨层共享缓存和索引，引入 Engram 条件记忆。",
      "impact": "预填充激活 8B，生成激活 16B；552B 主干之外另有 196B Engram。",
      "parent": "ds-v4",
      "license": "mit",
      "source": "https://api-docs.deepseek.com/news/news260910/",
      "cardSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/README.md",
      "configSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/config.json",
      "layers": 40,
      "hidden": 5120,
      "experts": 384,
      "topK": 6,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 5.260913664,
            "active": 5.260913664
          },
          {
            "key": "dense",
            "total": 0.276839424,
            "active": 0.276839424
          },
          {
            "key": "routed",
            "total": 543.5817984,
            "active": 8.4934656
          },
          {
            "key": "shared",
            "total": 1.4155776,
            "active": 1.4155776
          },
          {
            "key": "router",
            "total": 0.07865856,
            "active": 0.07865856
          },
          {
            "key": "embedding",
            "total": 1.3238272,
            "active": 1.3238272
          },
          {
            "key": "other",
            "total": 0.113834096,
            "active": 0.113834096
          }
        ],
        "total": 552.0514489440001,
        "active": null,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。本模型模块激活量按完整结构估算，不代表预填充或生成阶段实际经过的层数；整体阶段激活量采用官方披露。",
        "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/model.safetensors.index.json",
        "activationComplete": false,
        "verification": {
          "tensors": 47264,
          "shapeClasses": 419,
          "headerShards": 9
        },
        "activeEstimate": 16.963116144
      },
      "memory": 196,
      "memoryName": "Engram",
      "activePrefill": 8,
      "contextNote": "552B 为 backbone；196B Engram 单列。图中默认生成阶段激活为 16B。",
      "weightIndexSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#ds-v41",
      "parameterNote": "官方披露 552B 主干；预填充 8B、生成 16B 分阶段记录。196B Engram 记忆在主干之外单列，不能把完整配置的专家路径合计当作分阶段实际激活量。",
      "parameterScaleSource": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/README.md"
    },
    {
      "id": "moonlight",
      "family": "kimi",
      "name": "Moonlight 16B-A3B",
      "hf": "moonshotai/Moonlight-16B-A3B",
      "date": "2025-02",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 16,
      "active": 3,
      "context": 8192,
      "kind": "起点",
      "attention": "MLA",
      "headline": "Muon 与小型 MoE 探索",
      "change": "以 16B 总参数、约 3B 激活参数的 MoE 模型探索 Muon 优化器。",
      "impact": "为后续 Kimi 模型提供公开的训练与架构研究起点。",
      "parent": null,
      "license": "mit",
      "source": "https://huggingface.co/moonshotai/Moonlight-16B-A3B",
      "cardSource": "https://huggingface.co/moonshotai/Moonlight-16B-A3B/blob/main/README.md",
      "configSource": "https://huggingface.co/moonshotai/Moonlight-16B-A3B/blob/main/config.json",
      "layers": 27,
      "hidden": 2048,
      "experts": 64,
      "topK": 6,
      "shared": 2,
      "configContext": 8192,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.371602944,
            "active": 0.371602944
          },
          {
            "key": "dense",
            "total": 0.069206016,
            "active": 0.069206016
          },
          {
            "key": "routed",
            "total": 14.394851328,
            "active": 1.349517312
          },
          {
            "key": "shared",
            "total": 0.449839104,
            "active": 0.449839104
          },
          {
            "key": "router",
            "total": 0.003409536,
            "active": 0.003409536
          },
          {
            "key": "embedding",
            "total": 0.67108864,
            "active": 0.67108864
          },
          {
            "key": "other",
            "total": 0.00011264,
            "active": 0.00011264
          }
        ],
        "total": 15.960110208,
        "active": 2.9147761919999997,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#moonlight",
      "parameterNote": "概要采用官方下载表的 16B / 3B；同一模型卡的评测表使用不含词嵌入的 15.29B / 2.24B，两张表口径不同。",
      "parameterScaleSource": "https://huggingface.co/moonshotai/Moonlight-16B-A3B/blob/main/README.md"
    },
    {
      "id": "kimi-k2",
      "family": "kimi",
      "name": "Kimi K2",
      "hf": "moonshotai/Kimi-K2-Instruct",
      "date": "2025-07",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 1000,
      "active": 32,
      "context": 131072,
      "kind": "架构",
      "attention": "MLA",
      "headline": "万亿级专家容量",
      "change": "扩大到约 1T 参数，384 个路由专家中选择 8 个，配合 1 个共享专家。",
      "impact": "大容量与有限激活计算并存，仍需考虑权重驻留。",
      "parent": "moonlight",
      "license": "modified-mit",
      "source": "https://huggingface.co/moonshotai/Kimi-K2-Instruct",
      "cardSource": "https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/README.md",
      "configSource": "https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 384,
      "topK": 8,
      "shared": 1,
      "configContext": 131072,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 6.168569856,
            "active": 6.168569856
          },
          {
            "key": "dense",
            "total": 0.396361728,
            "active": 0.396361728
          },
          {
            "key": "routed",
            "total": 1014.68602368,
            "active": 21.13929216
          },
          {
            "key": "shared",
            "total": 2.64241152,
            "active": 2.64241152
          },
          {
            "key": "router",
            "total": 0.16517376,
            "active": 0.16517376
          },
          {
            "key": "embedding",
            "total": 2.34881024,
            "active": 2.34881024
          },
          {
            "key": "other",
            "total": 0.000881664,
            "active": 0.000881664
          }
        ],
        "total": 1026.4082324479998,
        "active": 32.861500928,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 69975,
          "shapeClasses": 23,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#kimi-k2",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/moonshotai/Kimi-K2-Instruct/blob/main/README.md"
    },
    {
      "id": "kimi-linear",
      "family": "kimi",
      "name": "Kimi Linear 48B-A3B",
      "hf": "moonshotai/Kimi-Linear-48B-A3B-Instruct",
      "date": "2025-10",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 48,
      "active": 3,
      "context": 1048576,
      "kind": "架构",
      "attention": "KDA + MLA",
      "headline": "线性状态与全局注意力结合",
      "change": "以 3:1 的 KDA 与全局 MLA 组合，使用门控有限状态记忆处理长序列。",
      "impact": "线性注意力的状态池与全局注意力的 KV 池共同影响内存。",
      "parent": "kimi-k2",
      "license": "mit",
      "source": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct",
      "cardSource": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/README.md",
      "configSource": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/config.json",
      "layers": 27,
      "hidden": 2304,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": null,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.9940896,
            "active": 0.9940896
          },
          {
            "key": "dense",
            "total": 0.063700992,
            "active": 0.063700992
          },
          {
            "key": "routed",
            "total": 47.110422528,
            "active": 1.472200704
          },
          {
            "key": "shared",
            "total": 0.184025088,
            "active": 0.184025088
          },
          {
            "key": "router",
            "total": 0.01534208,
            "active": 0.01534208
          },
          {
            "key": "embedding",
            "total": 0.75497472,
            "active": 0.75497472
          },
          {
            "key": "other",
            "total": 0.00012672,
            "active": 0.00012672
          }
        ],
        "total": 49.122681728,
        "active": 3.4844599039999995,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 20493,
          "shapeClasses": 43,
          "headerShards": 3
        }
      },
      "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#kimi-linear",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/moonshotai/Kimi-Linear-48B-A3B-Instruct/blob/main/README.md"
    },
    {
      "id": "kimi-k25",
      "family": "kimi",
      "name": "Kimi K2.5",
      "hf": "moonshotai/Kimi-K2.5",
      "date": "2026-01",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 1000,
      "active": 32,
      "context": 262144,
      "kind": "模态",
      "attention": "MLA",
      "headline": "K2 主干进入原生多模态",
      "change": "在 K2-Base 上继续视觉与文本混合预训练，引入约 400M 参数的 MoonViT。",
      "impact": "语言主干、视觉编码器与服务工具能力分别记录。",
      "parent": "kimi-k2",
      "license": "modified-mit",
      "source": "https://huggingface.co/moonshotai/Kimi-K2.5",
      "cardSource": "https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/README.md",
      "configSource": "https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/config.json",
      "layers": 61,
      "hidden": 7168,
      "experts": 384,
      "topK": 8,
      "shared": 1,
      "configContext": 262144,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 6.168569856,
            "active": 6.168569856
          },
          {
            "key": "dense",
            "total": 0.396361728,
            "active": 0.396361728
          },
          {
            "key": "routed",
            "total": 1014.68602368,
            "active": 21.13929216
          },
          {
            "key": "shared",
            "total": 2.64241152,
            "active": 2.64241152
          },
          {
            "key": "router",
            "total": 0.16517376,
            "active": 0.16517376
          },
          {
            "key": "embedding",
            "total": 2.34881024,
            "active": 2.34881024
          },
          {
            "key": "other",
            "total": 0.000881664,
            "active": 0.000881664
          }
        ],
        "total": 1026.4082324479998,
        "active": 32.861500928,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 69975,
          "shapeClasses": 23,
          "headerShards": 3
        }
      },
      "vision": 0.4,
      "relation": "继续预训练",
      "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#kimi-k25",
      "parameterNote": "模型卡披露 1T / 32B；语言主干与 400M 视觉编码器分别统计，视觉参数不填入语言主干组成条。",
      "parameterScaleSource": "https://huggingface.co/moonshotai/Kimi-K2.5/blob/main/README.md"
    },
    {
      "id": "kimi-k3",
      "family": "kimi",
      "name": "Kimi K3",
      "hf": "moonshotai/Kimi-K3",
      "date": "2026-07",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 2800,
      "active": 104,
      "context": 1048576,
      "kind": "架构",
      "attention": "KDA + Gated MLA",
      "headline": "KDA、AttnRes 与 LatentMoE",
      "change": "采用 69 层 KDA 与 24 层 Gated MLA，配合 AttnRes 和 Stable LatentMoE；896 个专家激活 16 个。",
      "impact": "新的残差组织与潜在空间专家结构需要单独统计参数。",
      "parent": "kimi-linear",
      "license": "\"kimi-k3\"",
      "source": "https://huggingface.co/moonshotai/Kimi-K3",
      "cardSource": "https://huggingface.co/moonshotai/Kimi-K3/blob/main/README.md",
      "configSource": "https://huggingface.co/moonshotai/Kimi-K3/blob/main/config.json",
      "layers": 93,
      "hidden": 7168,
      "experts": 896,
      "topK": 16,
      "shared": 2,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 36.190795008,
            "active": 36.190795008
          },
          {
            "key": "dense",
            "total": 0.726663168,
            "active": 0.726663168
          },
          {
            "key": "routed",
            "total": 2722.740830208,
            "active": 48.620371968
          },
          {
            "key": "shared",
            "total": 12.155092992,
            "active": 12.155092992
          },
          {
            "key": "router",
            "total": 0.590955008,
            "active": 0.590955008
          },
          {
            "key": "embedding",
            "total": 2.34881024,
            "active": 2.34881024
          },
          {
            "key": "other",
            "total": 4.731331584,
            "active": 4.731331584
          }
        ],
        "total": 2779.484478208,
        "active": 105.364019968,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K3/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 249756,
          "shapeClasses": 61,
          "headerShards": 4
        }
      },
      "vision": 0.401,
      "weightIndexSource": "https://huggingface.co/moonshotai/Kimi-K3/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#kimi-k3",
      "parameterNote": "模型卡披露 2.8T / 104B；Stable LatentMoE 按潜在专家维度核算，401M 视觉编码器在主干之外。报告披露规模与完整矩阵核算分别保留。",
      "parameterScaleSource": "https://huggingface.co/moonshotai/Kimi-K3/blob/main/README.md"
    },
    {
      "id": "glm130",
      "family": "glm",
      "name": "GLM-130B",
      "hf": null,
      "date": "2022-08",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 130,
      "active": 130,
      "context": 2048,
      "kind": "起点",
      "attention": "GLM 双向主干",
      "headline": "以 GLM 目标训练双语大模型",
      "change": "通过自回归空白填充目标训练中英双语大规模模型。",
      "impact": "早期 GLM 目标与后续对话模型的训练和结构有区别。",
      "parent": null,
      "license": "GLM-130B License",
      "source": "https://github.com/zai-org/GLM-130B",
      "cardSource": "https://github.com/zai-org/GLM-130B",
      "configSource": "https://github.com/THUDM/GLM-130B/blob/main/configs/model_glm_130b.sh",
      "layers": 70,
      "hidden": 12288,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 2048,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "activationComplete": true,
        "parts": [
          {
            "key": "attention",
            "total": 42.28202496,
            "active": 42.28202496
          },
          {
            "key": "dense",
            "total": 84.56261632,
            "active": 84.56261632
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.849688064,
            "active": 1.849688064
          },
          {
            "key": "other",
            "total": 0.003465216,
            "active": 0.003465216
          }
        ],
        "total": 128.69779456,
        "active": 128.69779456,
        "method": "按官方配置估算",
        "note": "根据官方 70 层、12288 隐藏维度、32768 GEGLU 中间维度与 150528 词表配置估算；MHA 投影、GEGLU、偏置与 LayerNorm 按官方实现计入，词嵌入与语言输出共享权重只计一次。旋转位置编码无学习参数；与官方 130B 命名规模分别展示。"
      },
      "config": null,
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm130",
      "parameterNote": "官方披露 130B Dense 规模；归一化官方配置估算约 128.7B，本次没有独立完整权重计数，不将估算值冒充更精确的官方总量。",
      "parameterScaleSource": "https://github.com/zai-org/GLM-130B"
    },
    {
      "id": "chatglm2",
      "family": "glm",
      "name": "ChatGLM2 6B",
      "hf": "zai-org/chatglm2-6b",
      "date": "2023-06",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 6.243584,
      "active": 6.243584,
      "context": 32768,
      "kind": "架构",
      "attention": "MQA",
      "headline": "小型对话模型引入 MQA",
      "change": "使用多查询注意力与更长上下文，提高小型对话模型的推理效率。",
      "impact": "训练上下文与支持的长上下文长度需要分开查看。",
      "parent": "glm130",
      "license": "参见模型许可",
      "source": "https://huggingface.co/zai-org/chatglm2-6b",
      "cardSource": "https://huggingface.co/zai-org/chatglm2-6b/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/chatglm2-6b/blob/main/config.json",
      "layers": 28,
      "hidden": 4096,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 32768,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "activationComplete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.998373376,
            "active": 0.998373376
          },
          {
            "key": "dense",
            "total": 4.712300544,
            "active": 4.712300544
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 0.532676608,
            "active": 0.532676608
          },
          {
            "key": "other",
            "total": 0.000233472,
            "active": 0.000233472
          }
        ],
        "total": 6.243583999999999,
        "active": 6.243583999999999,
        "method": "按官方配置估算",
        "note": "依据 ChatGLM 官方 num_layers、ffn_hidden_size、multi_query_group_num 与 padded_vocab_size 字段计算 MQA、SwiGLU、QKV 偏置及归一化；词嵌入和独立输出头分别计入，位置频率缓冲不计入参数。与官方命名规模分别展示。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 6,
      "namedActive": 6,
      "parameterBasis": "config",
      "parameterNote": "型号 6B 为命名档位；官方配置与实现核算为 6.243584B，页面显示 6.2B。28 层、4096 隐藏维度、65024 词表，词嵌入与输出头不共享。未获取独立 safetensors 总数，因此这里明确标为配置核算。",
      "parameterScaleSource": "https://huggingface.co/zai-org/chatglm2-6b/blob/main/config.json",
      "parameterBasisLabel": "配置 / 权重核算",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#chatglm2"
    },
    {
      "id": "glm4",
      "family": "glm",
      "name": "GLM-4-9B",
      "hf": "zai-org/glm-4-9b",
      "date": "2024-06",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 9.39995136,
      "active": 9.39995136,
      "context": 8192,
      "kind": "延续",
      "attention": "MQA",
      "headline": "Dense 主干的代表版本",
      "change": "以 GLM-4-9B 基座开放权重代表 Dense 路线；40 层与更大词表，完整可学习参数核算约 9.4B，官方基座上下文 8K。",
      "impact": "同架构能力迭代在时间线上单独标记。",
      "parent": "chatglm2",
      "license": "glm-4",
      "source": "https://huggingface.co/zai-org/glm-4-9b",
      "cardSource": "https://huggingface.co/zai-org/glm-4-9b/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/glm-4-9b/blob/main/config.json",
      "layers": 40,
      "hidden": 4096,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 8192,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 1.42624768,
            "active": 1.42624768
          },
          {
            "key": "dense",
            "total": 6.73185792,
            "active": 6.73185792
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.241513984,
            "active": 1.241513984
          },
          {
            "key": "other",
            "total": 0.000331776,
            "active": 0.000331776
          }
        ],
        "total": 9.39995136,
        "active": 9.39995136,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/zai-org/glm-4-9b/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 283,
          "shapeClasses": 10,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/zai-org/glm-4-9b/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 9,
      "namedActive": 9,
      "parameterBasis": "config",
      "parameterNote": "这里收录 GLM-4-9B 基座模型。配置与权重形状核算为 9.39995136B，显示 9.4B；官方权重元数据计入的额外 32 个旋转频率缓冲元素不属于可学习参数。40 层、4096 隐藏维度、151552 词表，独立输出头。",
      "parameterScaleSource": "https://huggingface.co/zai-org/glm-4-9b/blob/main/model.safetensors.index.json",
      "contextNote": "本条目是 GLM-4-9B 基座模型，官方支持 8K（8192 tokens）；128K 属于 GLM-4-9B-Chat，1M 属于 Chat-1M，不能混用。",
      "parameterBasisLabel": "配置 / 权重核算",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm4"
    },
    {
      "id": "glm45",
      "family": "glm",
      "name": "GLM-4.5",
      "hf": "zai-org/GLM-4.5",
      "date": "2025-07",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 355,
      "active": 32,
      "context": 131072,
      "kind": "架构",
      "attention": "GQA",
      "headline": "从 Dense 扩展到 MoE",
      "change": "355B 总参数、32B 激活，采用大规模 MoE；同时提供 106B-A12B 的 Air 分支。",
      "impact": "大模型和紧凑分支通过同一系列入口展开。",
      "parent": "glm4",
      "license": "mit",
      "source": "https://huggingface.co/zai-org/GLM-4.5",
      "cardSource": "https://huggingface.co/zai-org/GLM-4.5/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/GLM-4.5/blob/main/config.json",
      "layers": 92,
      "hidden": 5120,
      "experts": 160,
      "topK": 8,
      "shared": 1,
      "configContext": 131072,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 12.542311424,
            "active": 12.542311424
          },
          {
            "key": "dense",
            "total": 0.56623104,
            "active": 0.56623104
          },
          {
            "key": "routed",
            "total": 335.9637504,
            "active": 16.79818752
          },
          {
            "key": "shared",
            "total": 2.09977344,
            "active": 2.09977344
          },
          {
            "key": "router",
            "total": 0.07292304,
            "active": 0.07292304
          },
          {
            "key": "embedding",
            "total": 1.55189248,
            "active": 1.55189248
          },
          {
            "key": "other",
            "total": 0.0009472,
            "active": 0.0009472
          }
        ],
        "total": 352.7978290239999,
        "active": 33.632266144,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/zai-org/GLM-4.5/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 44189,
          "shapeClasses": 25,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/zai-org/GLM-4.5/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm45",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/zai-org/GLM-4.5/blob/main/README.md"
    },
    {
      "id": "glm5",
      "family": "glm",
      "name": "GLM-5",
      "hf": "zai-org/GLM-5",
      "date": "2026-02",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 744,
      "active": 40,
      "context": 202752,
      "kind": "架构",
      "attention": "MLA + DSA",
      "headline": "扩容专家并采用 DSA",
      "change": "从 GLM-4.5 的 355B / 32B 扩展到 744B / 40B，并结合 DeepSeek Sparse Attention。",
      "impact": "总参数增长与每 token 激活增长并不同比例。",
      "parent": "glm45",
      "license": "mit",
      "source": "https://huggingface.co/zai-org/GLM-5",
      "cardSource": "https://huggingface.co/zai-org/GLM-5/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/GLM-5/blob/main/config.json",
      "layers": 78,
      "hidden": 6144,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 202752,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 13.602740736,
            "active": 13.602740736
          },
          {
            "key": "dense",
            "total": 0.679477248,
            "active": 0.679477248
          },
          {
            "key": "routed",
            "total": 724.7757312,
            "active": 22.6492416
          },
          {
            "key": "shared",
            "total": 2.8311552,
            "active": 2.8311552
          },
          {
            "key": "router",
            "total": 0.117984,
            "active": 0.117984
          },
          {
            "key": "embedding",
            "total": 1.90316544,
            "active": 1.90316544
          },
          {
            "key": "other",
            "total": 0.000964608,
            "active": 0.000964608
          }
        ],
        "total": 743.9112184319999,
        "active": 41.78472883199999,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/zai-org/GLM-5/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 59079,
          "shapeClasses": 28,
          "headerShards": 3
        }
      },
      "weightIndexSource": "https://huggingface.co/zai-org/GLM-5/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm5",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/zai-org/GLM-5/blob/main/README.md"
    },
    {
      "id": "glm53flash",
      "family": "glm",
      "name": "GLM-5.3 Flash",
      "hf": "zai-org/GLM-5.3-Flash",
      "date": "2026-08",
      "dateType": "权重仓库创建月份",
      "datePrecision": "月",
      "total": 320,
      "active": 18,
      "context": 1048576,
      "kind": "架构",
      "attention": "线性 + 稀疏注意力",
      "headline": "混合注意力与 mHC",
      "change": "重新设计基础模型，结合线性与稀疏注意力，并采用 mHC。",
      "impact": "与沿用基础模型的 GLM-5.3 后训练路线区分。",
      "parent": "glm5",
      "license": "mit",
      "source": "https://github.com/zai-org/GLM-5",
      "cardSource": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json",
      "layers": 45,
      "hidden": 4096,
      "experts": 288,
      "topK": 8,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 6.056956544,
            "active": 6.056956544
          },
          {
            "key": "dense",
            "total": 0.452984832,
            "active": 0.452984832
          },
          {
            "key": "routed",
            "total": 304.405807104,
            "active": 8.455716864
          },
          {
            "key": "shared",
            "total": 1.056964608,
            "active": 1.056964608
          },
          {
            "key": "router",
            "total": 0.049557312,
            "active": 0.049557312
          },
          {
            "key": "embedding",
            "total": 1.26877696,
            "active": 1.26877696
          },
          {
            "key": "other",
            "total": 0.035764606,
            "active": 0.035764606
          }
        ],
        "total": 313.32681196600004,
        "active": 17.376721726000003,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 37534,
          "shapeClasses": 64,
          "headerShards": 4
        }
      },
      "weightIndexSource": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm53flash",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/README.md"
    },
    {
      "id": "glm54",
      "family": "glm",
      "name": "GLM-5.4",
      "hf": "zai-org/GLM-5.4",
      "date": "2026-12",
      "dateType": "权重仓库创建月份",
      "datePrecision": "月",
      "total": 744,
      "active": 40,
      "context": 1048576,
      "kind": "架构",
      "attention": "MLA + DSA",
      "headline": "Loop Transformer · 权重复用",
      "change": "26层Prelude → 28层Loop执行两遍 → 24层Coda；第二遍复用第一遍的latent KV与Top-K，并结合128-token局部窗口。",
      "impact": "78层独立权重形成106层逻辑执行深度；总参数不因重复执行翻倍，单token计算与状态需按循环路径单列。",
      "parent": "glm5",
      "license": "GLM-5.4 License",
      "source": "https://github.com/zai-org/GLM-5",
      "cardSource": "https://huggingface.co/zai-org/GLM-5.4/blob/main/README.md",
      "configSource": "https://huggingface.co/zai-org/GLM-5.4/blob/main/config.json",
      "layers": 78,
      "hidden": 6144,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "loop": {
        "prelude": 26,
        "region": 28,
        "cycles": 2,
        "coda": 24,
        "executionLayers": 106,
        "window": 128,
        "topK": 2048,
        "figure": "paper-glm54-loop.png"
      },
      "aux": 9.95292032,
      "auxName": "附加预测层（形状核算）",
      "visionB": 0.65590784,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 13.068542208,
            "active": 13.068542208
          },
          {
            "key": "dense",
            "total": 0.679477248,
            "active": 0.679477248
          },
          {
            "key": "routed",
            "total": 724.7757312,
            "active": 22.6492416
          },
          {
            "key": "shared",
            "total": 2.8311552,
            "active": 2.8311552
          },
          {
            "key": "router",
            "total": 0.1179648,
            "active": 0.1179648
          },
          {
            "key": "embedding",
            "total": 1.90316544,
            "active": 1.90316544
          },
          {
            "key": "other",
            "total": 0.000976898,
            "active": 0.000976898
          }
        ],
        "total": 743.377012994,
        "active": 41.250523394,
        "activationComplete": false,
        "method": "按权重形状核算",
        "note": "官方模型表披露 744B / 激活40B。按权重形状核算主干743.377B，排除约0.656B视觉与9.953B附加预测层及量化尺度。78个独立主干层中的28层执行两遍，逻辑执行深度106层；权重复用不增加存储参数，却增加计算。模块激活估算按唯一权重的Top-K口径，不代表循环两遍的FLOPs。",
        "weightIndexSource": "https://huggingface.co/zai-org/GLM-5.4/blob/main/model.safetensors.index.json",
        "verification": {
          "tensors": 118980,
          "shapeClasses": 418,
          "headerShards": 6
        }
      },
      "weightIndexSource": "https://huggingface.co/zai-org/GLM-5.4/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "独立主干权重已核算，循环执行工作量单列。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-25",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#glm54",
      "parameterNote": "官方模型表披露 744B / 激活40B。按权重形状核算主干743.377B，排除约0.656B视觉与9.953B附加预测层及量化尺度。78个独立主干层中的28层执行两遍，逻辑执行深度106层；权重复用不增加存储参数，却增加计算。模块激活估算按唯一权重的Top-K口径，不代表循环两遍的FLOPs。",
      "parameterScaleSource": "https://github.com/zai-org/GLM-5/blob/main/README.md"
    },
    {
      "id": "qwen7",
      "family": "qwen",
      "name": "Qwen 7B",
      "hf": "Qwen/Qwen-7B",
      "date": "2023-08-03",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 7.721324544,
      "active": 7.721324544,
      "context": 8192,
      "kind": "起点",
      "attention": "MHA",
      "headline": "Dense 多语言起点",
      "change": "以 Dense Transformer 建立 Qwen 系列的早期开放模型基线。",
      "impact": "参数尺寸和更新后的权重配置分别保留。",
      "parent": null,
      "license": "tongyi-qianwen-license-agreement",
      "source": "https://huggingface.co/Qwen/Qwen-7B",
      "cardSource": "https://huggingface.co/Qwen/Qwen-7B/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen-7B/blob/main/config.json",
      "layers": 32,
      "hidden": 4096,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 32768,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 2.147876864,
            "active": 2.147876864
          },
          {
            "key": "dense",
            "total": 4.328521728,
            "active": 4.328521728
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.244659712,
            "active": 1.244659712
          },
          {
            "key": "other",
            "total": 0.00026624,
            "active": 0.00026624
          }
        ],
        "total": 7.721324544000001,
        "active": 7.721324544000001,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/Qwen/Qwen-7B/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 259,
          "shapeClasses": 11,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/Qwen/Qwen-7B/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 7,
      "namedActive": 7,
      "parameterBasis": "config",
      "parameterNote": "7B 为型号档位；当前公开权重的完整可学习参数为 7.721324544B，显示 7.7B。词嵌入与独立输出头均计入，权重元数据与张量形状核算一致。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen-7B/blob/main/model.safetensors.index.json",
      "parameterBasisLabel": "配置 / 权重核算",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen7"
    },
    {
      "id": "qwen25",
      "family": "qwen",
      "name": "Qwen2.5 72B",
      "hf": "Qwen/Qwen2.5-72B-Instruct",
      "date": "2024-09",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 72.7,
      "active": 72.7,
      "context": 131072,
      "kind": "架构",
      "attention": "GQA",
      "headline": "GQA 与多尺寸 Dense 系列",
      "change": "选用 72B 代表成熟的 GQA Dense 路线，避免逐一堆叠所有尺寸。",
      "impact": "小尺寸同系列变体可用于规模覆盖研究。",
      "parent": "qwen7",
      "license": "qwen",
      "source": "https://huggingface.co/Qwen/Qwen2.5-72B-Instruct",
      "cardSource": "https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/main/config.json",
      "layers": 80,
      "hidden": 8192,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 32768,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 12.07959552,
            "active": 12.07959552
          },
          {
            "key": "dense",
            "total": 58.13305344,
            "active": 58.13305344
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 2.491416576,
            "active": 2.491416576
          },
          {
            "key": "other",
            "total": 0.001318912,
            "active": 0.001318912
          }
        ],
        "total": 72.705384448,
        "active": 72.705384448,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 72,
      "namedActive": 72,
      "parameterBasis": "official",
      "parameterNote": "型号 72B 为尺寸名称；本条目对应的 Qwen2.5-72B-Instruct 模型卡明确披露 72.7B 总参数（不含词嵌入口径为 70.0B）。概要采用 72.7B，模块核算约 72.7054B。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen2.5-72B-Instruct/blob/main/README.md",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen25"
    },
    {
      "id": "qwen3",
      "family": "qwen",
      "name": "Qwen3 235B-A22B",
      "hf": "Qwen/Qwen3-235B-A22B",
      "date": "2025-04-29",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 235,
      "active": 22,
      "context": 32768,
      "kind": "架构",
      "attention": "GQA + QK-Norm",
      "headline": "Dense 与 MoE 双路线",
      "change": "采用 128 个路由专家，每 token 选择 8 个，结合 QK-Norm 与混合思考模式。",
      "impact": "Dense 与 MoE 分支共享系列身份，实际结构不同。",
      "parent": "qwen25",
      "license": "apache-2.0",
      "source": "https://huggingface.co/Qwen/Qwen3-235B-A22B",
      "cardSource": "https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/config.json",
      "layers": 94,
      "hidden": 4096,
      "experts": 128,
      "topK": 8,
      "shared": null,
      "configContext": 40960,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 6.702521856,
            "active": 6.702521856
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 227.096395776,
            "active": 14.193524736
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.049283072,
            "active": 0.049283072
          },
          {
            "key": "embedding",
            "total": 1.244659712,
            "active": 1.244659712
          },
          {
            "key": "other",
            "total": 0.000774144,
            "active": 0.000774144
          }
        ],
        "total": 235.09363456,
        "active": 22.190763520000004,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "extended": 131072,
      "contextNote": "首版原生支持 32,768，YaRN 扩展 131,072；不混入 2507 更新版本口径。",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen3",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen3-235B-A22B/blob/main/README.md"
    },
    {
      "id": "qwen3-8b",
      "family": "qwen",
      "name": "Qwen3 8B",
      "hf": "Qwen/Qwen3-8B",
      "date": "2025-04-29",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 8.2,
      "active": 8.2,
      "context": 32768,
      "kind": "同系列",
      "attention": "GQA + QK-Norm",
      "headline": "Qwen3 的 Dense 分支",
      "change": "以 8B 代表同系列的 Dense 尺寸选择。",
      "impact": "同系列尺寸分支进入参数地图，不重复充当主线节点。",
      "parent": "qwen3",
      "license": "apache-2.0",
      "source": "https://huggingface.co/Qwen/Qwen3-8B",
      "cardSource": "https://huggingface.co/Qwen/Qwen3-8B/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen3-8B/blob/main/config.json",
      "layers": 36,
      "hidden": 4096,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 40960,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 1.509958656,
            "active": 1.509958656
          },
          {
            "key": "dense",
            "total": 5.435817984,
            "active": 5.435817984
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.244659712,
            "active": 1.244659712
          },
          {
            "key": "other",
            "total": 0.000299008,
            "active": 0.000299008
          }
        ],
        "total": 8.190735360000001,
        "active": 8.190735360000001,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "extended": 131072,
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 8,
      "namedActive": 8,
      "parameterBasis": "official",
      "parameterNote": "型号 8B 为尺寸名称；模型卡明确披露总参数 8.2B，不含词嵌入为 6.95B。概要采用 8.2B，完整主干矩阵核算约 8.1907B。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen3-8B/blob/main/README.md",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen3-8b"
    },
    {
      "id": "qwen-next",
      "family": "qwen",
      "name": "Qwen3 Next 80B-A3B",
      "hf": "Qwen/Qwen3-Next-80B-A3B-Instruct",
      "date": "2025-09",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 80,
      "active": 3,
      "context": 262144,
      "kind": "架构",
      "attention": "GDN + Gated Attention",
      "headline": "门控线性注意力与超稀疏专家",
      "change": "结合 Gated DeltaNet 与 Gated Attention，以超稀疏 MoE 降低激活规模。",
      "impact": "注意力状态、全局 KV 与专家权重形成不同资源需求。",
      "parent": "qwen3",
      "license": "apache-2.0",
      "source": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct",
      "cardSource": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/config.json",
      "layers": 48,
      "hidden": 2048,
      "experts": 512,
      "topK": 10,
      "shared": 1,
      "configContext": 262144,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.327161856,
            "active": 0.327161856
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 77.309411328,
            "active": 1.50994944
          },
          {
            "key": "shared",
            "total": 0.151093248,
            "active": 0.151093248
          },
          {
            "key": "router",
            "total": 0.050331648,
            "active": 0.050331648
          },
          {
            "key": "embedding",
            "total": 0.622329856,
            "active": 0.622329856
          },
          {
            "key": "other",
            "total": 1.21406336,
            "active": 1.21406336
          }
        ],
        "total": 79.67439129599998,
        "active": 3.874929408,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 74391,
          "shapeClasses": 33,
          "headerShards": 3
        }
      },
      "extended": 1048576,
      "weightIndexSource": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen-next",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen3-Next-80B-A3B-Instruct/blob/main/README.md"
    },
    {
      "id": "qwen35",
      "family": "qwen",
      "name": "Qwen3.5 397B-A17B",
      "hf": "Qwen/Qwen3.5-397B-A17B",
      "date": "2026-02-16",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 397,
      "active": 17,
      "context": 262144,
      "kind": "模态",
      "attention": "GDN + Gated Attention",
      "headline": "混合架构进入原生多模态",
      "change": "延续混合注意力路线并扩展视觉语言预训练，397B-A17B 为首批代表模型。",
      "impact": "模态扩展与注意力路线延续分别标记。",
      "parent": "qwen-next",
      "license": "apache-2.0",
      "source": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B",
      "cardSource": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/config.json",
      "layers": 60,
      "hidden": 4096,
      "experts": 512,
      "topK": 10,
      "shared": 1,
      "configContext": 262144,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 1.57287168,
            "active": 1.57287168
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 386.54705664,
            "active": 7.5497472
          },
          {
            "key": "shared",
            "total": 0.75522048,
            "active": 0.75522048
          },
          {
            "key": "router",
            "total": 0.12582912,
            "active": 0.12582912
          },
          {
            "key": "embedding",
            "total": 2.03423744,
            "active": 2.03423744
          },
          {
            "key": "other",
            "total": 5.311134976,
            "active": 5.311134976
          }
        ],
        "total": 396.346350336,
        "active": 17.349040895999998,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 1038,
          "shapeClasses": 34,
          "headerShards": 5
        }
      },
      "extended": 1048576,
      "weightIndexSource": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen35",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen3.5-397B-A17B/blob/main/README.md"
    },
    {
      "id": "qwen38next",
      "family": "qwen",
      "name": "Qwen3.8 Flash Next",
      "hf": "Qwen/Qwen3.8-Flash-Next",
      "date": "2026-08-26",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 125,
      "active": 6,
      "context": 262144,
      "kind": "架构",
      "attention": "GDN + QSA",
      "headline": "稀疏注意力、门控残差与条件记忆",
      "change": "结合 GDN 与 Qwen Sparse Attention，采用 Gated Residual 和 N-gram Embedding。",
      "impact": "125B 主模型之外另有 51B N-gram 记忆，需另列。",
      "parent": "qwen35",
      "license": "qwen-community-1.0",
      "source": "https://github.com/QwenLM/Qwen4",
      "cardSource": "https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/config.json",
      "layers": 48,
      "hidden": 2560,
      "experts": 512,
      "topK": 10,
      "shared": 1,
      "configContext": 262144,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.617358336,
            "active": 0.617358336
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 120.7959552,
            "active": 2.359296
          },
          {
            "key": "shared",
            "total": 0.23605248,
            "active": 0.23605248
          },
          {
            "key": "router",
            "total": 0.06291456,
            "active": 0.06291456
          },
          {
            "key": "embedding",
            "total": 1.2713984,
            "active": 1.2713984
          },
          {
            "key": "other",
            "total": 2.759974787,
            "active": 2.759974787
          }
        ],
        "total": 125.74365376299998,
        "active": 7.306994563,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 1164,
          "shapeClasses": 58,
          "headerShards": 8
        }
      },
      "memory": 51,
      "memoryName": "N-gram",
      "weightIndexSource": "https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "aux": 4,
      "auxName": "MTP",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen38next",
      "parameterNote": "官方披露主模型 125B / 激活 6B，另有 51B N-gram 与 4B MTP；主干、记忆和辅助预测分开统计。1 个共享专家由模型卡与配置的 shared_expert_intermediate_size 对照确认。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/README.md"
    },
    {
      "id": "qwen4",
      "family": "qwen",
      "name": "Qwen4 35B-A3B",
      "hf": "Qwen/Qwen4-35B-A3B",
      "date": "2026-12-04",
      "dateType": "发布",
      "datePrecision": "日",
      "total": 35,
      "active": 3,
      "context": 1048576,
      "kind": "延续",
      "attention": "GDN + QSA",
      "headline": "新架构的紧凑代表",
      "change": "延续 Qwen4 架构路线，主干 35B、激活 3B，另有 20B N-gram 和约 2B MTP。",
      "impact": "主干规模、条件记忆和辅助预测参数采用独立口径。",
      "parent": "qwen38next",
      "license": "apache-2.0",
      "source": "https://github.com/QwenLM/Qwen4",
      "cardSource": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/README.md",
      "configSource": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/config.json",
      "layers": 40,
      "hidden": 2048,
      "experts": 256,
      "topK": 8,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 0.28574464,
            "active": 0.28574464
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 32.21225472,
            "active": 1.00663296
          },
          {
            "key": "shared",
            "total": 0.12591104,
            "active": 0.12591104
          },
          {
            "key": "router",
            "total": 0.02097152,
            "active": 0.02097152
          },
          {
            "key": "embedding",
            "total": 1.01711872,
            "active": 1.01711872
          },
          {
            "key": "other",
            "total": 1.375606403,
            "active": 1.375606403
          }
        ],
        "total": 35.037607042999994,
        "active": 3.831985283,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 972,
          "shapeClasses": 58,
          "headerShards": 3
        }
      },
      "memory": 20,
      "memoryName": "N-gram",
      "aux": 2,
      "auxName": "MTP",
      "weightIndexSource": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#qwen4",
      "parameterNote": "官方披露主模型 35B / 激活 3B，另有 20B N-gram 与 2B MTP。1 个共享专家单列；记忆与 MTP 不纳入主干参数分母。",
      "parameterScaleSource": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/README.md"
    },
    {
      "id": "minimax01",
      "family": "minimax",
      "name": "MiniMax Text-01",
      "hf": "MiniMaxAI/MiniMax-Text-01",
      "date": "2025-01",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 456,
      "active": 45.9,
      "context": 1000000,
      "kind": "起点",
      "attention": "Lightning + Softmax",
      "headline": "线性与全局注意力混合",
      "change": "456B 总参数、45.9B 激活；Lightning Attention 与 Softmax Attention 混合。",
      "impact": "公开训练上下文约 1M，另报告推理扩展到 4M。",
      "parent": null,
      "license": "参见模型许可",
      "source": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01",
      "cardSource": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/README.md",
      "configSource": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/config.json",
      "layers": 80,
      "hidden": 6144,
      "experts": 32,
      "topK": 2,
      "shared": 0,
      "configContext": 10240000,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 18.74911232,
            "active": 18.74911232
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 434.86543872,
            "active": 27.17908992
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.01572864,
            "active": 0.01572864
          },
          {
            "key": "embedding",
            "total": 2.458386432,
            "active": 2.458386432
          },
          {
            "key": "other",
            "total": 0.000989184,
            "active": 0.000989184
          }
        ],
        "total": 456.089655296,
        "active": 48.40330649599999,
        "method": "权重与配置联合核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。Text-01 快照中末尾分片未提供张量，最终 Norm 与语言输出头依据官方配置计算。",
        "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 8243,
          "shapeClasses": 20,
          "headerShards": 3
        }
      },
      "extended": 4000000,
      "contextNote": "官方训练上下文约 1M，报告推理扩展 4M；config 上限不是实际能力保证。",
      "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#minimax01",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/MiniMaxAI/MiniMax-Text-01/blob/main/README.md"
    },
    {
      "id": "minimaxm1",
      "family": "minimax",
      "name": "MiniMax M1",
      "hf": "MiniMaxAI/MiniMax-M1-80k",
      "date": "2025-06",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 456,
      "active": 45.9,
      "context": 1000000,
      "kind": "训练",
      "attention": "Lightning + Softmax",
      "headline": "在长上下文架构上强化推理",
      "change": "延续混合注意力 MoE 路线，探索大规模强化学习与长推理。",
      "impact": "能力和训练进展不自动等同于新主体架构。",
      "parent": "minimax01",
      "license": "apache-2.0",
      "source": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k",
      "cardSource": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/README.md",
      "configSource": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/config.json",
      "layers": 80,
      "hidden": 6144,
      "experts": 32,
      "topK": 2,
      "shared": 0,
      "configContext": 10240000,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 18.74911232,
            "active": 18.74911232
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 434.86543872,
            "active": 27.17908992
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.01572864,
            "active": 0.01572864
          },
          {
            "key": "embedding",
            "total": 2.458386432,
            "active": 2.458386432
          },
          {
            "key": "other",
            "total": 0.000989184,
            "active": 0.000989184
          }
        ],
        "total": 456.089655296,
        "active": 48.40330649599999,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 8243,
          "shapeClasses": 20,
          "headerShards": 3
        }
      },
      "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#minimaxm1",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/MiniMaxAI/MiniMax-M1-80k/blob/main/README.md"
    },
    {
      "id": "minimaxm2",
      "family": "minimax",
      "name": "MiniMax M2",
      "hf": "MiniMaxAI/MiniMax-M2",
      "date": "2025-10",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 230,
      "active": 10,
      "context": 196608,
      "kind": "架构",
      "attention": "GQA",
      "headline": "紧凑激活的专家路线",
      "change": "230B 总参数、10B 激活，采用 256 个路由专家、每 token 选择 8 个。",
      "impact": "单次激活规模更紧凑，部署仍需要容纳全部权重。",
      "parent": "minimaxm1",
      "license": "modified-mit",
      "source": "https://huggingface.co/MiniMaxAI/MiniMax-M2",
      "cardSource": "https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/README.md",
      "configSource": "https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/config.json",
      "layers": 62,
      "hidden": 3072,
      "experts": 256,
      "topK": 8,
      "shared": null,
      "configContext": 196608,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 2.730491904,
            "active": 2.730491904
          },
          {
            "key": "dense",
            "total": 0,
            "active": 0
          },
          {
            "key": "routed",
            "total": 224.680476672,
            "active": 7.021264896
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.048758784,
            "active": 0.048758784
          },
          {
            "key": "embedding",
            "total": 1.229193216,
            "active": 1.229193216
          },
          {
            "key": "other",
            "total": 0.000384,
            "active": 0.000384
          }
        ],
        "total": 228.68930457599998,
        "active": 11.0300928,
        "method": "按配置矩阵估算",
        "note": "按当前权重配置计算主干矩阵与归一化参数；共享权重只计一次，排除 MTP、量化尺度及条件记忆。激活估算按完整 Embedding / 输出头计入，与官方口径可能略有差异。"
      },
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#minimaxm2",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/MiniMaxAI/MiniMax-M2/blob/main/README.md"
    },
    {
      "id": "minimaxm3",
      "family": "minimax",
      "name": "MiniMax M3",
      "hf": "MiniMaxAI/MiniMax-M3",
      "date": "2026-06",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 428,
      "active": 23,
      "context": 1048576,
      "kind": "架构",
      "attention": "MSA",
      "headline": "原生多模态与稀疏注意力",
      "change": "采用 MiniMax Sparse Attention，原生混合文本、图像与视频，支持 1M 上下文。",
      "impact": "报告中的速度收益有特定上下文与运行条件。",
      "parent": "minimaxm2",
      "license": "minimax-community",
      "source": "https://huggingface.co/MiniMaxAI/MiniMax-M3",
      "cardSource": "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/README.md",
      "configSource": "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/config.json",
      "layers": 60,
      "hidden": 6144,
      "experts": 128,
      "topK": 4,
      "shared": 1,
      "configContext": 1048576,
      "moe": true,
      "multimodal": true,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 6.641448192,
            "active": 6.641448192
          },
          {
            "key": "dense",
            "total": 0.679477248,
            "active": 0.679477248
          },
          {
            "key": "routed",
            "total": 413.122166784,
            "active": 12.910067712
          },
          {
            "key": "shared",
            "total": 3.227516928,
            "active": 3.227516928
          },
          {
            "key": "router",
            "total": 0.04483392,
            "active": 0.04483392
          },
          {
            "key": "embedding",
            "total": 2.458386432,
            "active": 2.458386432
          },
          {
            "key": "other",
            "total": 0.000743424,
            "active": 0.000743424
          }
        ],
        "total": 426.174572928,
        "active": 25.962473856,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 22893,
          "shapeClasses": 34,
          "headerShards": 2
        }
      },
      "weightIndexSource": "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#minimaxm3",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/MiniMaxAI/MiniMax-M3/blob/main/README.md"
    },
    {
      "id": "mimo7",
      "family": "mimo",
      "name": "MiMo 7B",
      "hf": "XiaomiMiMo/MiMo-7B-RL",
      "date": "2025-04",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 7.622619136,
      "active": 7.622619136,
      "context": 32768,
      "kind": "起点",
      "attention": "GQA",
      "headline": "从小型推理模型出发",
      "change": "从头预训练 7B 模型，结合 MTP、SFT 与 RL 探索推理能力。",
      "impact": "Base、SFT 与 RL 为同一系列的训练分支。",
      "parent": null,
      "license": "mit",
      "source": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL",
      "cardSource": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/README.md",
      "configSource": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/config.json",
      "layers": 36,
      "hidden": 4096,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": 32768,
      "moe": false,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 1.510170624,
            "active": 1.510170624
          },
          {
            "key": "dense",
            "total": 4.869586944,
            "active": 4.869586944
          },
          {
            "key": "routed",
            "total": 0,
            "active": 0
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0,
            "active": 0
          },
          {
            "key": "embedding",
            "total": 1.24256256,
            "active": 1.24256256
          },
          {
            "key": "other",
            "total": 0.000299008,
            "active": 0.000299008
          }
        ],
        "total": 7.622619136,
        "active": 7.622619136,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 435,
          "shapeClasses": 15,
          "headerShards": 2
        }
      },
      "contextNote": "7B 是系列命名规模；当前权重 config 包含 36 层主干，另有 MTP。",
      "weightIndexSource": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "namedTotal": 7,
      "namedActive": 7,
      "parameterBasis": "config",
      "parameterNote": "7B 为型号档位；当前 RL 权重的语言主干为 7.622619136B，显示 7.6B。另含 0.2107904B MTP；完整发布权重为 7.833409536B，主干与 MTP 分别列出。",
      "parameterScaleSource": "https://huggingface.co/XiaomiMiMo/MiMo-7B-RL/blob/main/model.safetensors.index.json",
      "aux": 0.2107904,
      "auxName": "MTP",
      "parameterBasisLabel": "配置 / 权重核算",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#mimo7"
    },
    {
      "id": "mimoflash",
      "family": "mimo",
      "name": "MiMo V2 Flash",
      "hf": "XiaomiMiMo/MiMo-V2-Flash",
      "date": "2025-12",
      "dateType": "发布",
      "datePrecision": "月",
      "total": 309,
      "active": 15,
      "context": 262144,
      "kind": "架构",
      "attention": "SWA + Global",
      "headline": "局部窗口与全局注意力交替",
      "change": "48 层中采用 5:1 的滑动窗口与全局注意力组合；主干使用 MoE，附加 MTP 使用 Dense FFN。",
      "impact": "注意力模块类型与前馈模块类型分别统计。",
      "parent": "mimo7",
      "license": "mit",
      "source": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash",
      "cardSource": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/README.md",
      "configSource": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/config.json",
      "layers": 48,
      "hidden": 4096,
      "experts": 256,
      "topK": 8,
      "shared": 0,
      "configContext": 262144,
      "moe": true,
      "multimodal": false,
      "breakdown": {
        "complete": true,
        "parts": [
          {
            "key": "attention",
            "total": 4.482664896,
            "active": 4.482664896
          },
          {
            "key": "dense",
            "total": 0.201326592,
            "active": 0.201326592
          },
          {
            "key": "routed",
            "total": 302.795194368,
            "active": 9.462349824
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.049295104,
            "active": 0.049295104
          },
          {
            "key": "embedding",
            "total": 1.249902592,
            "active": 1.249902592
          },
          {
            "key": "other",
            "total": 0.000397312,
            "active": 0.000397312
          }
        ],
        "total": 308.77878086400005,
        "active": 15.445936320000001,
        "method": "按权重形状核算",
        "note": "依据官方权重清单和抽样张量形状，按实际层与专家数量核算语言主干；同一结构复用形状，并检查已读取样本的一致性。量化尺度、位置频率等运行缓冲不计入模型参数；MTP、视觉模块和条件记忆单列。FP4 专家按配置验证逻辑维度。激活按 Top-K 路由比例及完整非路由矩阵估算，属于参数口径，不是 FLOPs；与官方规模分别展示。",
        "weightIndexSource": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/model.safetensors.index.json",
        "activationComplete": true,
        "verification": {
          "tensors": 36523,
          "shapeClasses": 26,
          "headerShards": 7
        }
      },
      "weightIndexSource": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/model.safetensors.index.json",
      "parameterStatus": "main-estimated",
      "parameterStatusNote": "语言主干已完成拆分核算；配置估算与官方公布规模分别展示。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#mimoflash",
      "parameterNote": "总量与每 token 激活量采用官方披露口径；模块合计按公开配置及权重形状另行核算，完整词嵌入、输出头、辅助模块边界可能与披露口径不同。两套数值不强行对齐。",
      "parameterScaleSource": "https://huggingface.co/XiaomiMiMo/MiMo-V2-Flash/blob/main/README.md"
    },
    {
      "id": "minimaxm4",
      "family": "minimax",
      "name": "MiniMax M4",
      "hf": null,
      "date": "2026-12",
      "dateType": "技术仓库创建月份",
      "datePrecision": "月",
      "total": 2740,
      "active": 66,
      "context": 1000000,
      "kind": "架构",
      "attention": "MSA2",
      "headline": "MSA2 与 MFlashKV：面向硬件约束扩展规模",
      "change": "官方技术资料披露原生多模态 MoE：2.74T 总参数、每 token 激活 66B、1M token 上下文。引入 MiniMax Sparse Attention 2（MSA2）与 MFlashKV，将运行时 KV 缓存直接卸载到 SSD；训练采用跨集群专家模型训练与多教师 on-policy 蒸馏（MOPD）。",
      "impact": "将专家容量、稀疏注意力与缓存卸载结合，探索受计算和 HBM 容量约束的模型扩展。速度结论依赖报告中的硬件与运行条件；不能仅凭激活参数推断。",
      "parent": "minimaxm3",
      "license": "权重许可待发布",
      "source": "https://github.com/MiniMax-AI/MiniMax-M4",
      "cardSource": "https://github.com/MiniMax-AI/MiniMax-M4",
      "configSource": null,
      "layers": null,
      "hidden": null,
      "experts": null,
      "topK": null,
      "shared": null,
      "configContext": null,
      "moe": true,
      "multimodal": true,
      "breakdown": null,
      "modalityLabel": "原生多模态",
      "releaseStatus": "weights-pending",
      "reportSource": "https://github.com/MiniMax-AI/MiniMax-M4/blob/main/docs/MiniMax_M4_Technical_Report.pdf",
      "contextNote": "资料快照核验于 2026-12-06：官方 README 标记 “We will release the weights soon.” 技术报告已公开，权重待发布；时间线采用官方技术仓库创建月份（2026-12），不作为权重发布日期。上下文按官方 1M token 记录。",
      "breakdownNote": "目前仅录入官方技术资料披露的总参数与激活参数；尚未获得公开权重配置。Attention、Dense FFN、路由与共享专家、Embedding 等未逐项核验，保留未拆分状态。",
      "parameterStatus": "weights-pending",
      "parameterStatusNote": "权重待发布，公开权重配置尚不可用。",
      "parameterBasis": "official",
      "parameterBasisLabel": "官方披露",
      "parameterReviewedOn": "2026-12-07",
      "parameterReviewSource": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md#minimaxm4",
      "parameterNote": "官方技术资料披露 2.74T / 66B；截至本次快照权重仍待发布，只能确认披露规模，不能完成独立配置或张量拆分核算。",
      "parameterScaleSource": "https://github.com/MiniMax-AI/MiniMax-M4"
    }
  ],
  "prices": [
    {
      "id": "ds-flash",
      "name": "DeepSeek Flash",
      "version": "DeepSeek-V4.1-Flash-1017",
      "model": "ds-v41",
      "currency": "USD",
      "off": {
        "input": 0.15,
        "output": 0.6,
        "cache": 0.003
      },
      "peak": {
        "input": 0.3,
        "output": 1.2,
        "cache": 0.006
      }
    },
    {
      "id": "ds-pro",
      "name": "DeepSeek V4 Pro",
      "version": "DeepSeek-V4-Pro-0813",
      "model": "ds-v4-pro",
      "currency": "USD",
      "off": {
        "input": 0.66,
        "output": 1.98,
        "cache": 0.022
      },
      "peak": {
        "input": 1.32,
        "output": 3.96,
        "cache": 0.044
      }
    }
  ],
  "priceSource": "https://api-docs.deepseek.com/quick_start/pricing",
  "parameterReview": {
    "updated": "2026-12-07",
    "source": "https://github.com/tom-zju/china-open-model-atlas/blob/main/docs/PARAMETER-REVIEW.md",
    "denseConvention": "Dense 没有 MoE 专家路由；按整模型参数口径，激活量与总量相同（100%）。词嵌入和输出头按完整矩阵计入，不是统计某 token 实际查到的词表行，也不等于 FLOPs 或显存。"
  }
};
