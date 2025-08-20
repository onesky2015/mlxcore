
INSERT INTO subscription_plans (name, description, price_monthly, price_yearly, features, max_projects, max_video_minutes, max_storage_gb, is_popular) VALUES
('免费版', '体验基础AI功能', 0, 0, '["5个项目", "10分钟视频", "1GB存储", "基础AI模板", "社区支持"]', 5, 10, 1, 0),
('专业版', '适合个人创作者', 29, 290, '["无限项目", "120分钟视频", "50GB存储", "高级AI模板", "优先支持", "高清导出", "批量处理"]', -1, 120, 50, 1),
('团队版', '适合小团队协作', 99, 990, '["无限项目", "500分钟视频", "200GB存储", "所有AI模板", "团队协作", "API访问", "专属客服", "自定义品牌"]', -1, 500, 200, 0),
('企业版', '定制化解决方案', 299, 2990, '["无限项目", "无限视频", "1TB存储", "定制AI模板", "私有部署", "专属服务", "SLA保障", "培训支持"]', -1, -1, 1000, 0);

INSERT INTO n8n_templates (name, description, category, template_url, input_schema, price) VALUES
('AI博客助手', '智能生成高质量博客文章', '内容创作', 'https://example.com/templates/blog-writer', '{"title": "string", "keywords": "array", "length": "number"}', 0),
('社媒内容助手', '一键生成多平台社交媒体内容', '社交媒体', 'https://example.com/templates/social-media', '{"topic": "string", "platforms": "array", "tone": "string"}', 0),
('文档智能问答', '基于文档的智能问答系统', '智能问答', 'https://example.com/templates/doc-qa', '{"document_url": "string", "questions": "array"}', 5),
('数据分析助手', '自动化数据分析和报告生成', '数据分析', 'https://example.com/templates/data-analysis', '{"data_source": "string", "analysis_type": "string"}', 10),
('邮件营销助手', 'AI驱动的邮件营销自动化', '营销自动化', 'https://example.com/templates/email-marketing', '{"audience": "string", "campaign_type": "string", "schedule": "string"}', 15);
