/**
 * Scene Viewer Component
 * 
 * Displays a scene with its slides and handles navigation.
 * Supports multiple scene types: card (slides), graph, document.
 */

import React, { useEffect } from 'react';
import { Card, CardContent, Button } from '@protogen/shared';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { useScene, SlideAnimator } from '@protogen/shared/systems/scene';
import { useNavigator } from '@protogen/shared/systems/navigator';
import { FeedbackButton, SyncIndicator } from '@protogen/shared/components';
import type { NavigationDirection } from '@protogen/shared/systems/scene';
import { GraphSceneViewer } from '../../features/graph-viewer';
import { CardSceneViewer } from '../../features/card-viewer';
import { DocumentSceneViewer } from '../../features/document-viewer';
import { DashboardSceneViewer } from '../../features/dashboard-viewer';
import { RoadmapSceneViewer } from '../../features/roadmap-viewer';

interface SceneViewerProps {
  sceneId: number | string;
  className?: string;
}

export const SceneViewer: React.FC<SceneViewerProps> = ({ sceneId, className }) => {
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
    getSlideEntranceAnimation,
    getSlideExitAnimation,
  } = useScene();

  const { navigateTo, updateContext } = useNavigator();

  // Load scene on mount
  useEffect(() => {
    if (sceneId) {
      loadScene(sceneId);
    }
  }, [sceneId, loadScene]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Only handle if no input is focused
      if (document.activeElement?.tagName === 'INPUT' || 
          document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      switch (event.key) {
        case 'ArrowLeft':
          event.preventDefault();
          if (canGoPrevious) {
            previousSlide();
          }
          break;
        case 'ArrowRight':
          event.preventDefault();
          if (canGoNext) {
            nextSlide();
          }
          break;
        case 'Home':
          event.preventDefault();
          if (slideCount > 0) {
            navigateToSlide(0);
          }
          break;
        case 'End':
          event.preventDefault();
          if (slideCount > 0) {
            navigateToSlide(slideCount - 1);
          }
          break;
        case 'Escape':
          event.preventDefault();
          reset();
          break;
        case 'r':
          if (event.ctrlKey || event.metaKey) {
            event.preventDefault();
            reset();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canGoNext, canGoPrevious, slideCount, nextSlide, previousSlide, navigateToSlide, reset]);

  // Update navigation context when slide changes
  useEffect(() => {
    if (currentScene && currentSlideIndex >= 0) {
      updateContext({
        sceneSlug: currentScene.slug,
        slideId: currentSlide?.id?.toString(),
        coordinates: {
          x: currentSlideIndex,
          y: 0,
          z: 0
        }
      });
    }
  }, [currentScene, currentSlideIndex, currentSlide, updateContext]);

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <div className="animate-pulse">Loading scene...</div>
        </CardContent>
      </Card>
    );
  }

  if (!currentScene) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center text-muted-foreground">
          No scene loaded
        </CardContent>
      </Card>
    );
  }

  // Handle graph scenes
  if (currentScene.scene_type === 'graph') {
    return (
      <div className={className}>
        <GraphSceneViewer
          sceneId={sceneId}
          subgraphId={(currentScene as any).subgraph_id}
          className="h-full"
        />
      </div>
    );
  }

  // Handle card scenes
  if (currentScene.scene_type === 'card') {
    return (
      <div className={className}>
        <CardSceneViewer
          sceneId={sceneId}
          className="h-full"
        />
      </div>
    );
  }

  // Handle document scenes
  if (currentScene.scene_type === 'document') {
    return (
      <div className={className}>
        <DocumentSceneViewer
          sceneId={sceneId}
          className="h-full"
        />
      </div>
    );
  }

  // Handle dashboard scenes
  if (currentScene.scene_type === 'dashboard') {
    return (
      <div className={className}>
        <DashboardSceneViewer
          sceneId={sceneId}
          className="h-full"
        />
      </div>
    );
  }

  // Handle roadmap scenes
  if (currentScene.scene_type === 'roadmap') {
    return (
      <div className={className}>
        <RoadmapSceneViewer
          sceneId={sceneId}
          className="h-full"
        />
      </div>
    );
  }

  // Handle other slide-based scenes
  if (slideCount === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center text-muted-foreground">
          <p>This scene has no slides.</p>
          <p className="text-sm mt-2">Add slides to see them here.</p>
        </CardContent>
      </Card>
    );
  }

  const direction: NavigationDirection = 'forward'; // Could be determined by navigation history

  return (
    <div className={className}>
      {/* Scene Container */}
      <Card className="mb-4">
        <CardContent className="p-0 relative" style={{ minHeight: '400px' }}>
          {currentSlide && (
            <SlideAnimator
              slide={currentSlide}
              direction={direction}
              entranceAnimation={getSlideEntranceAnimation(currentSlide)}
              exitAnimation={getSlideExitAnimation(currentSlide)}
            >
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-4">{currentSlide.name}</h2>
                {currentSlide.description && (
                  <p className="text-muted-foreground mb-6">{currentSlide.description}</p>
                )}
                
                {/* Slide Content */}
                <div className="space-y-4">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm">Slide {currentSlideIndex + 1} of {slideCount}</p>
                  </div>
                  
                  {/* Slide Items would render here */}
                  <div className="text-sm text-muted-foreground">
                    Scene items and content will render here
                  </div>
                </div>
              </div>
            </SlideAnimator>
          )}
        </CardContent>
      </Card>

      {/* Navigation Controls */}
      <Card>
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
                {currentSlideIndex + 1} / {slideCount}
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={reset}
                disabled={isAnimating || currentSlideIndex === 0}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              
              {/* Feedback Buttons */}
              <div className="flex items-center space-x-1 ml-4 pl-4 border-l">
                <FeedbackButton
                  contentType="scene"
                  contentId={currentScene.id.toString()}
                  feedbackType="comment"
                  variant="ghost"
                  size="sm"
                  showLabel={false}
                />
                <FeedbackButton
                  contentType="scene"
                  contentId={currentScene.id.toString()}
                  feedbackType="bookmark"
                  variant="ghost"
                  size="sm"
                  showLabel={false}
                />
                
                {/* Sync Indicator */}
                <SyncIndicator
                  sceneId={currentScene.id}
                  showLabels={false}
                />
              </div>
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

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{
                  width: `${((currentSlideIndex + 1) / slideCount) * 100}%`,
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

