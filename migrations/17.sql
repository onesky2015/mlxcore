
-- Insert sample N8N templates for testing
INSERT INTO n8n_templates (name, description, category, template_url, input_schema, price, usage_count) VALUES
('内容创作助手', '自动生成高质量的文章、博客和社交媒体内容', 'content_creation', 'https://n8n.mlxcoreai.com/webhook/content-generator', '{"type": "object", "properties": {"topic": {"type": "string"}, "style": {"type": "string"}}}', 0, 150),
('社媒营销工具', '自动化社交媒体发布和互动管理', 'social_media', 'https://n8n.mlxcoreai.com/webhook/social-media-automation', '{"type": "object", "properties": {"content": {"type": "string"}, "platforms": {"type": "array"}}}', 0, 89),
('文档智能分析', 'AI驱动的文档内容分析和摘要生成', 'document_ai', 'https://n8n.mlxcoreai.com/webhook/document-analyzer', '{"type": "object", "properties": {"document": {"type": "string"}, "analysis_type": {"type": "string"}}}', 0, 76),
('数据可视化器', '将数据自动转换为美观的图表和报告', 'data_analysis', 'https://n8n.mlxcoreai.com/webhook/data-visualizer', '{"type": "object", "properties": {"data": {"type": "array"}, "chart_type": {"type": "string"}}}', 0, 134),
('智能客服机器人', '24/7 AI客户服务自动化解决方案', 'customer_service', 'https://n8n.mlxcoreai.com/webhook/customer-service-bot', '{"type": "object", "properties": {"query": {"type": "string"}, "context": {"type": "string"}}}', 0, 203),
('邮件营销自动化', '个性化邮件活动创建和管理', 'marketing_automation', 'https://n8n.mlxcoreai.com/webhook/email-marketing', '{"type": "object", "properties": {"template": {"type": "string"}, "recipients": {"type": "array"}}}', 0, 167);
