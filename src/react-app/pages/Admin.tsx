import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { 
  Users, 
  FileVideo, 
  CreditCard, 
  TrendingUp,
  Plus,
  AlertCircle
} from "lucide-react";

interface AdminStats {
  totalUsers: number;
  totalProjects: number;
  activeSubscriptions: number;
}

interface AdminUser {
  user_id: string;
  status: string;
  billing_cycle: string;
  plan_name: string;
}

interface EmailAuthUser {
  id: number;
  email: string;
  role: string;
  emailVerified: boolean;
  fullName?: string;
}

export default function Admin() {
  const [stats, setStats] = useState<AdminStats>({ totalUsers: 0, totalProjects: 0, activeSubscriptions: 0 });
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    description: '',
    category: 'content_creation',
    template_url: '',
    price: 0
  });
  const { user: googleUser } = useAuth();
  const navigate = useNavigate();

  // Check authentication and admin access
  useEffect(() => {
    const checkAdminAuth = async () => {
      setAuthChecking(true);
      let authenticatedUser: any = null;
      let isAdmin = false;

      // First, try email/password authentication
      try {
        const emailAuthResponse = await fetch('/api/auth/me', {
          credentials: 'include'
        });
        
        if (emailAuthResponse.ok) {
          const emailUser: EmailAuthUser = await emailAuthResponse.json();
          console.log('Email auth user found:', emailUser);
          
          // Check if user is admin
          if (emailUser.role === 'admin' || emailUser.email.endsWith('@mlxcoreai.com')) {
            authenticatedUser = {
              id: emailUser.id,
              email: emailUser.email,
              role: emailUser.role,
              fullName: emailUser.fullName || emailUser.email,
              authType: 'email'
            };
            isAdmin = true;
          }
        }
      } catch (error) {
        console.log('Email auth check failed:', error);
      }

      // If email auth didn't work, try Google OAuth
      if (!authenticatedUser && googleUser) {
        console.log('Checking Google OAuth user:', googleUser);
        
        const userRole = (googleUser as any).role || 'user';
        const userEmail = googleUser.email || (googleUser as any).google_user_data?.email || '';
        
        if (userRole === 'admin' || userEmail.endsWith('@mlxcoreai.com')) {
          authenticatedUser = {
            ...googleUser,
            authType: 'google'
          };
          isAdmin = true;
        }
      }

      if (!authenticatedUser) {
        console.log('No authenticated user found, redirecting to login');
        navigate('/login');
        return;
      }

      if (!isAdmin) {
        console.log('User is not admin, redirecting to dashboard');
        navigate('/dashboard');
        return;
      }

      console.log('Admin user authenticated successfully:', authenticatedUser);
      setCurrentUser(authenticatedUser);
      setAuthChecking(false);
    };

    checkAdminAuth();
  }, [googleUser, navigate]);

  // Fetch admin data only after authentication is confirmed
  useEffect(() => {
    if (!currentUser || authChecking) return;

    const fetchAdminData = async () => {
      try {
        const [statsResponse, usersResponse] = await Promise.all([
          fetch('/api/admin/stats', { credentials: 'include' }),
          fetch('/api/admin/users', { credentials: 'include' })
        ]);

        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData);
        }

        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          setUsers(usersData);
        }
      } catch (error) {
        console.error('Error fetching admin data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, [currentUser, authChecking]);

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/admin/n8n-templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...newTemplate,
          input_schema: {}
        })
      });

      if (response.ok) {
        alert('模板创建成功！');
        setNewTemplate({
          name: '',
          description: '',
          category: 'content_creation',
          template_url: '',
          price: 0
        });
      }
    } catch (error) {
      console.error('Error creating template:', error);
      alert('创建失败，请重试');
    }
  };

  // Show loading screen while checking authentication
  if (authChecking) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  // Show not authenticated message if no user
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-xl max-w-md w-full mx-4">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-4 text-center">请先登录</h1>
          <p className="text-gray-600 text-center">您需要登录才能访问管理后台</p>
          <div className="mt-6 text-center">
            <Link to="/login" className="text-purple-600 hover:text-purple-700 font-medium">
              前往登录页面
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show loading screen while fetching data
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">管理后台</h1>
            <p className="text-gray-600 mt-1">MLXcoreai 平台管理控制台</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/dashboard" className="text-gray-600 hover:text-gray-900">返回控制台</Link>
            <div className="flex items-center space-x-3">
              <img 
                src={currentUser.authType === 'google' 
                  ? (currentUser.google_user_data?.picture || '/api/placeholder/40/40')
                  : '/api/placeholder/40/40'
                } 
                alt={currentUser.authType === 'google' 
                  ? (currentUser.google_user_data?.name || '用户头像')
                  : (currentUser.fullName || '用户头像')
                } 
                className="w-10 h-10 rounded-full"
              />
              <div>
                <div className="font-semibold text-gray-900">
                  {currentUser.authType === 'google' 
                    ? (currentUser.google_user_data?.name || currentUser.email)
                    : (currentUser.fullName || currentUser.email)
                  }
                </div>
                <div className="text-xs text-purple-600">管理员</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="p-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{stats.totalUsers}</div>
            <div className="text-gray-600">总用户数</div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FileVideo className="w-6 h-6 text-purple-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{stats.totalProjects}</div>
            <div className="text-gray-600">总项目数</div>
          </div>

          <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-green-600" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{stats.activeSubscriptions}</div>
            <div className="text-gray-600">活跃订阅</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* User Management */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">用户管理</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {users.slice(0, 5).map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <div className="font-medium text-gray-900">用户 {user.user_id.slice(0, 8)}...</div>
                      <div className="text-sm text-gray-600">{user.plan_name} · {user.billing_cycle === 'monthly' ? '月付' : '年付'}</div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {user.status === 'active' ? '活跃' : user.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Template Management */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">创建AI应用模板</h2>
            </div>
            <div className="p-6">
              <form onSubmit={handleCreateTemplate} className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    模板名称
                  </label>
                  <input
                    type="text"
                    value={newTemplate.name}
                    onChange={(e) => setNewTemplate({...newTemplate, name: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    描述
                  </label>
                  <textarea
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    rows={3}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      分类
                    </label>
                    <select
                      value={newTemplate.category}
                      onChange={(e) => setNewTemplate({...newTemplate, category: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="content_creation">内容创作</option>
                      <option value="social_media">社交媒体</option>
                      <option value="document_ai">文档AI</option>
                      <option value="data_analysis">数据分析</option>
                      <option value="customer_service">客服</option>
                      <option value="marketing_automation">营销自动化</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      价格 (¥)
                    </label>
                    <input
                      type="number"
                      value={newTemplate.price}
                      onChange={(e) => setNewTemplate({...newTemplate, price: Number(e.target.value)})}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      min="0"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    模板URL
                  </label>
                  <input
                    type="url"
                    value={newTemplate.template_url}
                    onChange={(e) => setNewTemplate({...newTemplate, template_url: e.target.value})}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>创建模板</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
