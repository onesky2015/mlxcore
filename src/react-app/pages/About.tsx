import { Link } from "react-router";
import { 
  ArrowLeft, 
  Target, 
  Users, 
  Zap, 
  Shield, 
  Globe, 
  Award,
  CheckCircle,
  Sparkles
} from "lucide-react";

export default function About() {
  const features = [
    {
      icon: Zap,
      title: "AI 驱动创作",
      description: "基于最新的人工智能技术，为您提供智能化的内容创作解决方案"
    },
    {
      icon: Users,
      title: "团队协作",
      description: "支持多人协作，让团队创作更高效、更顺畅"
    },
    {
      icon: Shield,
      title: "安全可靠",
      description: "企业级安全保障，您的数据和隐私得到全面保护"
    },
    {
      icon: Globe,
      title: "全球服务",
      description: "覆盖全球50+国家和地区，99.9%服务可用性"
    }
  ];

  const stats = [
    { number: "100K+", label: "活跃用户" },
    { number: "5M+", label: "创作内容" },
    { number: "99.9%", label: "服务可用性" },
    { number: "50+", label: "国家和地区" }
  ];

  const team = [
    {
      name: "张明",
      role: "创始人 & CEO",
      description: "前Google AI研究员，致力于AI技术的商业化应用",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "李雪",
      role: "CTO",
      description: "拥有15年软件开发经验，专注于AI系统架构设计",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150&h=150&fit=crop&crop=face"
    },
    {
      name: "王强",
      role: "产品总监",
      description: "前微软产品经理，深耕AI产品设计和用户体验",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
    }
  ];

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
            <Link to="/pricing" className="text-gray-600 hover:text-gray-900">定价</Link>
            <Link to="/login" className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-lg">
              开始使用
            </Link>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm border border-purple-200 text-purple-700 px-4 py-2 rounded-full text-sm font-medium mb-8">
            <Sparkles className="w-4 h-4" />
            <span>关于 MLXcoreai</span>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900">
            重新定义
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent block mt-2">
              AI创作的未来
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            MLXcoreai是一个致力于通过人工智能技术革新内容创作方式的平台。我们相信，AI不应该取代人类的创造力，
            而是要成为创作者最强大的伙伴，帮助每个人释放无限的创作潜能。
          </p>
        </div>

        {/* Mission Section */}
        <div className="bg-white rounded-3xl p-12 mb-16 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <Target className="w-8 h-8 text-purple-600" />
                <h2 className="text-3xl font-bold text-gray-900">我们的使命</h2>
              </div>
              <p className="text-lg text-gray-600 mb-6">
                让每个人都能轻松创作出专业级的内容。无论您是内容创作者、营销人员还是企业用户，
                MLXcoreai都能为您提供强大的AI工具，让创作变得更简单、更高效、更有趣。
              </p>
              <ul className="space-y-3">
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">降低创作门槛，人人都是创作者</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">提升创作效率，释放更多创意时间</span>
                </li>
                <li className="flex items-center space-x-3">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700">保持创作质量，AI助力专业输出</span>
                </li>
              </ul>
            </div>
            <div className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl p-8 text-center">
              <div className="text-6xl mb-4">🚀</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">愿景</h3>
              <p className="text-gray-600">
                成为全球领先的AI创作平台，让创作无界限，让想象变现实。
              </p>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">为什么选择我们</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow">
                <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 mb-16">
          <h2 className="text-4xl font-bold text-center text-white mb-12">平台数据</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">{stat.number}</div>
                <div className="text-purple-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="mb-16">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">核心团队</h2>
          <p className="text-xl text-gray-600 text-center mb-12 max-w-3xl mx-auto">
            我们的团队由来自Google、微软、阿里巴巴等知名公司的AI专家和产品专家组成
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg text-center">
                <img 
                  src={member.avatar} 
                  alt={member.name}
                  className="w-24 h-24 rounded-full mx-auto mb-6"
                />
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <div className="text-purple-600 font-medium mb-4">{member.role}</div>
                <p className="text-gray-600">{member.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Awards */}
        <div className="bg-white rounded-3xl p-12 mb-16 shadow-lg">
          <div className="text-center">
            <Award className="w-16 h-16 text-purple-600 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-6">荣誉认证</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">ISO 27001</div>
                <div className="text-gray-600">信息安全管理认证</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">SOC 2 Type II</div>
                <div className="text-gray-600">安全运营控制认证</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900 mb-2">GDPR</div>
                <div className="text-gray-600">欧盟数据保护合规</div>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">准备开始您的AI创作之旅？</h2>
          <p className="text-xl text-gray-600 mb-8">
            加入我们，体验AI驱动的创作革命
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link
              to="/login"
              className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-2xl text-lg font-semibold hover:shadow-xl transition-all transform hover:-translate-y-1"
            >
              免费开始使用
            </Link>
            <Link
              to="/pricing"
              className="border border-gray-300 text-gray-700 px-8 py-4 rounded-2xl text-lg font-semibold hover:bg-gray-50 transition-colors"
            >
              查看定价方案
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
