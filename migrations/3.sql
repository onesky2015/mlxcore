
-- Insert sample n8n templates for AI应用市场
INSERT INTO n8n_templates (name, description, category, template_url, input_schema, price, is_active, usage_count) VALUES
(
  'AI博客助手', 
  '智能写作助手，根据关键词或主题，自动生成高质量博客文章。支持SEO优化、多种写作风格、自动配图等功能。', 
  'content_creation',
  'https://templates.n8n.io/ai-blog-assistant',
  '{"topic": {"type": "string", "required": true, "description": "博客主题或关键词"}, "style": {"type": "string", "enum": ["professional", "casual", "technical"], "description": "写作风格"}, "length": {"type": "number", "description": "文章长度（字数）"}}',
  0,
  1,
  456
),
(
  '社媒内容助手', 
  '一键生成多平台社交媒体内容，支持微博、小红书、抖音等平台。自动适配不同平台的内容格式和风格要求。', 
  'social_media',
  'https://templates.n8n.io/social-media-assistant',
  '{"content_idea": {"type": "string", "required": true, "description": "内容创意或主题"}, "platforms": {"type": "array", "items": {"type": "string"}, "description": "目标平台"}, "tone": {"type": "string", "enum": ["funny", "professional", "inspiring"], "description": "内容语调"}}',
  0,
  1,
  789
),
(
  '文档智能问答', 
  '上传任意文档，AI自动分析并创建智能问答系统。支持PDF、Word、Excel等格式，可进行多轮对话式查询。', 
  'document_ai',
  'https://templates.n8n.io/document-qa-assistant',
  '{"document_url": {"type": "string", "required": true, "description": "文档链接或文件路径"}, "language": {"type": "string", "default": "zh", "description": "问答语言"}}',
  0,
  1,
  234
),
(
  'AI数据分析师', 
  '自动分析您的业务数据，生成可视化图表和洞察报告。支持Excel、CSV数据导入，一键生成专业分析报告。', 
  'data_analysis',
  'https://templates.n8n.io/ai-data-analyst',
  '{"data_source": {"type": "string", "required": true, "description": "数据源文件或API"}, "analysis_type": {"type": "string", "enum": ["sales", "marketing", "user_behavior"], "description": "分析类型"}}',
  19,
  1,
  123
),
(
  '智能客服机器人', 
  '24/7智能客服系统，自动回答常见问题，智能转接人工客服。可与微信、企业微信、网站等多渠道集成。', 
  'customer_service',
  'https://templates.n8n.io/smart-customer-service',
  '{"knowledge_base": {"type": "string", "description": "知识库内容"}, "channels": {"type": "array", "items": {"type": "string"}, "description": "接入渠道"}}',
  39,
  1,
  567
),
(
  '邮件营销自动化', 
  '智能邮件营销系统，根据用户行为自动发送个性化邮件。支持A/B测试、效果跟踪、用户分组等高级功能。', 
  'marketing_automation',
  'https://templates.n8n.io/email-marketing-automation',
  '{"email_list": {"type": "string", "required": true, "description": "邮件列表"}, "campaign_type": {"type": "string", "enum": ["welcome", "promotional", "nurturing"], "description": "营销类型"}}',
  29,
  1,
  345
);
