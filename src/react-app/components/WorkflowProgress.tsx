import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Sparkles, 
  FileText, 
  Palette, 
  Video, 
  Download,
  Play,
  Edit3,
  Zap
} from "lucide-react";

interface WorkflowProgressProps {
  currentStep: string;
  status: 'pending' | 'running' | 'paused_for_review' | 'completed' | 'failed';
}

export default function WorkflowProgress({ currentStep, status }: WorkflowProgressProps) {
  const steps = [
    {
      id: 'initializing',
      title: '初始化',
      description: '准备AI创作环境',
      icon: Sparkles,
      color: 'purple'
    },
    {
      id: 'script_parsing',
      title: '内容分析',
      description: '分析输入内容并理解需求',
      icon: FileText,
      color: 'blue'
    },
    {
      id: 'script_generation',
      title: '脚本生成',
      description: 'AI智能生成视频脚本',
      icon: Edit3,
      color: 'green'
    },
    {
      id: 'script_review',
      title: '脚本审核',
      description: '等待用户确认脚本内容',
      icon: CheckCircle,
      color: 'orange'
    },
    {
      id: 'asset_generation',
      title: '素材生成',
      description: 'AI收集和生成相关素材',
      icon: Palette,
      color: 'pink'
    },
    {
      id: 'tts_generation',
      title: '语音合成',
      description: '生成AI语音配音',
      icon: Play,
      color: 'indigo'
    },
    {
      id: 'video_rendering',
      title: '视频渲染',
      description: '合成最终视频文件',
      icon: Video,
      color: 'cyan'
    },
    {
      id: 'finished',
      title: '完成',
      description: '视频生成完成，可以预览下载',
      icon: Download,
      color: 'emerald'
    }
  ];

  const getStepStatus = (stepId: string) => {
    const stepIndex = steps.findIndex(step => step.id === stepId);
    const currentStepIndex = steps.findIndex(step => step.id === currentStep);
    
    if (status === 'failed') {
      if (stepIndex <= currentStepIndex) {
        return stepIndex === currentStepIndex ? 'failed' : 'completed';
      }
      return 'pending';
    }
    
    if (status === 'completed') {
      return 'completed';
    }
    
    if (stepIndex < currentStepIndex) {
      return 'completed';
    } else if (stepIndex === currentStepIndex) {
      if (status === 'paused_for_review' && stepId === 'script_review') {
        return 'paused';
      }
      return 'active';
    } else {
      return 'pending';
    }
  };

  const getStatusColor = (stepStatus: string, color: string) => {
    switch (stepStatus) {
      case 'completed':
        return 'bg-green-500 text-white';
      case 'active':
        return `bg-${color}-500 text-white animate-pulse`;
      case 'paused':
        return 'bg-orange-500 text-white';
      case 'failed':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-200 text-gray-500';
    }
  };

  const getStatusIcon = (stepStatus: string, StepIcon: any) => {
    switch (stepStatus) {
      case 'completed':
        return CheckCircle;
      case 'active':
        return StepIcon;
      case 'paused':
        return Clock;
      case 'failed':
        return AlertCircle;
      default:
        return StepIcon;
    }
  };

  const getConnectorClass = (index: number) => {
    const stepStatus = getStepStatus(steps[index].id);
    const nextStepStatus = index < steps.length - 1 ? getStepStatus(steps[index + 1].id) : 'pending';
    
    if (stepStatus === 'completed' && (nextStepStatus === 'completed' || nextStepStatus === 'active' || nextStepStatus === 'paused')) {
      return 'bg-green-500';
    } else if (stepStatus === 'completed' || stepStatus === 'active' || stepStatus === 'paused') {
      return 'bg-blue-500';
    }
    return 'bg-gray-300';
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">AI创作进度</h3>
          <p className="text-sm text-gray-600">
            {status === 'paused_for_review' && '等待您确认脚本内容后继续'}
            {status === 'running' && 'AI正在努力为您创作内容...'}
            {status === 'completed' && '🎉 视频创作完成！'}
            {status === 'failed' && '创作过程中遇到问题'}
            {status === 'pending' && '准备开始创作'}
          </p>
        </div>
        
        <div className="flex items-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${
            status === 'running' ? 'bg-blue-500 animate-pulse' :
            status === 'paused_for_review' ? 'bg-orange-500' :
            status === 'completed' ? 'bg-green-500' :
            status === 'failed' ? 'bg-red-500' :
            'bg-gray-300'
          }`}></div>
          <span className="text-sm font-medium text-gray-700">
            {status === 'running' && '进行中'}
            {status === 'paused_for_review' && '等待审核'}
            {status === 'completed' && '已完成'}
            {status === 'failed' && '失败'}
            {status === 'pending' && '等待中'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => {
            const stepStatus = getStepStatus(step.id);
            const StatusIcon = getStatusIcon(stepStatus, step.icon);
            
            return (
              <div key={step.id} className="flex flex-col items-center relative">
                {/* Step Icon */}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${getStatusColor(stepStatus, step.color)} ${
                  stepStatus === 'active' ? 'shadow-lg scale-110' : ''
                }`}>
                  <StatusIcon className="w-5 h-5" />
                </div>
                
                {/* Step Label */}
                <div className="mt-3 text-center min-w-[80px]">
                  <div className={`text-xs font-semibold ${
                    stepStatus === 'active' ? `text-${step.color}-600` :
                    stepStatus === 'completed' ? 'text-green-600' :
                    stepStatus === 'failed' ? 'text-red-600' :
                    'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 hidden md:block">
                    {step.description}
                  </div>
                </div>
                
                {/* Connector */}
                {index < steps.length - 1 && (
                  <div className={`absolute top-6 left-12 w-full h-0.5 transition-all duration-500 ${getConnectorClass(index)}`} 
                       style={{ width: 'calc(100vw / 8 - 3rem)' }}></div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Step Details */}
      {status === 'running' && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div>
              <div className="font-semibold text-blue-900">
                {steps.find(step => step.id === currentStep)?.title || currentStep}
              </div>
              <div className="text-blue-700 text-sm">
                {steps.find(step => step.id === currentStep)?.description || '正在处理中...'}
              </div>
            </div>
          </div>
        </div>
      )}

      {status === 'paused_for_review' && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <Clock className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-orange-900">
                等待脚本确认
              </div>
              <div className="text-orange-700 text-sm">
                请审核AI生成的脚本，确认无误后点击"继续生成"
              </div>
            </div>
          </div>
        </div>
      )}

      {status === 'completed' && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-green-900">
                🎉 视频创作完成！
              </div>
              <div className="text-green-700 text-sm">
                您的AI视频已生成完成，可以预览和下载了
              </div>
            </div>
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-semibold text-red-900">
                创作失败
              </div>
              <div className="text-red-700 text-sm">
                创作过程中遇到问题，请重新尝试或联系技术支持
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
