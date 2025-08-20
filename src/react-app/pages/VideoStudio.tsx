import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { useStudioWorkflow } from "../hooks/useStudioWorkflow";
import WorkflowProgress from "../components/WorkflowProgress";
import { 
  ArrowLeft,
  Save,
  Share,
  Palette,
  Sparkles,
  Download,
  Play,
  Eye,
  Volume2,
  LogOut,
  User,
  Settings,
  Grid3X3,
  Video,
  Music,
  Image,
  FileText,
  Bot,
  Search,
  ChevronDown,
  Undo,
  Redo,
  ZoomIn,
  ZoomOut,
  Maximize,
  Upload,
  Edit3,
  CheckCircle,
  Clock,
  ArrowRight,
  Plus,
  AlertCircle
} from "lucide-react";
import VideoTimeline from "../components/VideoTimeline";

export default function VideoStudio() {
  const [inputContent, setInputContent] = useState("");
  const [editableScript, setEditableScript] = useState("");
  const { job, loading, startWorkflow, resumeWorkflow, resetWorkflow } = useStudioWorkflow();
  
  const { user, logout, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      redirectToLogin();
      return;
    }

    // Update script data when job has generated script
    if (job?.generatedScript) {
      setEditableScript(JSON.stringify(job.generatedScript, null, 2));
    }
  }, [user, redirectToLogin, job]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleStartGeneration = async () => {
    if (!user || !inputContent.trim()) {
      alert('请先输入内容描述');
      return;
    }

    try {
      console.log('Starting workflow with content:', inputContent);
      await startWorkflow(inputContent);
    } catch (error) {
      console.error('Error starting workflow:', error);
      alert('启动工作流失败，请重试');
    }
  };

  

  const handleContinueGeneration = async () => {
    if (!editableScript) return;

    try {
      const modifiedScript = JSON.parse(editableScript);
      await resumeWorkflow(modifiedScript);
    } catch (error) {
      console.error('Error continuing workflow:', error);
      alert('脚本格式错误或生成失败，请检查脚本格式后重试');
    }
  };

  

  if (!user) {
    return null;
  }

  const getCurrentWorkflowStep = () => {
    if (!job) return 'input';
    if (job.status === 'paused_for_review') return 'script_review';
    if (job.status === 'running' && ['asset_generation', 'tts_generation', 'video_rendering'].includes(job.currentStep)) return 'timeline_editing';
    if (job.status === 'completed') return 'completed';
    return 'input';
  };

  const workflowStep = getCurrentWorkflowStep();

  const sidebarSections = [
    {
      title: "素材库",
      icon: Grid3X3,
      items: [
        { icon: Video, label: "视频素材", count: 256, color: "text-blue-600" },
        { icon: Image, label: "图片素材", count: 1024, color: "text-green-600" },
        { icon: Music, label: "音频素材", count: 128, color: "text-purple-600" },
        { icon: FileText, label: "文字模板", count: 64, color: "text-orange-600" },
      ]
    },
    {
      title: "AI工具",
      icon: Bot,
      items: [
        { icon: Sparkles, label: "脚本生成", description: "AI智能写作", color: "text-purple-600" },
        { icon: Palette, label: "图像生成", description: "AI创意画图", color: "text-pink-600" },
        { icon: Volume2, label: "语音合成", description: "多音色配音", color: "text-green-600" },
        { icon: Music, label: "音乐生成", description: "背景音乐创作", color: "text-blue-600" },
      ]
    }
  ];

  const previewProjects = [
    {
      id: 1,
      title: "AI产品介绍视频",
      status: "completed",
      duration: "2:32",
      size: "15.8 MB",
      thumbnail: "/api/placeholder/120/68"
    },
    {
      id: 2,
      title: "营销宣传片",
      status: "processing",
      duration: "1:45",
      size: "12.3 MB",
      thumbnail: "/api/placeholder/120/68"
    }
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-6">
          <Link to="/dashboard" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">返回控制台</span>
          </Link>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <div>
              <div className="text-lg font-bold text-gray-900">AI Video Studio</div>
              <div className="text-xs text-gray-500 -mt-1">智能视频创作工作室</div>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Action Buttons */}
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
              <Undo className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
              <Redo className="w-4 h-4" />
            </button>
            <div className="w-px h-6 bg-gray-300"></div>
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
              <ZoomOut className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all">
              <Maximize className="w-4 h-4" />
            </button>
          </div>

          <div className="w-px h-8 bg-gray-300"></div>

          {job?.status === 'paused_for_review' && (
            <button 
              onClick={handleContinueGeneration}
              disabled={loading || !editableScript.trim()}
              className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowRight className="w-4 h-4" />
              <span>{loading ? '生成中...' : '继续生成'}</span>
            </button>
          )}
          
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            <Share className="w-4 h-4" />
            <span>分享</span>
          </button>

          <div className="w-px h-8 bg-gray-300"></div>

          <div className="flex items-center space-x-3">
            <Link to="/subscription" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors">
              <User className="w-4 h-4" />
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
            <img 
              src={user.google_user_data.picture || '/api/placeholder/32/32'} 
              alt={user.google_user_data.name || '用户头像'} 
              className="w-8 h-8 rounded-full border-2 border-gray-200"
            />
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Left Sidebar - Asset Library & AI Tools */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          <div className="p-6 border-b border-gray-200">
            <h3 className="font-bold text-gray-900 mb-2">项目工作区</h3>
            <p className="text-sm text-gray-600 mb-4">
              {job ? `作业 #${job.jobId.slice(-6)}` : '无标题项目'} · {job?.status === 'completed' ? '已完成' : '进行中'}
            </p>
            
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 border border-purple-200">
              <div className="flex items-center space-x-2 mb-2">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-semibold text-purple-900">AI创作助手</span>
              </div>
              <p className="text-xs text-purple-700">
                {workflowStep === 'input' && '准备为您生成专业视频内容'}
                {workflowStep === 'script_review' && '请审核并编辑AI生成的脚本'}
                {workflowStep === 'timeline_editing' && '时间线已生成，可以编辑素材'}
                {workflowStep === 'completed' && '视频制作已完成'}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {sidebarSections.map((section, sectionIndex) => (
              <div key={sectionIndex} className="border-b border-gray-200 last:border-b-0">
                <div className="p-4">
                  <div className="flex items-center space-x-2 mb-3">
                    <section.icon className="w-5 h-5 text-gray-600" />
                    <h4 className="font-semibold text-gray-900">{section.title}</h4>
                  </div>
                  
                  {section.title === "素材库" && (
                    <div className="mb-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                          type="text" 
                          placeholder="搜索素材..."
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    {section.items.map((item, itemIndex) => (
                      <div
                        key={itemIndex}
                        className="group flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-all"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                            <item.icon className={`w-5 h-5 ${item.color}`} />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{item.label}</p>
                            {'description' in item && item.description && (
                              <p className="text-xs text-gray-500">{item.description}</p>
                            )}
                            {'count' in item && item.count && (
                              <p className="text-xs text-gray-500">{item.count} 个素材</p>
                            )}
                          </div>
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          {/* Workflow Progress */}
          <div className="bg-white border-b border-gray-200 px-8 py-6">
            <div className="max-w-5xl mx-auto">
              {job && (
                <WorkflowProgress 
                  currentStep={job.currentStep} 
                  status={job.status} 
                />
              )}
            </div>
          </div>

          <div className="flex-1 flex">
            {/* Canvas Area */}
            <div className="flex-1 p-8 bg-gray-50">
              <div className="max-w-4xl mx-auto">
                {!job && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-gray-900 mb-3">步骤1：创意输入</h2>
                      <p className="text-lg text-gray-600">描述您的创意想法，或上传相关素材文件</p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                          <FileText className="w-5 h-5 text-purple-600" />
                          <span>文字描述</span>
                        </h3>
                        <textarea
                          value={inputContent}
                          onChange={(e) => setInputContent(e.target.value)}
                          placeholder="请详细描述您要制作的视频内容，例如：&#10;&#10;• 制作一个介绍我们AI产品的宣传视频&#10;• 需要包含产品的主要功能和优势&#10;• 时长约2-3分钟，风格要专业且有科技感&#10;• 目标受众是企业客户和技术人员"
                          className="w-full h-48 p-4 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                        />
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                          <Upload className="w-5 h-5 text-blue-600" />
                          <span>文件上传</span>
                        </h3>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-purple-300 transition-colors">
                          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Upload className="w-8 h-8 text-gray-400" />
                          </div>
                          <p className="text-gray-600 mb-2">拖拽文件到此处或点击上传</p>
                          <p className="text-xs text-gray-500">支持 PDF, DOC, TXT, URL 链接等</p>
                          <button className="mt-4 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                            选择文件
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-200">
                      <h4 className="font-semibold text-gray-900 mb-3">AI创作建议</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="font-medium text-gray-800 mb-2">📝 内容建议</h5>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• 明确视频的目标和受众</li>
                            <li>• 描述希望传达的核心信息</li>
                            <li>• 指定视频的时长和风格</li>
                          </ul>
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-800 mb-2">🎨 风格建议</h5>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• 专业商务、科技感、温馨等</li>
                            <li>• 配色偏好和品牌元素</li>
                            <li>• 音乐风格和语音要求</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 mt-8">
                      <button 
                        disabled={!inputContent.trim()}
                        onClick={handleStartGeneration}
                        className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                      >
                        <Sparkles className="w-4 h-4" />
                        <span>{loading ? 'AI创作中...' : '开始AI创作'}</span>
                        {loading && <Clock className="w-4 h-4 animate-spin" />}
                      </button>
                    </div>
                  </div>
                )}

                {job?.status === 'completed' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-gray-900 mb-3">🎉 视频生成完成！</h2>
                      <p className="text-lg text-gray-600">您的AI视频已成功生成，可以预览和下载了</p>
                    </div>

                    <div className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center mb-6 relative overflow-hidden">
                      {job.outputUrl ? (
                        <div className="absolute inset-0">
                          <video 
                            className="w-full h-full object-cover rounded-xl"
                            controls
                            poster="/api/placeholder/800/450"
                          >
                            <source src={job.outputUrl} type="video/mp4" />
                            您的浏览器不支持视频播放。
                          </video>
                        </div>
                      ) : (
                        <>
                          <div className="absolute inset-0 bg-gradient-to-br from-green-600/20 to-blue-600/20"></div>
                          <div className="relative text-center">
                            <CheckCircle className="w-16 h-16 text-green-400 mb-3 mx-auto" />
                            <p className="text-white font-medium">视频生成成功</p>
                            <p className="text-white/70 text-sm">点击下方按钮预览或下载</p>
                          </div>
                        </>
                      )}
                    </div>

                    <div className="flex items-center space-x-4">
                      {job.outputUrl ? (
                        <a
                          href={job.outputUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                        >
                          <Play className="w-4 h-4" />
                          <span>观看视频</span>
                        </a>
                      ) : (
                        <button className="flex items-center space-x-2 bg-gradient-to-r from-green-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all transform hover:-translate-y-0.5">
                          <Play className="w-4 h-4" />
                          <span>播放预览</span>
                        </button>
                      )}
                      <button className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors">
                        <Download className="w-4 h-4" />
                        <span>下载视频</span>
                      </button>
                      <button 
                        onClick={resetWorkflow}
                        className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        <span>新建视频</span>
                      </button>
                    </div>

                    {job.outputUrl && (
                      <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                        <p className="text-sm text-green-800 mb-2">
                          <strong>视频详情：</strong>
                        </p>
                        <div className="text-sm text-green-700">
                          <p>作业ID: {job.jobId}</p>
                          <p>创建时间: {new Date(job.createdAt).toLocaleString('zh-CN')}</p>
                          <p>完成时间: {new Date(job.updatedAt).toLocaleString('zh-CN')}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {job?.status === 'failed' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-red-600 mb-3">😞 生成失败</h2>
                      <p className="text-lg text-gray-600">很抱歉，视频生成过程中遇到了问题</p>
                    </div>

                    <div className="p-6 bg-red-50 border border-red-200 rounded-xl mb-6">
                      <div className="flex items-center space-x-2 mb-2">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                        <span className="font-medium text-red-800">错误信息</span>
                      </div>
                      <p className="text-red-700 text-sm">
                        {job.error || '未知错误，请联系技术支持'}
                      </p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <button 
                        onClick={resetWorkflow}
                        className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all transform hover:-translate-y-0.5"
                      >
                        <ArrowRight className="w-4 h-4" />
                        <span>重新开始</span>
                      </button>
                      <Link
                        to="/help"
                        className="flex items-center space-x-2 border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        <span>联系支持</span>
                      </Link>
                    </div>
                  </div>
                )}

                {workflowStep === 'script_review' && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-gray-900 mb-3">步骤2：脚本审核</h2>
                      <p className="text-lg text-gray-600">AI已生成视频脚本，请审核并按需编辑</p>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
                            <Edit3 className="w-5 h-5 text-purple-600" />
                            <span>生成的脚本</span>
                          </h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <span>可编辑</span>
                            <Edit3 className="w-4 h-4" />
                          </div>
                        </div>
                        <textarea
                          value={editableScript}
                          onChange={(e) => setEditableScript(e.target.value)}
                          className="w-full h-96 p-6 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all font-mono text-sm"
                          placeholder="AI生成的脚本将显示在这里..."
                        />
                      </div>

                      <div className="p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
                        <h4 className="font-semibold text-gray-900 mb-3">✨ 脚本优化建议</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h5 className="font-medium text-gray-800 mb-2">🎯 内容优化</h5>
                            <ul className="text-sm text-gray-600 space-y-1">
                              <li>• 确保开头抓住观众注意力</li>
                              <li>• 保持逻辑清晰，层次分明</li>
                              <li>• 使用简洁有力的语言</li>
                            </ul>
                          </div>
                          <div>
                            <h5 className="font-medium text-gray-800 mb-2">⏱️ 时长控制</h5>
                            <ul className="text-sm text-gray-600 space-y-1">
                              <li>• 每段控制在合适长度</li>
                              <li>• 添加适当的停顿和转场</li>
                              <li>• 结尾要有清晰的行动号召</li>
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 pt-4">
                        <button 
                          className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                          <Save className="w-4 h-4" />
                          <span>保存草稿</span>
                        </button>
                        <button 
                          onClick={handleContinueGeneration}
                          disabled={loading || !editableScript.trim()}
                          className="flex items-center space-x-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
                        >
                          <ArrowRight className="w-4 h-4" />
                          <span>{loading ? '生成中...' : '继续生成视频'}</span>
                          {loading && <Clock className="w-4 h-4 animate-spin" />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {(job?.status === 'running' && ['asset_generation', 'tts_generation', 'video_rendering'].includes(job.currentStep)) && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <div className="mb-8">
                      <h2 className="text-3xl font-bold text-gray-900 mb-3">步骤3：视频编辑</h2>
                      <p className="text-lg text-gray-600">AI已生成视频时间线，您可以编辑片段和素材</p>
                    </div>

                    <div className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center mb-6 relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-blue-600/20"></div>
                      <div className="relative text-center">
                        <Play className="w-16 h-16 text-white mb-3 mx-auto" />
                        <p className="text-white font-medium">视频预览区域</p>
                        <p className="text-white/70 text-sm">时间线片段将在这里显示预览</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <button className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                          <Play className="w-4 h-4" />
                          <span>播放预览</span>
                        </button>
                        <button className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors">
                          <Download className="w-4 h-4" />
                          <span>导出视频</span>
                        </button>
                      </div>
                      <div className="text-sm text-gray-600">
                        AI正在生成视频素材中...
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Preview Panel */}
            <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-gray-900">预览 & 历史</h3>
                  <Link 
                    to="/video-studio"
                    className="bg-purple-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
                  >
                    新建
                  </Link>
                </div>

                {/* Main Preview */}
                <div className="mb-6">
                  <div className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center mb-4 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-blue-600/20"></div>
                    <div className="relative text-center">
                      <Play className="w-16 h-16 text-white mb-3 mx-auto" />
                      <p className="text-white font-medium">AI视频预览</p>
                      <p className="text-white/70 text-sm">
                        {!job && '内容生成后将在此显示'}
                        {job?.status === 'paused_for_review' && '脚本确认后开始生成'}
                        {job?.status === 'running' && '预览当前时间线'}
                        {job?.status === 'completed' && '视频制作完成'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <button className="flex-1 bg-gray-900 text-white py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:bg-gray-800 transition-colors">
                      <Download className="w-4 h-4" />
                      <span>导出</span>
                    </button>
                    <button className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Eye className="w-4 h-4 text-gray-600" />
                    </button>
                    <button className="p-2.5 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                      <Settings className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Project History */}
              <div className="flex-1 overflow-y-auto p-6">
                <h4 className="font-semibold text-gray-900 mb-4">创作历史</h4>
                <div className="space-y-4">
                  {previewProjects.map((project) => (
                    <div key={project.id} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors cursor-pointer">
                      <div className="flex items-center space-x-3 mb-3">
                        <div className="w-16 h-9 bg-gray-200 rounded flex items-center justify-center">
                          <Play className="w-3 h-3 text-gray-600" />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 line-clamp-1">{project.title}</p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 mt-1">
                            <span>{project.duration}</span>
                            <span>•</span>
                            <span>{project.size}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          project.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {project.status === 'completed' ? '已完成' : '处理中'}
                        </span>
                        <div className="flex items-center space-x-1">
                          <button className="p-1 text-gray-500 hover:text-gray-700 transition-colors">
                            <Eye className="w-3 h-3" />
                          </button>
                          <button className="p-1 text-gray-500 hover:text-gray-700 transition-colors">
                            <Download className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl text-center">
                  <Sparkles className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-900 mb-1">AI创作小贴士</p>
                  <p className="text-xs text-gray-600">
                    {!job && '详细的描述能帮助AI生成更准确的视频内容'}
                    {job?.status === 'paused_for_review' && '仔细审核脚本可以确保最终视频质量'}
                    {job?.status === 'running' && 'AI正在努力为您生成高质量的视频内容'}
                    {job?.status === 'completed' && '恭喜！您的视频已经制作完成'}
                    {job?.status === 'failed' && '遇到问题时请检查网络连接或联系技术支持'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Timeline - Show for running workflows or completed jobs */}
          {(job?.status === 'running' && ['asset_generation', 'tts_generation', 'video_rendering'].includes(job.currentStep)) && (
            <VideoTimeline timelineData={job.timeline_data ? JSON.parse(job.timeline_data) : null} />
          )}
          {job?.status === 'completed' && job.timeline_data && (
            <VideoTimeline timelineData={JSON.parse(job.timeline_data)} />
          )}
        </div>
      </div>
    </div>
  );
}
