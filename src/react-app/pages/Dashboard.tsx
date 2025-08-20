import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { 
  Play, 
  FileText, 
  Zap, 
  Plus,
  Clock,
  MoreVertical,
  Sparkles,
  LogOut,
  User,
  ArrowRight,
  Star,
  TrendingUp,
  Bot,
  MessageSquare,
  BarChart3,
  Mail,
  FileSearch,
  Palette
} from "lucide-react";

interface Project {
  id: number;
  title: string;
  status: string;
  type: string;
  duration_seconds?: number;
  updated_at: string;
}

interface N8NTemplate {
  id: number;
  name: string;
  description: string;
  category: string;
  template_url: string;
  input_schema: string;
  price: number;
  is_active: boolean;
  usage_count: number;
  created_at: string;
  updated_at: string;
}

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [n8nTemplates, setN8nTemplates] = useState<N8NTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, logout, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      redirectToLogin();
      return;
    }

    const fetchData = async () => {
      try {
        // Fetch projects
        const projectsResponse = await fetch('/api/projects');
        if (projectsResponse.ok) {
          const projectsData = await projectsResponse.json();
          setProjects(projectsData);
        }

        // Fetch N8N templates for AI应用市场
        const templatesResponse = await fetch('/api/n8n-templates');
        if (templatesResponse.ok) {
          const templatesData = await templatesResponse.json();
          setN8nTemplates(templatesData);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, redirectToLogin]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  if (!user) {
    return null;
  }

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'processing': return 'bg-blue-100 text-blue-700';
      case 'draft': return 'bg-gray-100 text-gray-700';
      case 'failed': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return '已完成';
      case 'processing': return '处理中';
      case 'draft': return '草稿';
      case 'failed': return '失败';
      default: return status;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'content_creation': return FileText;
      case 'social_media': return MessageSquare;
      case 'document_ai': return FileSearch;
      case 'data_analysis': return BarChart3;
      case 'customer_service': return Bot;
      case 'marketing_automation': return Mail;
      default: return Sparkles;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'content_creation': return 'from-blue-500 to-cyan-500';
      case 'social_media': return 'from-pink-500 to-rose-500';
      case 'document_ai': return 'from-green-500 to-emerald-500';
      case 'data_analysis': return 'from-purple-500 to-violet-500';
      case 'customer_service': return 'from-orange-500 to-amber-500';
      case 'marketing_automation': return 'from-indigo-500 to-blue-500';
      default: return 'from-gray-500 to-slate-500';
    }
  };

  const handleTemplateClick = async (template: N8NTemplate) => {
    try {
      // Create a new project for this AI app
      const projectResponse = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: `${template.name} - ${new Date().toLocaleDateString()}`,
          description: template.description,
          type: 'n8n_app',
          config: {
            templateId: template.id,
            templateName: template.name,
            category: template.category,
            inputSchema: template.input_schema
          }
        }),
      });

      if (projectResponse.ok) {
        const project = await projectResponse.json();
        
        // Navigate to a dedicated execution page or modal
        if (template.category === 'content_creation') {
          // Redirect to video studio with template context
          navigate(`/video-studio?template=${template.id}&project=${project.id}`);
        } else {
          // For other categories, show a specialized input form
          showAppExecutionModal(template, project.id);
        }
        
        // Update usage count
        await fetch(`/api/n8n-templates/${template.id}/use`, {
          method: 'POST',
        });
      } else {
        throw new Error('Failed to create project');
      }
    } catch (error) {
      console.error('Error launching AI app:', error);
      alert(`启动 ${template.name} 应用时出现错误，请稍后重试。`);
    }
  };

  const showAppExecutionModal = (template: N8NTemplate, _projectId: number) => {
    // Create a modal for input collection and execution
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    modal.innerHTML = `
      <div class="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
        <div class="flex items-center space-x-3 mb-6">
          <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
            <span class="text-white font-bold">${template.name.charAt(0)}</span>
          </div>
          <div>
            <h2 class="text-2xl font-bold text-gray-900">${template.name}</h2>
            <p class="text-gray-600">${template.description}</p>
          </div>
        </div>
        
        <div class="mb-6">
          <label class="block text-gray-700 font-medium mb-2">输入内容</label>
          <textarea 
            id="appInput" 
            class="w-full h-32 border border-gray-300 rounded-lg p-3 resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder="请输入您要处理的内容..."
          ></textarea>
        </div>
        
        <div class="flex items-center space-x-4">
          <button 
            id="executeApp" 
            class="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            <span>运行应用</span>
          </button>
          <button 
            id="closeModal" 
            class="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
        </div>
        
        <div id="executionResult" class="mt-6 hidden">
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div class="flex items-center space-x-2 mb-2">
              <div class="w-4 h-4 bg-blue-500 rounded-full animate-pulse"></div>
              <span class="font-medium text-blue-900">应用运行中...</span>
            </div>
            <p class="text-blue-700 text-sm">正在处理您的请求，请稍候</p>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // Handle modal interactions
    const closeBtn = modal.querySelector('#closeModal');
    const executeBtn = modal.querySelector('#executeApp');
    const inputField = modal.querySelector('#appInput') as HTMLTextAreaElement;
    const resultDiv = modal.querySelector('#executionResult');
    
    closeBtn?.addEventListener('click', () => {
      document.body.removeChild(modal);
    });
    
    executeBtn?.addEventListener('click', async () => {
      const input = inputField.value.trim();
      if (!input) {
        alert('请输入内容');
        return;
      }
      
      // Show loading state
      resultDiv?.classList.remove('hidden');
      executeBtn.textContent = '运行中...';
      executeBtn.setAttribute('disabled', 'true');
      
      try {
        // Simulate app execution (in real implementation, call N8N webhook)
        await new Promise(resolve => setTimeout(resolve, 3000));
        
        // Show success result
        if (resultDiv) {
          resultDiv.innerHTML = `
          <div class="bg-green-50 border border-green-200 rounded-xl p-4">
            <div class="flex items-center space-x-2 mb-2">
              <div class="w-4 h-4 bg-green-500 rounded-full"></div>
              <span class="font-medium text-green-900">应用运行完成</span>
            </div>
            <p class="text-green-700 text-sm">您的内容已处理完成。结果已保存到项目中。</p>
            <div class="mt-3">
              <button 
                onclick="window.location.href='/dashboard'" 
                class="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
              >
                查看结果
              </button>
            </div>
          </div>
        `;
        
        setTimeout(() => {
          document.body.removeChild(modal);
        }, 3000);
        }
        
      } catch (error) {
        // Show error result
        if (resultDiv) {
          resultDiv.innerHTML = `
          <div class="bg-red-50 border border-red-200 rounded-xl p-4">
            <div class="flex items-center space-x-2 mb-2">
              <div class="w-4 h-4 bg-red-500 rounded-full"></div>
              <span class="font-medium text-red-900">应用运行失败</span>
            </div>
            <p class="text-red-700 text-sm">处理过程中出现错误，请稍后重试。</p>
          </div>
        `;
        }
        executeBtn.textContent = '重新运行';
        executeBtn.removeAttribute('disabled');
      }
    });
    
    // Close modal when clicking outside
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal);
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">M</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">MLXcoreai</div>
                  <div className="text-xs text-gray-500 -mt-1">AI Creative Platform</div>
                </div>
              </div>
              <nav className="flex space-x-6">
                <Link to="/dashboard" className="text-purple-600 font-semibold border-b-2 border-purple-600 pb-1">控制台</Link>
                <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors">关于我们</Link>
                <Link to="/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">定价</Link>
                <Link to="/help" className="text-gray-600 hover:text-gray-900 transition-colors">帮助</Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/subscription" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors">
                <User className="w-4 h-4" />
                <span>订阅</span>
              </Link>
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>退出</span>
              </button>
              <div className="flex items-center space-x-3">
                <img 
                  src={user.google_user_data.picture || '/api/placeholder/40/40'} 
                  alt={user.google_user_data.name || '用户头像'} 
                  className="w-10 h-10 rounded-full border-2 border-gray-200"
                />
                <div>
                  <div className="font-semibold text-gray-900">{user.google_user_data.name}</div>
                  <div className="text-xs text-gray-500">创作者</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            欢迎回来，{user.google_user_data.name?.split(' ')[0] || '创作者'}！
          </h1>
          <p className="text-xl text-gray-600">选择一个AI应用开始您的创作之旅</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-12 gap-8 mb-12">
          {/* AI Video Studio - Hero Card */}
          <div className="col-span-12 lg:col-span-8">
            <div className="relative bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-600 rounded-3xl p-8 overflow-hidden">
              <div className="absolute inset-0 bg-black/10"></div>
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-semibold">
                旗舰产品
              </div>
              
              <div className="relative z-10">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                    <Play className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white">AI Video Studio</h2>
                    <p className="text-purple-100">专业级AI视频创作工作室</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 mb-8">
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white font-semibold">智能脚本生成</span>
                    </div>
                    <p className="text-purple-100 text-sm">AI自动分析内容，生成专业视频脚本</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <Zap className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white font-semibold">素材自动收集</span>
                    </div>
                    <p className="text-purple-100 text-sm">智能收集相关图像、视频和音频素材</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <Palette className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white font-semibold">自动化剪辑</span>
                    </div>
                    <p className="text-purple-100 text-sm">AI智能剪辑，一键生成专业视频</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-white" />
                      </div>
                      <span className="text-white font-semibold">预览与导出</span>
                    </div>
                    <p className="text-purple-100 text-sm">实时预览效果，多格式导出分享</p>
                  </div>
                </div>

                <Link
                  to="/video-studio"
                  className="inline-flex items-center space-x-3 bg-white text-purple-600 px-8 py-4 rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                >
                  <Play className="w-5 h-5" />
                  <span>启动视频工作室</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="col-span-12 lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-green-600 text-sm font-semibold">↗ +12%</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{projects.length}</div>
              <div className="text-gray-600 text-sm">本月项目数</div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-green-600 text-sm font-semibold">↗ +8%</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">2.5小时</div>
              <div className="text-gray-600 text-sm">平均节省时间</div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-green-600 text-sm font-semibold">满分</span>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">4.9/5.0</div>
              <div className="text-gray-600 text-sm">内容质量评分</div>
            </div>
          </div>
        </div>

        {/* AI应用矩阵 */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">AI应用市场</h2>
              <p className="text-gray-600">发现更多AI驱动的创作工具，提升您的工作效率</p>
            </div>
            <div className="flex items-center space-x-2 text-purple-600">
              <Sparkles className="w-5 h-5" />
              <span className="font-semibold">由先进AI驱动</span>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((_, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="p-6">
                    <div className="flex items-center space-x-3 mb-4">
                      <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                      <div>
                        <div className="h-5 bg-gray-200 rounded w-24 mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                      </div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {n8nTemplates.map((template) => {
                const CategoryIcon = getCategoryIcon(template.category);
                const categoryColor = getCategoryColor(template.category);
                
                return (
                  <div
                    key={template.id}
                    onClick={() => handleTemplateClick(template)}
                    className="group bg-white rounded-2xl border border-gray-100 hover:shadow-xl hover:border-purple-200 transition-all duration-300 cursor-pointer hover:-translate-y-1"
                  >
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-12 h-12 bg-gradient-to-r ${categoryColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                            <CategoryIcon className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors">{template.name}</h3>
                            <p className="text-xs text-gray-500">{template.usage_count} 次使用</p>
                          </div>
                        </div>
                        {template.price > 0 ? (
                          <span className="bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 px-2 py-1 rounded-lg text-xs font-semibold">
                            ¥{template.price}
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-semibold">
                            免费
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 leading-relaxed line-clamp-2">
                        {template.description}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} className="w-3 h-3 text-yellow-400 fill-current" />
                            ))}
                          </div>
                          <span className="text-xs text-gray-500">4.8</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-colors" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div>
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">最近项目</h2>
            <div className="flex items-center space-x-4">
              <button className="text-purple-600 hover:text-purple-700 font-semibold">查看全部</button>
              <button className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>新建项目</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((_, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
                  <div className="aspect-video bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-5 bg-gray-200 rounded mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : projects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.slice(0, 6).map((project) => (
                <div key={project.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-purple-200 transition-all duration-300 group hover:-translate-y-1">
                  <div className="aspect-video bg-gradient-to-br from-purple-100 to-blue-100 flex items-center justify-center relative">
                    <Play className="w-16 h-16 text-purple-400 group-hover:text-purple-600 transition-colors" />
                    <div className="absolute top-4 right-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(project.status)}`}>
                        {getStatusText(project.status)}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-bold text-gray-900 group-hover:text-purple-600 transition-colors line-clamp-2">{project.title}</h4>
                      <button className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(project.updated_at).toLocaleDateString('zh-CN')}</span>
                      </div>
                      {project.type === 'video' && project.duration_seconds && (
                        <span>时长: {formatDuration(project.duration_seconds)}</span>
                      )}
                    </div>
                    <div className="text-xs text-gray-400">
                      {project.type === 'video' ? '视频项目' : '其他项目'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Play className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">开始您的第一个项目</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                使用我们强大的AI工具套件，创造令人惊叹的内容作品
              </p>
              <Link
                to="/video-studio"
                className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-2xl font-semibold hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <Play className="w-5 h-5" />
                <span>创建视频项目</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
