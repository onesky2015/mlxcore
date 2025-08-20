import { useState, useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "@/react-app/auth/AuthProvider";
import { 
  Play, 
  Sparkles, 
  Zap, 
  Star, 
  ArrowRight, 
  Users,
  Shield,
  Palette,
  Bot,
  MessageSquare,
  BarChart3,
  Mail,
  FileSearch,
  Video,
  CheckCircle,
  Globe,
  Smartphone,
  Cloud,
  Crown
} from "lucide-react";

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate(); // 从 'react-router' 导入
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading completion
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const features = [
    {
      icon: Bot,
      title: "AI智能创作",
      description: "强大的AI引擎，自动生成专业级视频内容",
      color: "from-purple-500 to-blue-500"
    },
    {
      icon: Palette,
      title: "素材自动收集",
      description: "智能收集相关图像、视频和音频素材",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Zap,
      title: "一键式剪辑",
      description: "AI智能剪辑，快速生成高质量视频",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Star,
      title: "多格式输出",
      description: "支持多种视频格式和分辨率导出",
      color: "from-orange-500 to-red-500"
    }
  ];

  const aiApps = [
    {
      icon: Video,
      title: "AI Video Studio",
      description: "专业级AI视频创作工作室",
      category: "视频制作",
      color: "from-purple-600 to-blue-600"
    },
    {
      icon: MessageSquare,
      title: "社媒内容生成器",
      description: "自动生成社交媒体内容",
      category: "内容创作",
      color: "from-pink-500 to-rose-500"
    },
    {
      icon: BarChart3,
      title: "数据分析助手",
      description: "智能数据分析和可视化",
      category: "数据分析",
      color: "from-purple-500 to-violet-500"
    },
    {
      icon: Mail,
      title: "营销自动化",
      description: "AI驱动的营销活动管理",
      category: "营销工具",
      color: "from-indigo-500 to-blue-500"
    },
    {
      icon: FileSearch,
      title: "文档AI助手",
      description: "智能文档处理和分析",
      category: "文档处理",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: Bot,
      title: "客服机器人",
      description: "智能客户服务自动化",
      category: "客户服务",
      color: "from-orange-500 to-amber-500"
    }
  ];

  const testimonials = [
    {
      name: "张伟",
      role: "营销总监",
      company: "科技创新公司",
      content: "MLXcoreai帮助我们的视频制作效率提升了300%，质量也非常出色。",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face"
    },
    {
      name: "李小雅",
      role: "内容创作者",
      company: "独立工作室",
      content: "作为个人创作者，这个平台让我可以制作出专业级的视频内容。",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face"
    },
    {
      name: "王明",
      role: "产品经理",
      company: "互联网公司",
      content: "AI应用市场提供的工具大大简化了我们的工作流程。",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face"
    }
  ];

  const stats = [
    { value: "10,000+", label: "活跃用户" },
    { value: "50,000+", label: "视频创作" },
    { value: "99.9%", label: "服务可用性" },
    { value: "4.9/5.0", label: "用户评分" }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-white font-bold text-2xl">M</span>
          </div>
          <p className="text-gray-600">正在加载 MLXcoreai...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">MLXcoreai</div>
                <div className="text-xs text-gray-500 -mt-1">AI Creative Platform</div>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <Link to="/" className="text-purple-600 font-semibold">首页</Link>
              <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors">关于我们</Link>
              <Link to="/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">定价</Link>
              <Link to="/help" className="text-gray-600 hover:text-gray-900 transition-colors">帮助</Link>
            </nav>

            <div className="flex items-center space-x-4">
              {user ? (
                <Link
                  to="/dashboard"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                >
                  进入控制台
                </Link>
              ) : (
                <>
                  <Link to="/login" className="text-gray-600 hover:text-gray-900 transition-colors">
                    登录
                  </Link>
                  <button
                    onClick={() => navigate('/login')}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                  >
                    免费开始
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 pt-20 pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
              <Crown className="w-4 h-4" />
              <span>AI驱动的创作平台</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
              用AI重新定义
              <br />
              <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                视频创作
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-3xl mx-auto leading-relaxed">
              MLXcoreai 提供强大的AI驱动创作工具，让每个人都能轻松制作专业级视频内容。
              从脚本生成到素材收集，从智能剪辑到效果渲染，一站式完成。
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6 mb-16">
              <Link
                to={user ? "/dashboard" : "/login"}
                className="flex items-center space-x-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <Play className="w-6 h-6" />
                <span>立即开始创作</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              
              <Link
                to="/video-studio"
                className="flex items-center space-x-3 border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-2xl font-semibold text-lg hover:border-purple-300 hover:text-purple-600 transition-all duration-300"
              >
                <Video className="w-6 h-6" />
                <span>查看演示</span>
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              强大的AI创作能力
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              我们的AI技术栈融合了最新的机器学习算法，为您提供前所未有的创作体验
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 bg-white rounded-3xl border border-gray-100 hover:shadow-xl hover:border-purple-200 transition-all duration-300 hover:-translate-y-2"
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.color} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Apps Showcase */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              AI应用生态系统
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              丰富的AI应用工具，满足您在内容创作、营销推广、数据分析等各个场景的需求
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
            {aiApps.map((app, index) => (
              <div
                key={index}
                className="group bg-white rounded-2xl p-8 border border-gray-100 hover:shadow-xl hover:border-purple-200 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="flex items-center space-x-4 mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${app.color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <app.icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                      {app.title}
                    </h3>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {app.category}
                    </span>
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed mb-4">
                  {app.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-semibold">
                    免费使用
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                </div>
              </div>
            ))}
          </div>

          <div className="text-center">
            <Link
              to={user ? "/dashboard" : "/login"}
              className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Sparkles className="w-5 h-5" />
              <span>探索所有应用</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              用户的真实反馈
            </h2>
            <p className="text-xl text-gray-600">
              看看我们的用户如何使用MLXcoreai改变他们的创作方式
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-2xl p-8 border border-gray-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 leading-relaxed mb-6 italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center space-x-4">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">
                      {testimonial.role} · {testimonial.company}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-white mb-6">
            准备开始您的AI创作之旅？
          </h2>
          <p className="text-xl text-purple-100 mb-12 max-w-3xl mx-auto">
            加入数万名创作者的行列，使用MLXcoreai释放您的创意潜能，创造令人惊叹的视频内容。
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link
              to={user ? "/dashboard" : "/login"}
              className="flex items-center space-x-3 bg-white text-purple-600 px-8 py-4 rounded-2xl font-semibold text-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
            >
              <Play className="w-6 h-6" />
              <span>免费开始使用</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            
            <Link
              to="/pricing"
              className="flex items-center space-x-3 border-2 border-white/30 text-white px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all duration-300"
            >
              <Crown className="w-6 h-6" />
              <span>查看定价</span>
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center space-x-8 text-purple-100">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5" />
              <span>免费试用</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5" />
              <span>安全可靠</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>专业支持</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">M</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">MLXcoreai</div>
                  <div className="text-sm text-gray-400">AI Creative Platform</div>
                </div>
              </div>
              <p className="text-gray-400 leading-relaxed max-w-md">
                MLXcoreai致力于为全球创作者提供最先进的AI驱动创作工具，让创意无限可能。
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">产品</h4>
              <ul className="space-y-2">
                <li><Link to="/video-studio" className="hover:text-white transition-colors">AI Video Studio</Link></li>
                <li><Link to="/dashboard" className="hover:text-white transition-colors">AI应用市场</Link></li>
                <li><Link to="/pricing" className="hover:text-white transition-colors">定价方案</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-white mb-4">支持</h4>
              <ul className="space-y-2">
                <li><Link to="/help" className="hover:text-white transition-colors">帮助中心</Link></li>
                <li><Link to="/about" className="hover:text-white transition-colors">关于我们</Link></li>
                <li><a href="mailto:support@mlxcoreai.com" className="hover:text-white transition-colors">联系我们</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 MLXcoreai. All rights reserved.
            </p>
            <div className="flex items-center space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Globe className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Smartphone className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Cloud className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
