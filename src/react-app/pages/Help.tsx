import { useState } from "react";
import { Link } from "react-router";
import { 
  ArrowLeft, 
  Search, 
  MessageCircle, 
  Mail, 
  Phone,
  ChevronDown,
  ChevronRight,
  BookOpen,
  Play,
  FileText,
  Zap,
  Users,
  Shield,
  CreditCard,
  Settings,
  Video
} from "lucide-react";

export default function Help() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const categories = [
    { id: "all", name: "全部", icon: BookOpen },
    { id: "getting-started", name: "快速开始", icon: Play },
    { id: "video-studio", name: "视频工作室", icon: Video },
    { id: "ai-tools", name: "AI工具", icon: Zap },
    { id: "account", name: "账户管理", icon: Users },
    { id: "billing", name: "计费订阅", icon: CreditCard },
    { id: "security", name: "安全隐私", icon: Shield },
    { id: "api", name: "API文档", icon: Settings }
  ];

  const faqs = [
    {
      id: 1,
      category: "getting-started",
      question: "如何开始使用MLXcoreai？",
      answer: "注册账户后，您可以直接访问AI视频工作室。首次使用建议先观看我们的快速入门教程，了解基本功能和操作流程。"
    },
    {
      id: 2,
      category: "video-studio",
      question: "AI视频工作室支持哪些输入格式？",
      answer: "支持文本描述、PDF文档、Word文档、网页链接等多种输入格式。您只需描述想要制作的视频内容，AI就会自动生成专业的视频脚本。"
    },
    {
      id: 3,
      category: "ai-tools",
      question: "生成的视频质量如何？可以自定义吗？",
      answer: "我们使用最先进的AI技术生成高质量视频内容。您可以在脚本审核阶段编辑内容，调整时间线，选择不同的视觉风格和配音选项。"
    },
    {
      id: 4,
      category: "billing",
      question: "订阅计划有什么区别？",
      answer: "我们提供免费版、专业版和企业版。免费版适合个人用户体验，专业版提供更多AI功能和存储空间，企业版包含团队协作和高级定制功能。"
    },
    {
      id: 5,
      category: "security",
      question: "我的数据安全吗？",
      answer: "我们采用企业级安全措施保护您的数据，包括端到端加密、ISO 27001认证、SOC 2 Type II合规等。您的创作内容完全属于您，我们不会用于其他用途。"
    },
    {
      id: 6,
      category: "account",
      question: "如何修改账户信息？",
      answer: "登录后点击右上角头像，选择\"账户设置\"即可修改个人信息、密码、通知偏好等。如需更改邮箱地址，请联系客服协助处理。"
    },
    {
      id: 7,
      category: "api",
      question: "是否提供API接口？",
      answer: "是的，我们为企业用户提供完整的API接口，支持将AI创作能力集成到您的应用中。详细文档请参考开发者中心。"
    },
    {
      id: 8,
      category: "billing",
      question: "如何取消订阅？",
      answer: "在订阅管理页面可以随时取消订阅。取消后您仍可使用至当前计费周期结束，之后自动转为免费版。"
    }
  ];

  const guides = [
    {
      title: "快速入门指南",
      description: "5分钟了解MLXcoreai的核心功能",
      duration: "5 min",
      type: "video",
      thumbnail: "https://images.unsplash.com/photo-1611224923853-80b023f02d71?w=300&h=200&fit=crop"
    },
    {
      title: "AI视频工作室完整教程",
      description: "从创意到成品的完整制作流程",
      duration: "15 min",
      type: "video",
      thumbnail: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=300&h=200&fit=crop"
    },
    {
      title: "高级功能使用技巧",
      description: "提升创作效率的专业技巧",
      duration: "12 min",
      type: "article",
      thumbnail: "https://images.unsplash.com/photo-1553877522-43269d4ea984?w=300&h=200&fit=crop"
    }
  ];

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            <span>返回首页</span>
          </Link>
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              MLXcoreai
            </span>
          </Link>
          <div className="flex items-center space-x-4">
            <Link to="/about" className="text-gray-600 hover:text-gray-900">关于</Link>
            <Link to="/login" className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg">
              登录
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            帮助中心
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            找到您需要的答案，快速解决问题，或者联系我们的专业客服团队
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索帮助文档、常见问题..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-2xl text-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Quick Contact */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center hover:shadow-xl transition-shadow">
            <MessageCircle className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">在线客服</h3>
            <p className="text-gray-600 mb-4">工作日 9:00-18:00 即时响应</p>
            <button className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors">
              开始对话
            </button>
          </div>
          
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center hover:shadow-xl transition-shadow">
            <Mail className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">邮件支持</h3>
            <p className="text-gray-600 mb-4">24小时内回复您的问题</p>
            <a href="mailto:support@mlxcoreai.com" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block">
              发送邮件
            </a>
          </div>
          
          <div className="bg-white rounded-2xl p-8 shadow-lg text-center hover:shadow-xl transition-shadow">
            <Phone className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">电话支持</h3>
            <p className="text-gray-600 mb-4">400-888-0000 (企业用户)</p>
            <button className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors">
              立即拨打
            </button>
          </div>
        </div>

        {/* Guides */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">视频教程和指南</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {guides.map((guide, index) => (
              <div key={index} className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
                <div className="relative">
                  <img src={guide.thumbnail} alt={guide.title} className="w-full h-48 object-cover" />
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Play className="w-12 h-12 text-white" />
                  </div>
                  <div className="absolute top-4 right-4 bg-black bg-opacity-60 text-white px-2 py-1 rounded text-sm">
                    {guide.duration}
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center space-x-2 mb-3">
                    {guide.type === 'video' ? <Play className="w-4 h-4 text-purple-600" /> : <FileText className="w-4 h-4 text-blue-600" />}
                    <span className="text-sm text-gray-500 capitalize">{guide.type}</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{guide.title}</h3>
                  <p className="text-gray-600">{guide.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Categories */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-bold text-gray-900 mb-6">分类</h3>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <category.icon className="w-5 h-5" />
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* FAQ List */}
          <div className="lg:col-span-3">
            <h3 className="text-xl font-bold text-gray-900 mb-6">常见问题</h3>
            <div className="space-y-4">
              {filteredFaqs.map((faq) => (
                <div key={faq.id} className="bg-white rounded-lg shadow-sm border border-gray-200">
                  <button
                    onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                    className="w-full flex items-center justify-between p-6 text-left"
                  >
                    <span className="text-lg font-medium text-gray-900">{faq.question}</span>
                    {expandedFaq === faq.id ? (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {expandedFaq === faq.id && (
                    <div className="px-6 pb-6">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {filteredFaqs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <BookOpen className="w-16 h-16 mx-auto" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">没有找到相关问题</h3>
                <p className="text-gray-600 mb-6">尝试调整搜索关键词或选择其他分类</p>
                <button 
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                >
                  重置搜索
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Contact CTA */}
        <div className="mt-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">还有其他问题？</h2>
          <p className="text-purple-100 mb-8 text-lg">
            我们的专业客服团队随时为您提供帮助
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button className="bg-white text-purple-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">
              联系客服
            </button>
            <a 
              href="mailto:support@mlxcoreai.com"
              className="border border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition-colors"
            >
              发送邮件
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
