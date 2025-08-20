import { useState } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  SkipBack, 
  SkipForward,
  Copy,
  Trash2,
  Plus,
  Settings,
  Maximize2,
  Edit3,
  Image as ImageIcon,
  Music,
  Type
} from "lucide-react";

interface TimelineSegment {
  id: string;
  title: string;
  duration: number;
  startTime: number;
  thumbnail?: string;
  type: 'video' | 'audio' | 'image' | 'text';
  color: string;
}

interface TimelineData {
  segments: TimelineSegment[];
  totalDuration?: number;
}

interface VideoTimelineProps {
  timelineData: TimelineData | null;
  onSegmentEdit?: (segmentId: string) => void;
  onSegmentDelete?: (segmentId: string) => void;
  onSegmentDuplicate?: (segmentId: string) => void;
}

export default function VideoTimeline({ 
  timelineData, 
  onSegmentEdit, 
  onSegmentDelete, 
  onSegmentDuplicate 
}: VideoTimelineProps) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  if (!timelineData || !timelineData.segments) {
    return (
      <div className="bg-gray-900 text-white p-6 text-center">
        <p className="text-gray-400">时间线数据加载中...</p>
      </div>
    );
  }

  const totalDuration = timelineData.totalDuration || 
    timelineData.segments.reduce((acc, segment) => Math.max(acc, segment.startTime + segment.duration), 0);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getSegmentTypeIcon = (type: string) => {
    switch (type) {
      case 'video': return Play;
      case 'audio': return Music;
      case 'image': return ImageIcon;
      case 'text': return Type;
      default: return Play;
    }
  };

  const handleSegmentClick = (segment: TimelineSegment) => {
    setSelectedSegment(segment.id);
    setCurrentTime(segment.startTime);
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleSeek = (time: number) => {
    setCurrentTime(Math.max(0, Math.min(time, totalDuration)));
  };

  const currentSegment = timelineData.segments.find(
    segment => currentTime >= segment.startTime && currentTime < segment.startTime + segment.duration
  );

  return (
    <div className="bg-gray-900 text-white border-t border-gray-700">
      {/* Timeline Header */}
      <div className="px-6 py-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="font-semibold">视频时间线</h3>
            <div className="text-sm text-gray-400">
              总时长: {formatTime(totalDuration)}
            </div>
            {currentSegment && (
              <div className="text-sm text-blue-400">
                当前: {currentSegment.title}
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="缩小"
            >
              −
            </button>
            <span className="text-sm text-gray-400 min-w-[60px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom(Math.min(3, zoom + 0.25))}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
              title="放大"
            >
              +
            </button>
            <div className="w-px h-6 bg-gray-600"></div>
            <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors">
              <Settings className="w-4 h-4" />
            </button>
            <button className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors">
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Playback Controls */}
      <div className="px-6 py-3 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => handleSeek(currentTime - 10)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            
            <button
              onClick={handlePlayPause}
              className="p-3 bg-blue-600 hover:bg-blue-700 rounded-full transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </button>
            
            <button
              onClick={() => handleSeek(currentTime + 10)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            
            <div className="text-sm text-gray-400">
              {formatTime(currentTime)} / {formatTime(totalDuration)}
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            
            <div className="flex items-center space-x-2">
              <button className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded text-xs transition-colors">
                导出
              </button>
              <button className="px-3 py-1.5 bg-green-600 hover:bg-green-700 rounded text-xs transition-colors">
                预览
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Tracks */}
      <div className="p-6">
        {/* Time Ruler */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            {Array.from({ length: Math.ceil(totalDuration / 10) + 1 }, (_, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="w-px h-2 bg-gray-600"></div>
                <span>{formatTime(i * 10)}</span>
              </div>
            ))}
          </div>
          
          {/* Progress Bar */}
          <div className="relative h-1 bg-gray-700 rounded-full mb-4">
            <div
              className="absolute top-0 left-0 h-full bg-blue-500 rounded-full transition-all duration-100"
              style={{ width: `${(currentTime / totalDuration) * 100}%` }}
            ></div>
            
            {/* Playhead */}
            <div
              className="absolute top-0 w-0.5 h-full bg-red-500 transform -translate-x-0.5"
              style={{ left: `${(currentTime / totalDuration) * 100}%` }}
            >
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-red-500 rounded-sm"></div>
            </div>
          </div>
        </div>

        {/* Video Track */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Play className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-medium">视频轨道</span>
            </div>
            <button className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative h-16 bg-gray-800 rounded-lg overflow-hidden">
            <div className="flex h-full">
              {timelineData.segments.filter(s => s.type === 'video' || s.type === 'image').map((segment) => {
                const SegmentIcon = getSegmentTypeIcon(segment.type);
                const widthPercentage = (segment.duration / totalDuration) * 100 * zoom;
                const leftPercentage = (segment.startTime / totalDuration) * 100 * zoom;
                
                return (
                  <div
                    key={segment.id}
                    className={`absolute h-full ${segment.color} rounded cursor-pointer transition-all duration-200 hover:brightness-110 ${
                      selectedSegment === segment.id ? 'ring-2 ring-blue-400' : ''
                    }`}
                    style={{
                      width: `${widthPercentage}%`,
                      left: `${leftPercentage}%`,
                      minWidth: '60px'
                    }}
                    onClick={() => handleSegmentClick(segment)}
                  >
                    <div className="h-full p-2 flex items-center justify-between">
                      <div className="flex items-center space-x-2 min-w-0">
                        <SegmentIcon className="w-3 h-3 text-white flex-shrink-0" />
                        <span className="text-xs text-white font-medium truncate">
                          {segment.title}
                        </span>
                      </div>
                      
                      {selectedSegment === segment.id && (
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSegmentEdit?.(segment.id);
                            }}
                            className="p-1 text-white hover:bg-white/20 rounded transition-colors"
                          >
                            <Edit3 className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSegmentDuplicate?.(segment.id);
                            }}
                            className="p-1 text-white hover:bg-white/20 rounded transition-colors"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onSegmentDelete?.(segment.id);
                            }}
                            className="p-1 text-white hover:bg-white/20 rounded transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    
                    {/* Duration Label */}
                    <div className="absolute bottom-1 right-2 text-xs text-white/70">
                      {formatTime(segment.duration)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Audio Track */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Music className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium">音频轨道</span>
            </div>
            <button className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative h-12 bg-gray-800 rounded-lg overflow-hidden">
            <div className="flex h-full">
              {timelineData.segments.filter(s => s.type === 'audio').map((segment) => {
                const widthPercentage = (segment.duration / totalDuration) * 100 * zoom;
                const leftPercentage = (segment.startTime / totalDuration) * 100 * zoom;
                
                return (
                  <div
                    key={segment.id}
                    className={`absolute h-full bg-green-600 rounded cursor-pointer transition-all duration-200 hover:brightness-110 ${
                      selectedSegment === segment.id ? 'ring-2 ring-blue-400' : ''
                    }`}
                    style={{
                      width: `${widthPercentage}%`,
                      left: `${leftPercentage}%`,
                      minWidth: '40px'
                    }}
                    onClick={() => handleSegmentClick(segment)}
                  >
                    <div className="h-full p-2 flex items-center justify-between">
                      <div className="flex items-center space-x-1 min-w-0">
                        <Music className="w-3 h-3 text-white flex-shrink-0" />
                        <span className="text-xs text-white font-medium truncate">
                          {segment.title}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Text Track */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <Type className="w-4 h-4 text-yellow-400" />
              <span className="text-sm font-medium">字幕轨道</span>
            </div>
            <button className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          
          <div className="relative h-8 bg-gray-800 rounded-lg overflow-hidden">
            <div className="flex h-full">
              {timelineData.segments.filter(s => s.type === 'text').map((segment) => {
                const widthPercentage = (segment.duration / totalDuration) * 100 * zoom;
                const leftPercentage = (segment.startTime / totalDuration) * 100 * zoom;
                
                return (
                  <div
                    key={segment.id}
                    className={`absolute h-full bg-yellow-600 rounded cursor-pointer transition-all duration-200 hover:brightness-110 ${
                      selectedSegment === segment.id ? 'ring-2 ring-blue-400' : ''
                    }`}
                    style={{
                      width: `${widthPercentage}%`,
                      left: `${leftPercentage}%`,
                      minWidth: '30px'
                    }}
                    onClick={() => handleSegmentClick(segment)}
                  >
                    <div className="h-full px-2 flex items-center">
                      <span className="text-xs text-white font-medium truncate">
                        {segment.title}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Segment Properties Panel */}
      {selectedSegment && (
        <div className="border-t border-gray-700 p-6 bg-gray-800">
          <h4 className="font-medium mb-4">片段属性</h4>
          {(() => {
            const segment = timelineData.segments.find(s => s.id === selectedSegment);
            if (!segment) return null;
            
            return (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block text-gray-400 mb-1">标题</label>
                  <input
                    type="text"
                    value={segment.title}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">开始时间</label>
                  <input
                    type="text"
                    value={formatTime(segment.startTime)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                    readOnly
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">时长</label>
                  <input
                    type="text"
                    value={formatTime(segment.duration)}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2 text-white"
                    readOnly
                  />
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
