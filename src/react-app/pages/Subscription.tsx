import { useState, useEffect } from "react";
import { Link } from "react-router";
import { useAuth } from "@/react-app/auth/AuthProvider";
import { 
  Crown, 
  CreditCard, 
  Calendar, 
  Download,
  Settings,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Zap
} from "lucide-react";

interface UserSubscription {
  id: number;
  plan_name: string;
  status: string;
  billing_cycle: string;
  current_period_start: string;
  current_period_end: string;
  features: string[];
  max_projects: number;
  max_video_minutes: number;
  max_storage_gb: number;
}

interface Usage {
  projects_used: number;
  video_minutes_used: number;
  storage_used: number;
}

export default function Subscription() {
  const [subscription, setSubscription] = useState<UserSubscription | null>(null);
  const [usage, setUsage] = useState<Usage>({ projects_used: 0, video_minutes_used: 0, storage_used: 0 });
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate(); // 需要从 'react-router' 导入

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const fetchSubscription = async () => {
      try {
        const response = await fetch('/api/user-subscription');
        if (response.ok) {
          const data = await response.json();
          if (data) {
            setSubscription({
              ...data,
              features: JSON.parse(data.features || '[]')
            });
          }
        }
        
        // Mock usage data - in real app, this would come from API
        setUsage({
          projects_used: 3,
          video_minutes_used: 25,
          storage_used: 1.2
        });
      } catch (error) {
        console.error('Error fetching subscription:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscription();
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      case 'trial': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return '活跃';
      case 'cancelled': return '已取消';
      case 'trial': return '试用中';
      default: return status;
    }
  };

  const getUsagePercentage = (used: number, max: number) => {
    if (max === -1) return 0; // Unlimited
    return Math.min((used / max) * 100, 100);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              MLXcoreai
            </span>
          </Link>
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">控制台</Link>
            <Link to="/help" className="text-gray-600 hover:text-gray-900">帮助</Link>
            <div className="flex items-center space-x-2">
              <img 
                src={'/api/placeholder/32/32'} // 使用占位符头像
                alt={user.fullName || user.email || '用户头像'}
                className="w-8 h-8 rounded-full"
              />
              <span className="text-gray-900">{user.fullName || user.email}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">订阅管理</h1>
          <p className="text-gray-600">管理您的订阅计划和使用情况</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Current Plan */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">当前订阅</h2>
                {subscription && (
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subscription.status)}`}>
                    {getStatusText(subscription.status)}
                  </span>
                )}
              </div>

              {subscription ? (
                <div>
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center">
                      <Crown className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{subscription.plan_name}</h3>
                      <p className="text-gray-600">
                        {subscription.billing_cycle === 'monthly' ? '按月付费' : '按年付费'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 mb-6">
                    <div>
                      <p className="text-gray-600 mb-1">下次续费日期</p>
                      <p className="font-semibold text-gray-900">
                        {formatDate(subscription.current_period_end)}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 mb-1">计费周期</p>
                      <p className="font-semibold text-gray-900">
                        {subscription.billing_cycle === 'monthly' ? '每月' : '每年'}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">包含功能</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {subscription.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span className="text-gray-700 text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Link
                      to="/pricing"
                      className="bg-purple-600 text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
                    >
                      <span>升级方案</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-50 transition-colors">
                      取消订阅
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">您还没有订阅</h3>
                  <p className="text-gray-600 mb-6">选择一个适合您的订阅计划，开始使用MLXcoreai的强大功能</p>
                  <Link
                    to="/pricing"
                    className="bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition-colors inline-flex items-center space-x-2"
                  >
                    <span>查看订阅计划</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Usage Statistics */}
            {subscription && (
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">使用情况</h2>
                
                <div className="space-y-6">
                  {/* Projects Usage */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-900">项目数量</span>
                      <span className="text-gray-600">
                        {usage.projects_used} / {subscription.max_projects === -1 ? '无限' : subscription.max_projects}
                      </span>
                    </div>
                    {subscription.max_projects !== -1 && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full transition-all"
                          style={{ width: `${getUsagePercentage(usage.projects_used, subscription.max_projects)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>

                  {/* Video Minutes Usage */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-900">视频时长</span>
                      <span className="text-gray-600">
                        {usage.video_minutes_used} / {subscription.max_video_minutes === -1 ? '无限' : subscription.max_video_minutes} 分钟
                      </span>
                    </div>
                    {subscription.max_video_minutes !== -1 && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full transition-all"
                          style={{ width: `${getUsagePercentage(usage.video_minutes_used, subscription.max_video_minutes)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>

                  {/* Storage Usage */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium text-gray-900">存储空间</span>
                      <span className="text-gray-600">
                        {usage.storage_used} / {subscription.max_storage_gb === -1 ? '无限' : subscription.max_storage_gb} GB
                      </span>
                    </div>
                    {subscription.max_storage_gb !== -1 && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full transition-all"
                          style={{ width: `${getUsagePercentage(usage.storage_used, subscription.max_storage_gb)}%` }}
                        ></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4">快速操作</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                  <CreditCard className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">付款方式</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                  <Download className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">下载发票</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                  <Calendar className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">账单历史</span>
                </button>
                <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                  <Settings className="w-5 h-5 text-gray-600" />
                  <span className="text-gray-900">账户设置</span>
                </button>
              </div>
            </div>

            {/* Upgrade Suggestion */}
            {subscription?.plan_name === '免费版' && (
              <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-6 text-white">
                <div className="flex items-center space-x-3 mb-4">
                  <Zap className="w-8 h-8" />
                  <h3 className="font-bold text-xl">升级到专业版</h3>
                </div>
                <p className="mb-4 opacity-90">
                  解锁更多AI功能，无限项目，更大存储空间
                </p>
                <Link
                  to="/pricing"
                  className="bg-white text-purple-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors inline-block"
                >
                  立即升级
                </Link>
              </div>
            )}

            {/* Support */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4">需要帮助？</h3>
              <p className="text-gray-600 mb-4">
                如果您对订阅有任何疑问，我们的支持团队随时为您提供帮助。
              </p>
              <Link
                to="/help"
                className="text-purple-600 font-medium hover:text-purple-700"
              >
                联系客服 →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
