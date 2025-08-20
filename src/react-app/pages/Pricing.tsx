import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import { Check, Sparkles, Crown, Building, Zap } from "lucide-react";

interface SubscriptionPlan {
  id: number;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  features: string[];
  max_projects: number;
  max_video_minutes: number;
  max_storage_gb: number;
  is_popular: boolean;
}

export default function Pricing() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [loading, setLoading] = useState(true);
  const { user, redirectToLogin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const response = await fetch('/api/subscription-plans');
        const data = await response.json();
        setPlans(data.map((plan: any) => ({
          ...plan,
          features: JSON.parse(plan.features)
        })));
      } catch (error) {
        console.error('Error fetching plans:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleSelectPlan = async (plan: SubscriptionPlan) => {
    if (!user) {
      await redirectToLogin();
      return;
    }

    navigate('/payment', { 
      state: { 
        planId: plan.id, 
        billingCycle,
        planName: plan.name,
        price: billingCycle === 'monthly' ? plan.price_monthly : plan.price_yearly
      } 
    });
  };

  const getPlanIcon = (planName: string) => {
    if (planName.includes('免费')) return Sparkles;
    if (planName.includes('专业')) return Zap;
    if (planName.includes('团队')) return Crown;
    if (planName.includes('企业')) return Building;
    return Sparkles;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-gray-200">
        <Link to="/" className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            MLXcoreai
          </span>
        </Link>
        <div className="flex items-center space-x-6">
          <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors">关于我们</Link>
          <Link to="/help" className="text-gray-600 hover:text-gray-900 transition-colors">帮助</Link>
          {user ? (
            <Link to="/dashboard" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
              控制台
            </Link>
          ) : (
            <div className="flex items-center space-x-3">
              <button 
                onClick={redirectToLogin}
                className="text-gray-600 hover:text-gray-900 transition-colors"
              >
                登录
              </button>
              <button 
                onClick={redirectToLogin}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                注册
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="container mx-auto px-6 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-6">
            选择适合您的
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              AI创作方案
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            从免费体验到企业级解决方案，MLXcoreai为不同需求的创作者提供灵活的订阅选择
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center space-x-4 mb-12">
            <span className={`text-lg ${billingCycle === 'monthly' ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
              按月付费
            </span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                billingCycle === 'yearly' ? 'bg-purple-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`text-lg ${billingCycle === 'yearly' ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
              按年付费
            </span>
            {billingCycle === 'yearly' && (
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                节省 17%
              </span>
            )}
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => {
            const Icon = getPlanIcon(plan.name);
            const price = billingCycle === 'monthly' ? plan.price_monthly : plan.price_yearly;
            const isFree = price === 0;
            
            return (
              <div
                key={plan.id}
                className={`relative bg-white rounded-2xl p-8 shadow-lg border-2 transition-all hover:shadow-xl ${
                  plan.is_popular 
                    ? 'border-purple-500 ring-2 ring-purple-200' 
                    : 'border-gray-200 hover:border-purple-300'
                }`}
              >
                {plan.is_popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                      最受欢迎
                    </span>
                  </div>
                )}

                <div className="text-center mb-6">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                    isFree ? 'bg-gray-100' :
                    plan.is_popular ? 'bg-gradient-to-r from-purple-500 to-blue-500' :
                    'bg-gradient-to-r from-purple-400 to-blue-400'
                  }`}>
                    <Icon className={`w-8 h-8 ${isFree ? 'text-gray-600' : 'text-white'}`} />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 text-sm">{plan.description}</p>
                </div>

                <div className="text-center mb-6">
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-gray-900">¥{price}</span>
                    {!isFree && (
                      <span className="text-gray-500 ml-2">
                        /{billingCycle === 'monthly' ? '月' : '年'}
                      </span>
                    )}
                  </div>
                  {billingCycle === 'yearly' && !isFree && (
                    <p className="text-sm text-gray-500 mt-1">
                      约 ¥{Math.round(price / 12)}/月
                    </p>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center space-x-3">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleSelectPlan(plan)}
                  className={`w-full py-3 px-6 rounded-lg font-medium transition-colors ${
                    isFree
                      ? 'bg-gray-900 text-white hover:bg-gray-800'
                      : plan.is_popular
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  {isFree ? '免费开始' : '选择方案'}
                </button>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">常见问题</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="font-semibold text-gray-900 mb-3">可以随时取消订阅吗？</h3>
              <p className="text-gray-600">当然可以。您可以随时在账户设置中取消订阅，取消后仍可使用到当前付费周期结束。</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="font-semibold text-gray-900 mb-3">支持哪些支付方式？</h3>
              <p className="text-gray-600">我们支持支付宝、微信支付、银行卡等多种支付方式，确保您的支付安全便捷。</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="font-semibold text-gray-900 mb-3">可以升级或降级方案吗？</h3>
              <p className="text-gray-600">可以随时在控制台中更改订阅方案。升级立即生效，降级在下个付费周期生效。</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="font-semibold text-gray-900 mb-3">企业版有什么特殊服务？</h3>
              <p className="text-gray-600">企业版提供专属客服、定制化部署、API集成支持和专业培训服务。</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 text-center">
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">还有疑问？</h2>
            <p className="text-xl mb-8 opacity-90">我们的专业团队随时为您提供帮助</p>
            <div className="flex items-center justify-center space-x-4">
              <Link
                to="/help"
                className="bg-white text-purple-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors"
              >
                查看帮助中心
              </Link>
              <button className="border-2 border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-purple-600 transition-colors">
                联系客服
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
