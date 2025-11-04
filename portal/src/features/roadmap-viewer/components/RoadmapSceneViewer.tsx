import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Progress } from '@protogen/shared';
import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw, Calendar, Clock, CheckCircle, Circle, ArrowRight } from 'lucide-react';
import { useScene } from '@protogen/shared/systems/scene';
import { useNavigator } from '@protogen/shared/systems/navigator';

interface RoadmapPhase {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'completed' | 'paused';
  progress: number;
  milestones: Milestone[];
  dependencies: string[];
  architectureLinks: string[];
}

interface Milestone {
  id: string;
  name: string;
  description: string;
  dueDate: string;
  status: 'pending' | 'in-progress' | 'completed';
  deliverables: string[];
}

interface RoadmapSceneConfig {
  phases: RoadmapPhase[];
  timeline: {
    startDate: string;
    endDate: string;
    viewMode: 'timeline' | 'kanban' | 'gantt';
  };
  animation: {
    autoAdvance: boolean;
    autoAdvanceDelay: number;
    showProgress: boolean;
    highlightActive: boolean;
  };
  linking: {
    enableArchitectureLinks: boolean;
    enablePhaseDependencies: boolean;
    showCriticalPath: boolean;
  };
}

interface RoadmapSceneViewerProps {
  sceneId: number | string;
  className?: string;
}

export const RoadmapSceneViewer: React.FC<RoadmapSceneViewerProps> = ({ 
  sceneId, 
  className = '' 
}) => {
  const {
    currentScene,
    currentSlide,
    currentSlideIndex,
    slideCount,
    isLoading,
    isAnimating,
    loadScene,
    navigateToSlide,
    nextSlide,
    previousSlide,
    reset,
    canGoNext,
    canGoPrevious,
  } = useScene();

  const { navigateTo } = useNavigator();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhaseIndex, setCurrentPhaseIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'timeline' | 'kanban' | 'gantt'>('timeline');

  useEffect(() => {
    if (sceneId) {
      loadScene(sceneId);
    }
  }, [sceneId, loadScene]);

  // Auto-advance functionality
  useEffect(() => {
    if (isPlaying && canGoNext) {
      const timer = setTimeout(() => {
        nextSlide();
      }, 3000); // 3 second intervals for roadmap progression

      return () => clearTimeout(timer);
    }
  }, [isPlaying, canGoNext, nextSlide]);

  const roadmapConfig = currentScene?.config as RoadmapSceneConfig || {
    phases: [],
    timeline: { startDate: '', endDate: '', viewMode: 'timeline' },
    animation: { autoAdvance: false, autoAdvanceDelay: 3000, showProgress: true, highlightActive: true },
    linking: { enableArchitectureLinks: true, enablePhaseDependencies: true, showCriticalPath: false }
  };

  const handlePhaseClick = (phase: RoadmapPhase) => {
    // Navigate to architecture scene if linked
    if (phase.architectureLinks.length > 0) {
      navigateTo({ type: 'scene', id: phase.architectureLinks[0] });
    }
  };

  const handleMilestoneClick = (milestone: Milestone) => {
    // Could navigate to specific deliverables or related scenes
    console.log('Milestone clicked:', milestone);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'active':
        return <Play className="h-4 w-4 text-blue-500" />;
      case 'paused':
        return <Pause className="h-4 w-4 text-yellow-500" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'active':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderTimelineView = () => (
    <div className="space-y-6">
      {roadmapConfig.phases.map((phase, index) => (
        <Card 
          key={phase.id} 
          className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
            index === currentPhaseIndex ? 'ring-2 ring-primary' : ''
          }`}
          onClick={() => handlePhaseClick(phase)}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {getStatusIcon(phase.status)}
                <CardTitle className="text-lg">{phase.name}</CardTitle>
                <Badge className={getStatusColor(phase.status)}>
                  {phase.status}
                </Badge>
              </div>
              <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{phase.startDate} - {phase.endDate}</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{phase.description}</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{phase.progress}%</span>
                </div>
                <Progress value={phase.progress} className="h-2" />
              </div>

              {/* Milestones */}
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Milestones</h4>
                <div className="grid gap-2">
                  {phase.milestones.map((milestone) => (
                    <div 
                      key={milestone.id}
                      className="flex items-center justify-between p-2 bg-muted/50 rounded cursor-pointer hover:bg-muted/70"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMilestoneClick(milestone);
                      }}
                    >
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(milestone.status)}
                        <span className="text-sm">{milestone.name}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{milestone.dueDate}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Dependencies */}
              {phase.dependencies.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Dependencies</h4>
                  <div className="flex flex-wrap gap-1">
                    {phase.dependencies.map((depId) => {
                      const depPhase = roadmapConfig.phases.find(p => p.id === depId);
                      return (
                        <Badge key={depId} variant="outline" className="text-xs">
                          {depPhase?.name || depId}
                        </Badge>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Architecture Links */}
              {phase.architectureLinks.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Architecture Links</h4>
                  <div className="flex items-center space-x-2">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">
                      {phase.architectureLinks.length} linked architecture scene(s)
                    </span>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderKanbanView = () => (
    <div className="grid grid-cols-4 gap-4">
      {['planned', 'active', 'paused', 'completed'].map((status) => (
        <div key={status} className="space-y-3">
          <h3 className="font-medium capitalize flex items-center space-x-2">
            {getStatusIcon(status)}
            <span>{status}</span>
            <Badge variant="secondary" className="text-xs">
              {roadmapConfig.phases.filter(p => p.status === status).length}
            </Badge>
          </h3>
          <div className="space-y-2">
            {roadmapConfig.phases
              .filter(phase => phase.status === status)
              .map((phase) => (
                <Card 
                  key={phase.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handlePhaseClick(phase)}
                >
                  <CardContent className="p-3">
                    <h4 className="font-medium text-sm mb-2">{phase.name}</h4>
                    <p className="text-xs text-muted-foreground mb-2">{phase.description}</p>
                    <Progress value={phase.progress} className="h-1 mb-2" />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{phase.milestones.length} milestones</span>
                      <span>{phase.progress}%</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderGanttView = () => (
    <div className="space-y-4">
      <div className="text-sm text-muted-foreground mb-4">
        Gantt chart view would show phases and milestones on a timeline
      </div>
      {roadmapConfig.phases.map((phase) => (
        <Card key={phase.id}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium">{phase.name}</h4>
              <div className="flex items-center space-x-2">
                {getStatusIcon(phase.status)}
                <span className="text-sm text-muted-foreground">
                  {phase.startDate} - {phase.endDate}
                </span>
              </div>
            </div>
            <Progress value={phase.progress} className="h-2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <div className="animate-pulse">Loading roadmap...</div>
        </CardContent>
      </Card>
    );
  }

  if (!currentScene) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center text-muted-foreground">
          No roadmap scene loaded
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`roadmap-scene-viewer h-full flex flex-col ${className}`}>
      {/* Header Controls */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-bold">{currentScene.name}</h2>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode('timeline')}
                  disabled={viewMode === 'timeline'}
                >
                  Timeline
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode('kanban')}
                  disabled={viewMode === 'kanban'}
                >
                  Kanban
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setViewMode('gantt')}
                  disabled={viewMode === 'gantt'}
                >
                  Gantt
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={togglePlayPause}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={reset}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Card className="flex-1 overflow-hidden">
        <CardContent className="p-6 h-full overflow-y-auto">
          {viewMode === 'timeline' && renderTimelineView()}
          {viewMode === 'kanban' && renderKanbanView()}
          {viewMode === 'gantt' && renderGanttView()}
        </CardContent>
      </Card>

      {/* Navigation Controls */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button
              size="sm"
              variant="outline"
              onClick={previousSlide}
              disabled={!canGoPrevious || isAnimating}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                Phase {currentPhaseIndex + 1} of {roadmapConfig.phases.length}
              </span>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={nextSlide}
              disabled={!canGoNext || isAnimating}
            >
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RoadmapSceneViewer;



