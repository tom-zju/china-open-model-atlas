window.DEPLOYMENT_THEORY_DATA = {
  "version": 3,
  "models": {
    "ds1017": {
      "hidden": 5120,
      "layers": 40,
      "heads": 64,
      "experts": 384,
      "topK": 6,
      "expertHidden": 5120,
      "source": "theory-ds1017",
      "residualStreams": 4,
      "moeDim": 2304,
      "kind": "compressed",
      "kvSources": 4,
      "indexSources": 8,
      "headDim": 512,
      "ropeDim": 64,
      "window": 128,
      "topTokens": 512,
      "indexHeads": 32,
      "indexDim": 128,
      "fullLayers": 0,
      "linearLayers": 0,
      "cacheShard": 1,
      "parameters": {
        "totalB": 552.0514489440001,
        "activeB": 16.963116144,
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
        "inputB": 0.6619136,
        "headB": 0.6619136,
        "mainEncodedGB": 282.286771648,
        "residualEncodedGB": 227.999251352,
        "source": "tensor-ds1017",
        "method": "索引 + 抽样张量形状；同结构复用并核验样本",
        "templates": 419,
        "headerShards": 9
      },
      "ced": {
        "encoderLayers": 20,
        "encoderGlobalLayers": 18,
        "encoderIndexLayers": 3,
        "decoderReindexLayers": 4,
        "candidatePositions": 16384,
        "globalProjectionB": 0.0262144,
        "source": "ced-v41-path",
        "projectionScope": "主KV/压缩投影的形状预算；不宣称包含全部注意力投影",
        "kvSourceLayerIds": [
          2,
          8,
          14,
          20
        ],
        "indexSourceLayerIds": [
          2,
          8,
          14,
          20,
          24,
          28,
          32,
          36
        ]
      }
    },
    "k31": {
      "hidden": 7168,
      "layers": 93,
      "heads": 96,
      "experts": 896,
      "topK": 16,
      "expertHidden": 3584,
      "source": "theory-k31",
      "residualStreams": 1,
      "moeDim": 3072,
      "kind": "mla-linear",
      "fullLayers": 24,
      "linearLayers": 69,
      "kvDim": 512,
      "headDim": 128,
      "valueDim": 128,
      "linearHeads": 96,
      "linearDim": 128,
      "conv": 4,
      "topTokens": 2048,
      "indexHeads": 32,
      "indexDim": 128,
      "indexCompress": 1,
      "cacheShard": 1,
      "parameters": {
        "totalB": 2779.663004416,
        "activeB": 105.54254617600002,
        "parts": [
          {
            "key": "attention",
            "total": 36.369321216,
            "active": 36.369321216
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
        "inputB": 1.17440512,
        "headB": 1.17440512,
        "mainEncodedGB": 1475.237008384,
        "residualEncodedGB": 85.980368896,
        "source": "tensor-k31",
        "method": "索引 + 抽样张量形状；同结构复用并核验样本",
        "templates": 66,
        "headerShards": 4
      }
    },
    "glm53": {
      "hidden": 4096,
      "layers": 45,
      "heads": 64,
      "experts": 288,
      "topK": 8,
      "expertHidden": 4096,
      "source": "theory-glm53",
      "residualStreams": 4,
      "moeDim": 2048,
      "kind": "mla-linear",
      "fullLayers": 11,
      "linearLayers": 34,
      "kvDim": 512,
      "headDim": 256,
      "valueDim": 256,
      "linearHeads": 64,
      "linearDim": 128,
      "conv": 4,
      "topTokens": 2048,
      "indexHeads": 32,
      "indexDim": 128,
      "indexCompress": 4,
      "cacheShard": 1,
      "parameters": {
        "totalB": 313.32681196600004,
        "activeB": 17.376721726000003,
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
        "inputB": 0.63438848,
        "headB": 0.63438848,
        "mainEncodedGB": 319.631161592,
        "residualEncodedGB": 8.695609984,
        "source": "tensor-glm53",
        "method": "索引 + 抽样张量形状；同结构复用并核验样本",
        "templates": 64,
        "headerShards": 4
      }
    },
    "qwen4": {
      "hidden": 2048,
      "layers": 40,
      "heads": 16,
      "experts": 256,
      "topK": 8,
      "expertHidden": 2048,
      "source": "theory-qwen4",
      "residualStreams": 4,
      "moeDim": 512,
      "kind": "gqa-linear",
      "fullLayers": 10,
      "linearLayers": 30,
      "kvHeads": 2,
      "headDim": 256,
      "valueDim": 256,
      "linearHeads": 32,
      "linearKeyHeads": 16,
      "linearDim": 128,
      "conv": 4,
      "topTokens": 2048,
      "indexHeads": 4,
      "indexDim": 128,
      "indexCompress": 4,
      "cacheShard": 2,
      "parameters": {
        "totalB": 35.037607042999994,
        "activeB": 3.831985283,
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
        "inputB": 0.50855936,
        "headB": 0.50855936,
        "mainEncodedGB": 70.075214104,
        "residualEncodedGB": 43.571309792,
        "source": "tensor-qwen4",
        "method": "索引 + 抽样张量形状；同结构复用并核验样本",
        "templates": 58,
        "headerShards": 3
      }
    },
    "mimo26": {
      "hidden": 6144,
      "layers": 70,
      "heads": 128,
      "experts": 384,
      "topK": 8,
      "expertHidden": 6144,
      "source": "theory-mimo26",
      "residualStreams": 1,
      "moeDim": 2048,
      "kind": "gqa-swa",
      "fullLayers": 10,
      "swaLayers": 60,
      "linearLayers": 0,
      "kvHeads": 8,
      "headDim": 192,
      "valueDim": 128,
      "window": 128,
      "cacheShard": 8,
      "parameters": {
        "totalB": 1021.2743407359999,
        "activeB": 41.921133952,
        "parts": [
          {
            "key": "attention",
            "total": 18.71708928,
            "active": 18.71708928
          },
          {
            "key": "dense",
            "total": 0.301989888,
            "active": 0.301989888
          },
          {
            "key": "routed",
            "total": 1000.190509056,
            "active": 20.837302272
          },
          {
            "key": "shared",
            "total": 0,
            "active": 0
          },
          {
            "key": "router",
            "total": 0.16281792,
            "active": 0.16281792
          },
          {
            "key": "embedding",
            "total": 1.874853888,
            "active": 1.874853888
          },
          {
            "key": "other",
            "total": 0.027080704,
            "active": 0.027080704
          }
        ],
        "inputB": 0.937426944,
        "headB": 0.937426944,
        "mainEncodedGB": 530.290330112,
        "residualEncodedGB": 35.737660672,
        "source": "tensor-mimo26",
        "method": "索引 + 抽样张量形状；同结构复用并核验样本",
        "templates": 42,
        "headerShards": 2
      }
    },
    "m4": {
      "kind": "assumed",
      "source": "m4-report",
      "assumed": true
    },
    "glm54": {
      "hidden": 6144,
      "layers": 78,
      "heads": 64,
      "experts": 256,
      "topK": 8,
      "expertHidden": 6144,
      "kind": "loop",
      "source": "glm54-card",
      "structureLimited": true,
      "loopLayers": 28,
      "loopCycles": 2,
      "parameters": null
    }
  },
  "sources": [
    {
      "id": "tensor-ds1017",
      "title": "deepseek-ai/DeepSeek-V4.1-Flash-1017 · 主干张量拆分",
      "url": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017/blob/main/model.safetensors.index.json",
      "accessUrl": "https://hf-mirror.com/deepseek-ai/DeepSeek-V4.1-Flash-1017/resolve/main/model.safetensors.index.json",
      "type": "张量形状核算",
      "retrievedAt": "2026-12-07",
      "sha256": "8eddf20badad86ab8e138ed3d5cd139672413a44c7111a6aefb6213bfb08d7a1",
      "quote": "{\n  \"totalB\": 552.0514489440001,\n  \"activeB\": 16.963116144,\n  \"parts\": [\n    {\n      \"key\": \"attention\",\n      \"total\": 5.260913664,\n      \"active\": 5.260913664\n    },\n    {\n      \"key\": \"dense\",\n      \"total\": 0.276839424,\n      \"active\": 0.276839424\n    },\n    {\n      \"key\": \"routed\",\n      \"total\": 543.5817984,\n      \"active\": 8.4934656\n    },\n    {\n      \"key\": \"shared\",\n      \"total\": 1.4155776,\n      \"active\": 1.4155776\n    },\n    {\n      \"key\": \"router\",\n      \"total\": 0.07865856,\n      \"active\": 0.07865856\n    },\n    {\n      \"key\": \"embedding\",\n      \"total\": 1.3238272,\n      \"active\": 1.3238272\n    },\n    {\n      \"key\": \"other\",\n      \"total\": 0.113834096,\n      \"active\": 0.113834096\n    }\n  ],\n  \"inputB\": 0.6619136,\n  \"headB\": 0.6619136,\n  \"mainEncodedGB\": 282.286771648,\n  \"residualEncodedGB\": 227.999251352,\n  \"source\": \"tensor-ds1017\",\n  \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n  \"templates\": 419,\n  \"headerShards\": 9\n}"
    },
    {
      "id": "theory-ds1017",
      "title": "deepseek-ai/DeepSeek-V4.1-Flash-1017 · config.json",
      "url": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1017/blob/main/config.json",
      "accessUrl": "https://hf-mirror.com/deepseek-ai/DeepSeek-V4.1-Flash-1017/resolve/main/config.json",
      "type": "公开配置快照",
      "retrievedAt": "2026-12-06T21:26:51.398Z",
      "sha256": "8be45ce0476004a3f529fd896115a4a2e800a129ad2d3ec05b16050f52e21879",
      "quote": "{\n  \"hidden\": 5120,\n  \"layers\": 40,\n  \"heads\": 64,\n  \"experts\": 384,\n  \"topK\": 6,\n  \"expertHidden\": 5120,\n  \"source\": \"theory-ds1017\",\n  \"residualStreams\": 4,\n  \"moeDim\": 2304,\n  \"kind\": \"compressed\",\n  \"kvSources\": 4,\n  \"indexSources\": 8,\n  \"headDim\": 512,\n  \"ropeDim\": 64,\n  \"window\": 128,\n  \"topTokens\": 512,\n  \"indexHeads\": 32,\n  \"indexDim\": 128,\n  \"pPhaseFraction\": 0.5,\n  \"fullLayers\": 0,\n  \"linearLayers\": 0,\n  \"cacheShard\": 1,\n  \"parameters\": {\n    \"totalB\": 552.0514489440001,\n    \"activeB\": 16.963116144,\n    \"parts\": [\n      {\n        \"key\": \"attention\",\n        \"total\": 5.260913664,\n        \"active\": 5.260913664\n      },\n      {\n        \"key\": \"dense\",\n        \"total\": 0.276839424,\n        \"active\": 0.276839424\n      },\n      {\n        \"key\": \"routed\",\n        \"total\": 543.5817984,\n        \"active\": 8.4934656\n      },\n      {\n        \"key\": \"shared\",\n        \"total\": 1.4155776,\n        \"active\": 1.4155776\n      },\n      {\n        \"key\": \"router\",\n        \"total\": 0.07865856,\n        \"active\": 0.07865856\n      },\n      {\n        \"key\": \"embedding\",\n        \"total\": 1.3238272,\n        \"active\": 1.3238272\n      },\n      {\n        \"key\": \"other\",\n        \"total\": 0.113834096,\n        \"active\": 0.113834096\n      }\n    ],\n    \"inputB\": 0.6619136,\n    \"headB\": 0.6619136,\n    \"mainEncodedGB\": 282.286771648,\n    \"residualEncodedGB\": 227.999251352,\n    \"source\": \"tensor-ds1017\",\n    \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n    \"templates\": 419,\n    \"headerShards\": 9\n  }\n}"
    },
    {
      "id": "tensor-k31",
      "title": "moonshotai/Kimi-K3.1-Pro · 主干张量拆分",
      "url": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro/blob/main/model.safetensors.index.json",
      "accessUrl": "https://hf-mirror.com/moonshotai/Kimi-K3.1-Pro/resolve/main/model.safetensors.index.json",
      "type": "张量形状核算",
      "retrievedAt": "2026-12-07",
      "sha256": "8eddf20badad86ab8e138ed3d5cd139672413a44c7111a6aefb6213bfb08d7a1",
      "quote": "{\n  \"totalB\": 2779.663004416,\n  \"activeB\": 105.54254617600002,\n  \"parts\": [\n    {\n      \"key\": \"attention\",\n      \"total\": 36.369321216,\n      \"active\": 36.369321216\n    },\n    {\n      \"key\": \"dense\",\n      \"total\": 0.726663168,\n      \"active\": 0.726663168\n    },\n    {\n      \"key\": \"routed\",\n      \"total\": 2722.740830208,\n      \"active\": 48.620371968\n    },\n    {\n      \"key\": \"shared\",\n      \"total\": 12.155092992,\n      \"active\": 12.155092992\n    },\n    {\n      \"key\": \"router\",\n      \"total\": 0.590955008,\n      \"active\": 0.590955008\n    },\n    {\n      \"key\": \"embedding\",\n      \"total\": 2.34881024,\n      \"active\": 2.34881024\n    },\n    {\n      \"key\": \"other\",\n      \"total\": 4.731331584,\n      \"active\": 4.731331584\n    }\n  ],\n  \"inputB\": 1.17440512,\n  \"headB\": 1.17440512,\n  \"mainEncodedGB\": 1475.237008384,\n  \"residualEncodedGB\": 85.980368896,\n  \"source\": \"tensor-k31\",\n  \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n  \"templates\": 66,\n  \"headerShards\": 4\n}"
    },
    {
      "id": "theory-k31",
      "title": "moonshotai/Kimi-K3.1-Pro · config.json",
      "url": "https://huggingface.co/moonshotai/Kimi-K3.1-Pro/blob/main/config.json",
      "accessUrl": "https://hf-mirror.com/moonshotai/Kimi-K3.1-Pro/resolve/main/config.json",
      "type": "公开配置快照",
      "retrievedAt": "2026-12-06T21:26:50.474Z",
      "sha256": "d95037631e3f23bf527a9f476f25209b231b46853a84877b9c56d5672b8d1202",
      "quote": "{\n  \"hidden\": 7168,\n  \"layers\": 93,\n  \"heads\": 96,\n  \"experts\": 896,\n  \"topK\": 16,\n  \"expertHidden\": 3584,\n  \"source\": \"theory-k31\",\n  \"residualStreams\": 1,\n  \"moeDim\": 3072,\n  \"kind\": \"mla-linear\",\n  \"fullLayers\": 24,\n  \"linearLayers\": 69,\n  \"kvDim\": 512,\n  \"headDim\": 128,\n  \"valueDim\": 128,\n  \"linearHeads\": 96,\n  \"linearDim\": 128,\n  \"conv\": 4,\n  \"topTokens\": 2048,\n  \"indexHeads\": 32,\n  \"indexDim\": 128,\n  \"indexCompress\": 1,\n  \"cacheShard\": 1,\n  \"parameters\": {\n    \"totalB\": 2779.663004416,\n    \"activeB\": 105.54254617600002,\n    \"parts\": [\n      {\n        \"key\": \"attention\",\n        \"total\": 36.369321216,\n        \"active\": 36.369321216\n      },\n      {\n        \"key\": \"dense\",\n        \"total\": 0.726663168,\n        \"active\": 0.726663168\n      },\n      {\n        \"key\": \"routed\",\n        \"total\": 2722.740830208,\n        \"active\": 48.620371968\n      },\n      {\n        \"key\": \"shared\",\n        \"total\": 12.155092992,\n        \"active\": 12.155092992\n      },\n      {\n        \"key\": \"router\",\n        \"total\": 0.590955008,\n        \"active\": 0.590955008\n      },\n      {\n        \"key\": \"embedding\",\n        \"total\": 2.34881024,\n        \"active\": 2.34881024\n      },\n      {\n        \"key\": \"other\",\n        \"total\": 4.731331584,\n        \"active\": 4.731331584\n      }\n    ],\n    \"inputB\": 1.17440512,\n    \"headB\": 1.17440512,\n    \"mainEncodedGB\": 1475.237008384,\n    \"residualEncodedGB\": 85.980368896,\n    \"source\": \"tensor-k31\",\n    \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n    \"templates\": 66,\n    \"headerShards\": 4\n  }\n}"
    },
    {
      "id": "tensor-glm53",
      "title": "zai-org/GLM-5.3-Flash · 主干张量拆分",
      "url": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/model.safetensors.index.json",
      "accessUrl": "https://hf-mirror.com/zai-org/GLM-5.3-Flash/resolve/main/model.safetensors.index.json",
      "type": "张量形状核算",
      "retrievedAt": "2026-12-07",
      "sha256": "b2bd5b185d01fc93ea265f666bafe90de46eb4d612bf78dc3ba0fe54dce6e1bc",
      "quote": "{\n  \"totalB\": 313.32681196600004,\n  \"activeB\": 17.376721726000003,\n  \"parts\": [\n    {\n      \"key\": \"attention\",\n      \"total\": 6.056956544,\n      \"active\": 6.056956544\n    },\n    {\n      \"key\": \"dense\",\n      \"total\": 0.452984832,\n      \"active\": 0.452984832\n    },\n    {\n      \"key\": \"routed\",\n      \"total\": 304.405807104,\n      \"active\": 8.455716864\n    },\n    {\n      \"key\": \"shared\",\n      \"total\": 1.056964608,\n      \"active\": 1.056964608\n    },\n    {\n      \"key\": \"router\",\n      \"total\": 0.049557312,\n      \"active\": 0.049557312\n    },\n    {\n      \"key\": \"embedding\",\n      \"total\": 1.26877696,\n      \"active\": 1.26877696\n    },\n    {\n      \"key\": \"other\",\n      \"total\": 0.035764606,\n      \"active\": 0.035764606\n    }\n  ],\n  \"inputB\": 0.63438848,\n  \"headB\": 0.63438848,\n  \"mainEncodedGB\": 319.631161592,\n  \"residualEncodedGB\": 8.695609984,\n  \"source\": \"tensor-glm53\",\n  \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n  \"templates\": 64,\n  \"headerShards\": 4\n}"
    },
    {
      "id": "theory-glm53",
      "title": "zai-org/GLM-5.3-Flash · config.json",
      "url": "https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json",
      "accessUrl": "https://hf-mirror.com/zai-org/GLM-5.3-Flash/resolve/main/config.json",
      "type": "公开配置快照",
      "retrievedAt": "2026-12-06",
      "sha256": "bb8f01c42cb92a52ca72e65afb4d5bd8d11aef083cd210e8de25dfb904f23e9f",
      "quote": "{\n  \"hidden\": 4096,\n  \"layers\": 45,\n  \"heads\": 64,\n  \"experts\": 288,\n  \"topK\": 8,\n  \"expertHidden\": 4096,\n  \"source\": \"theory-glm53\",\n  \"residualStreams\": 4,\n  \"moeDim\": 2048,\n  \"kind\": \"mla-linear\",\n  \"fullLayers\": 11,\n  \"linearLayers\": 34,\n  \"kvDim\": 512,\n  \"headDim\": 256,\n  \"valueDim\": 256,\n  \"linearHeads\": 64,\n  \"linearDim\": 128,\n  \"conv\": 4,\n  \"topTokens\": 2048,\n  \"indexHeads\": 32,\n  \"indexDim\": 128,\n  \"indexCompress\": 4,\n  \"cacheShard\": 1,\n  \"parameters\": {\n    \"totalB\": 313.32681196600004,\n    \"activeB\": 17.376721726000003,\n    \"parts\": [\n      {\n        \"key\": \"attention\",\n        \"total\": 6.056956544,\n        \"active\": 6.056956544\n      },\n      {\n        \"key\": \"dense\",\n        \"total\": 0.452984832,\n        \"active\": 0.452984832\n      },\n      {\n        \"key\": \"routed\",\n        \"total\": 304.405807104,\n        \"active\": 8.455716864\n      },\n      {\n        \"key\": \"shared\",\n        \"total\": 1.056964608,\n        \"active\": 1.056964608\n      },\n      {\n        \"key\": \"router\",\n        \"total\": 0.049557312,\n        \"active\": 0.049557312\n      },\n      {\n        \"key\": \"embedding\",\n        \"total\": 1.26877696,\n        \"active\": 1.26877696\n      },\n      {\n        \"key\": \"other\",\n        \"total\": 0.035764606,\n        \"active\": 0.035764606\n      }\n    ],\n    \"inputB\": 0.63438848,\n    \"headB\": 0.63438848,\n    \"mainEncodedGB\": 319.631161592,\n    \"residualEncodedGB\": 8.695609984,\n    \"source\": \"tensor-glm53\",\n    \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n    \"templates\": 64,\n    \"headerShards\": 4\n  }\n}"
    },
    {
      "id": "tensor-qwen4",
      "title": "Qwen/Qwen4-35B-A3B · 主干张量拆分",
      "url": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/model.safetensors.index.json",
      "accessUrl": "https://hf-mirror.com/Qwen/Qwen4-35B-A3B/resolve/main/model.safetensors.index.json",
      "type": "张量形状核算",
      "retrievedAt": "2026-12-07",
      "sha256": "b2bd5b185d01fc93ea265f666bafe90de46eb4d612bf78dc3ba0fe54dce6e1bc",
      "quote": "{\n  \"totalB\": 35.037607042999994,\n  \"activeB\": 3.831985283,\n  \"parts\": [\n    {\n      \"key\": \"attention\",\n      \"total\": 0.28574464,\n      \"active\": 0.28574464\n    },\n    {\n      \"key\": \"dense\",\n      \"total\": 0,\n      \"active\": 0\n    },\n    {\n      \"key\": \"routed\",\n      \"total\": 32.21225472,\n      \"active\": 1.00663296\n    },\n    {\n      \"key\": \"shared\",\n      \"total\": 0.12591104,\n      \"active\": 0.12591104\n    },\n    {\n      \"key\": \"router\",\n      \"total\": 0.02097152,\n      \"active\": 0.02097152\n    },\n    {\n      \"key\": \"embedding\",\n      \"total\": 1.01711872,\n      \"active\": 1.01711872\n    },\n    {\n      \"key\": \"other\",\n      \"total\": 1.375606403,\n      \"active\": 1.375606403\n    }\n  ],\n  \"inputB\": 0.50855936,\n  \"headB\": 0.50855936,\n  \"mainEncodedGB\": 70.075214104,\n  \"residualEncodedGB\": 43.571309792,\n  \"source\": \"tensor-qwen4\",\n  \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n  \"templates\": 58,\n  \"headerShards\": 3\n}"
    },
    {
      "id": "theory-qwen4",
      "title": "Qwen/Qwen4-35B-A3B · config.json",
      "url": "https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/config.json",
      "accessUrl": "https://hf-mirror.com/Qwen/Qwen4-35B-A3B/resolve/main/config.json",
      "type": "公开配置快照",
      "retrievedAt": "2026-12-06T21:26:51.953Z",
      "sha256": "14f1a7430d1af641c545ad54bff3c0541994dc5a8061cd58245ff6f484a0b1ba",
      "quote": "{\n  \"hidden\": 2048,\n  \"layers\": 40,\n  \"heads\": 16,\n  \"experts\": 256,\n  \"topK\": 8,\n  \"expertHidden\": 2048,\n  \"source\": \"theory-qwen4\",\n  \"residualStreams\": 4,\n  \"moeDim\": 512,\n  \"kind\": \"gqa-linear\",\n  \"fullLayers\": 10,\n  \"linearLayers\": 30,\n  \"kvHeads\": 2,\n  \"headDim\": 256,\n  \"valueDim\": 256,\n  \"linearHeads\": 32,\n  \"linearKeyHeads\": 16,\n  \"linearDim\": 128,\n  \"conv\": 4,\n  \"topTokens\": 2048,\n  \"indexHeads\": 4,\n  \"indexDim\": 128,\n  \"indexCompress\": 4,\n  \"cacheShard\": 2,\n  \"parameters\": {\n    \"totalB\": 35.037607042999994,\n    \"activeB\": 3.831985283,\n    \"parts\": [\n      {\n        \"key\": \"attention\",\n        \"total\": 0.28574464,\n        \"active\": 0.28574464\n      },\n      {\n        \"key\": \"dense\",\n        \"total\": 0,\n        \"active\": 0\n      },\n      {\n        \"key\": \"routed\",\n        \"total\": 32.21225472,\n        \"active\": 1.00663296\n      },\n      {\n        \"key\": \"shared\",\n        \"total\": 0.12591104,\n        \"active\": 0.12591104\n      },\n      {\n        \"key\": \"router\",\n        \"total\": 0.02097152,\n        \"active\": 0.02097152\n      },\n      {\n        \"key\": \"embedding\",\n        \"total\": 1.01711872,\n        \"active\": 1.01711872\n      },\n      {\n        \"key\": \"other\",\n        \"total\": 1.375606403,\n        \"active\": 1.375606403\n      }\n    ],\n    \"inputB\": 0.50855936,\n    \"headB\": 0.50855936,\n    \"mainEncodedGB\": 70.075214104,\n    \"residualEncodedGB\": 43.571309792,\n    \"source\": \"tensor-qwen4\",\n    \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n    \"templates\": 58,\n    \"headerShards\": 3\n  }\n}"
    },
    {
      "id": "tensor-mimo26",
      "title": "XiaomiMiMo/MiMo-V2.6-Pro-MOPD · 主干张量拆分",
      "url": "https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-MOPD/blob/main/model.safetensors.index.json",
      "accessUrl": "https://hf-mirror.com/XiaomiMiMo/MiMo-V2.6-Pro-MOPD/resolve/main/model.safetensors.index.json",
      "type": "张量形状核算",
      "retrievedAt": "2026-12-07",
      "sha256": "8eddf20badad86ab8e138ed3d5cd139672413a44c7111a6aefb6213bfb08d7a1",
      "quote": "{\n  \"totalB\": 1021.2743407359999,\n  \"activeB\": 41.921133952,\n  \"parts\": [\n    {\n      \"key\": \"attention\",\n      \"total\": 18.71708928,\n      \"active\": 18.71708928\n    },\n    {\n      \"key\": \"dense\",\n      \"total\": 0.301989888,\n      \"active\": 0.301989888\n    },\n    {\n      \"key\": \"routed\",\n      \"total\": 1000.190509056,\n      \"active\": 20.837302272\n    },\n    {\n      \"key\": \"shared\",\n      \"total\": 0,\n      \"active\": 0\n    },\n    {\n      \"key\": \"router\",\n      \"total\": 0.16281792,\n      \"active\": 0.16281792\n    },\n    {\n      \"key\": \"embedding\",\n      \"total\": 1.874853888,\n      \"active\": 1.874853888\n    },\n    {\n      \"key\": \"other\",\n      \"total\": 0.027080704,\n      \"active\": 0.027080704\n    }\n  ],\n  \"inputB\": 0.937426944,\n  \"headB\": 0.937426944,\n  \"mainEncodedGB\": 530.290330112,\n  \"residualEncodedGB\": 35.737660672,\n  \"source\": \"tensor-mimo26\",\n  \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n  \"templates\": 42,\n  \"headerShards\": 2\n}"
    },
    {
      "id": "theory-mimo26",
      "title": "XiaomiMiMo/MiMo-V2.6-Pro-MOPD · config.json",
      "url": "https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-MOPD/blob/main/config.json",
      "accessUrl": "https://hf-mirror.com/XiaomiMiMo/MiMo-V2.6-Pro-MOPD/resolve/main/config.json",
      "type": "公开配置快照",
      "retrievedAt": "2026-12-06T21:26:49.918Z",
      "sha256": "a9dc00e2a0c2c172efd198f42e81e41c95472021b57c65366c06587d44038b62",
      "quote": "{\n  \"hidden\": 6144,\n  \"layers\": 70,\n  \"heads\": 128,\n  \"experts\": 384,\n  \"topK\": 8,\n  \"expertHidden\": 6144,\n  \"source\": \"theory-mimo26\",\n  \"residualStreams\": 1,\n  \"moeDim\": 2048,\n  \"kind\": \"gqa-swa\",\n  \"fullLayers\": 10,\n  \"swaLayers\": 60,\n  \"linearLayers\": 0,\n  \"kvHeads\": 8,\n  \"headDim\": 192,\n  \"valueDim\": 128,\n  \"window\": 128,\n  \"cacheShard\": 8,\n  \"parameters\": {\n    \"totalB\": 1021.2743407359999,\n    \"activeB\": 41.921133952,\n    \"parts\": [\n      {\n        \"key\": \"attention\",\n        \"total\": 18.71708928,\n        \"active\": 18.71708928\n      },\n      {\n        \"key\": \"dense\",\n        \"total\": 0.301989888,\n        \"active\": 0.301989888\n      },\n      {\n        \"key\": \"routed\",\n        \"total\": 1000.190509056,\n        \"active\": 20.837302272\n      },\n      {\n        \"key\": \"shared\",\n        \"total\": 0,\n        \"active\": 0\n      },\n      {\n        \"key\": \"router\",\n        \"total\": 0.16281792,\n        \"active\": 0.16281792\n      },\n      {\n        \"key\": \"embedding\",\n        \"total\": 1.874853888,\n        \"active\": 1.874853888\n      },\n      {\n        \"key\": \"other\",\n        \"total\": 0.027080704,\n        \"active\": 0.027080704\n      }\n    ],\n    \"inputB\": 0.937426944,\n    \"headB\": 0.937426944,\n    \"mainEncodedGB\": 530.290330112,\n    \"residualEncodedGB\": 35.737660672,\n    \"source\": \"tensor-mimo26\",\n    \"method\": \"索引 + 抽样张量形状；同结构复用并核验样本\",\n    \"templates\": 42,\n    \"headerShards\": 2\n  }\n}"
    },
    {
      "id": "ced-v41-path",
      "title": "DeepSeek-V4.1 技术报告 · CED / CSA2 执行路径",
      "url": "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf",
      "type": "原始报告 + 配置形状预算",
      "retrievedAt": "2026-12-25",
      "sha256": "ba68e2e40408125ae6d2f63a9a241b61c73910691c74ec1a2a7023c851eac08d",
      "quote": "§2.2：20层编码器 + 20层解码器；Prefill 执行编码器与最后 n_win tokens 的 Decoder SWA Bounded Replay；O(NL/2+n_win L/2)。§2.3 / §3.3：编码器3个Full，解码器1个Full+4个Reindex，候选最多2048块×8位置。层内矩阵仍按聚合形状按层分配，不是逐kernel实测。"
    }
  ]
};
