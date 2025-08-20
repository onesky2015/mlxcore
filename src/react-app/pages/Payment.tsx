import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router";
import { useAuth } from "@/react-app/auth/AuthProvider";
import { 
  CreditCard, 
  Shield, 
  CheckCircle,
  ArrowLeft,
  Lock,
  Smartphone,
  Banknote
} from "lucide-react";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState('alipay');
  const [processing, setProcessing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);
  // Get plan details from navigation state
  const planDetails = location.state || {
    planId: 1,
    planName: '专业版',
    billingCycle: 'monthly',
    price: 29
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 shadow-xl max-w-md w-full mx-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">请先登录</h1>
          <p className="text-gray-600">您需要登录才能完成订阅购买</p>
        </div>
      </div>
    );
  }

  const handlePayment = async () => {
    setProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      // In a real app, you would integrate with payment processors here
      alert('支付功能演示中！实际应用中会集成真实的支付接口。');
      setProcessing(false);
      navigate('/subscription');
    }, 2000);
  };

  const paymentMethods = [
    {
      id: 'alipay',
      name: '支付宝',
      icon: Smartphone,
      description: '快速安全的移动支付'
    },
    {
      id: 'wechat',
      name: '微信支付',
      icon: Smartphone,
      description: '便捷的微信扫码支付'
    },
    {
      id: 'card',
      name: '银行卡',
      icon: CreditCard,
      description: '支持各大银行信用卡和储蓄卡'
    },
    {
      id: 'bank',
      name: '网银转账',
      icon: Banknote,
      description: '直接从银行账户转账'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/pricing" className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
            <span>返回定价页面</span>
          </Link>
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              MLXcoreai
            </span>
          </Link>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">完成订阅购买</h1>
            <p className="text-gray-600">选择支付方式，立即开始使用MLXcoreai专业功能</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Payment Form */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">支付信息</h2>

                {/* Payment Methods */}
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">选择支付方式</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {paymentMethods.map((method) => (
                      <div
                        key={method.id}
                        className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                          paymentMethod === method.id
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setPaymentMethod(method.id)}
                      >
                        <div className="flex items-center space-x-3">
                          <method.icon className={`w-6 h-6 ${
                            paymentMethod === method.id ? 'text-purple-600' : 'text-gray-600'
                          }`} />
                          <div>
                            <h4 className="font-medium text-gray-900">{method.name}</h4>
                            <p className="text-sm text-gray-600">{method.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Billing Information */}
                <div className="mb-8">
                  <h3 className="font-semibold text-gray-900 mb-4">账单信息</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        姓名
                      </label>
                      <input
                        type="text"
                        defaultValue={user.fullName || ''}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        邮箱
                      </label>
                      <input
                        type="email"
                        defaultValue={user.email}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        readOnly
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-gray-700 text-sm font-medium mb-2">
                        公司名称（可选）
                      </label>
                      <input
                        type="text"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Terms and Conditions */}
                <div className="mb-6">
                  <label className="flex items-start space-x-3">
                    <input type="checkbox" className="mt-1 rounded border-gray-300" required />
                    <span className="text-gray-700 text-sm">
                      我同意 <Link to="#" className="text-purple-600 hover:text-purple-700">服务条款</Link> 和 
                      <Link to="#" className="text-purple-600 hover:text-purple-700"> 隐私政策</Link>
                    </span>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  onClick={handlePayment}
                  disabled={processing}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 px-6 rounded-lg font-medium hover:from-purple-700 hover:to-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {processing ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>处理中...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      <span>安全支付 ¥{planDetails.price}</span>
                    </>
                  )}
                </button>

                {/* Security Notice */}
                <div className="mt-4 flex items-center justify-center space-x-2 text-gray-500 text-sm">
                  <Shield className="w-4 h-4" />
                  <span>您的支付信息受到银行级安全保护</span>
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div>
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                <h3 className="font-bold text-gray-900 mb-6">订单摘要</h3>
                
                <div className="mb-6">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{planDetails.planName}</h4>
                      <p className="text-gray-600 text-sm">
                        {planDetails.billingCycle === 'monthly' ? '按月付费' : '按年付费'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">订阅费用</span>
                    <span className="text-gray-900">¥{planDetails.price}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">税费</span>
                    <span className="text-gray-900">¥0</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-gray-900">总计</span>
                      <span className="text-gray-900">¥{planDetails.price}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-gray-900 mb-2">包含功能</h4>
                  <ul className="space-y-2">
                    {planDetails.planName === '专业版' ? (
                      <>
                        <li className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>无限项目</span>
                        </li>
                        <li className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>120分钟视频</span>
                        </li>
                        <li className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>50GB存储</span>
                        </li>
                        <li className="flex items-center space-x-2 text-sm text-gray-600">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>高级AI模板</span>
                        </li>
                      </>
                    ) : (
                      <li className="flex items-center space-x-2 text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span>所有功能</span>
                      </li>
                    )}
                  </ul>
                </div>

                <div className="text-center text-sm text-gray-500">
                  <p>订阅将于付款成功后立即生效</p>
                  <p className="mt-1">可随时在账户设置中取消</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
