(() => {
  'use strict';
  // Model-specific evidence: sharing, pooling and candidate restriction are separate axes.
  const models={
    glm53flash:[{
      id:'index-pooling',title:'索引池化 / 压缩',short:'索引池化 ×4',
      copy:'公开配置 index_kpool=4，压缩索引键并保留尾部；主体读取选中池覆盖的 token KV。此节点的 indexer_types 全为 full，不标作跨层 IndexShare。',
      source:'https://huggingface.co/zai-org/GLM-5.3-Flash/blob/main/config.json',
      evidence:'配置字段：index_kpool、index_kpool_compress、index_kpool_always_select_tail、indexer_types'
    }],
    glm54:[{
      id:'indexshare',title:'跨层 Top-K 复用',short:'Full / Shared 索引',
      copy:'GLM-5.4 配置分列 21 个 full 与 57 个 shared 主干层；Full 产生新 Top-K，Shared 复用对应索引选择，各层仍计算自己的主体注意力。官方 IndexShare 采用说明见 GLM-5.2，不能将技术首次采用归给 5.4。',
      source:'https://huggingface.co/zai-org/GLM-5.4/blob/main/config.json',
      evidence:'indexer_types：21 full / 57 shared；该字段描述独立主干层，不包含重复执行次数'
    },{
      id:'loop',title:'Loop 第二遍 KV / 索引复用',short:'Loop 第二遍复用',
      copy:'第二遍复用第一遍的逐层 latent KV 和 Top-K，不重算独立索引器；本遍查询和 128-token SWA KV 继续计算。它与跨层共享是两种不同的复用关系。',
      source:'https://github.com/zai-org/GLM-5/blob/main/resources/model_54.png',
      evidence:'官方 Loop Architecture：Pass 1 Prefix、Pass 2 SWA KV、No Indexer in Pass 2'
    }],
    'ds-v41':[{
      id:'csa2',title:'Full / Reindex / Reuse',short:'KV 与 Top-K 复用',
      copy:'Full 新建全局 KV 和索引键并选择 Top-K；Reindex 复用全局数据但重算选择；Reuse 复用 Top-K，不生成索引查询或评分。所有模式的本层 Main Q 与 SWA KV 独立。',
      source:'https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=10',
      evidence:'Figure 4 / §2.3.1 · 全局数据共享和索引选择复用分别标注'
    },{
      id:'candidate-pool',title:'分层索引候选池',short:'候选池 → 重选',
      copy:'解码器首个 Full 扫描完整可见历史并建立候选池；后续 Reindex 只在池内重新选 Top-512。示例最多 2,048 块 × 8 位置 = 16,384 候选，并非最后读取 16,384 项。',
      source:'https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/314113f8a7dadb388215396ba5fbee2c610a04d6/DeepSeek_V41_Tech_Report.pdf#page=11',
      evidence:'Figure 5 / §2.3.2 · 仅 CED 解码器的分层索引；第一层仍扫描历史'
    }]
  };
  const forModel=m=>models[m.id]||[];
  const terms=m=>[...new Set(forModel(m).map(x=>x.id))];
  window.ARCHITECTURE_INDEXING={models,forModel,terms};
})();
