/**
 * CardSceneViewer - Card scene visualization for portal
 * 
 * Provides interactive card scene exploration with slide navigation and animations.
 */

import React, { useState, useEffect } from 'react';
import { CardSceneRenderer } from '@protogen/shared/systems/authoring/components/CardScene';
import { useScene } from '@protogen/shared/systems/scene';
import type { CardScene } from '@protogen/shared/systems/authoring/types/card-scene';

export interface CardSceneViewerProps {
  /**
   * Scene ID to load
   */
  sceneId: number | string;
  
  /**
   * Additional className
   */
  className?: string;
}

/**
 * CardSceneViewer - Card scene visualization for portal
 * 
 * Provides interactive card scene exploration with slide navigation and animations.
 */
export function CardSceneViewer({
  sceneId,
  className = '',
}: CardSceneViewerProps) {
  const {
    currentScene,
    currentSlideIndex,
    slideCount,
    isLoading,
    isAnimating,
    loadScene,
    nextSlide,
    previousSlide,
    navigateToSlide,
    canGoNext,
    canGoPrevious,
  } = useScene();

  // Load scene on mount
  useEffect(() => {
    if (sceneId) {
      loadScene(sceneId);
    }
  }, [sceneId, loadScene]);

  if (isLoading) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading card scene...</p>
        </div>
      </div>
    );
  }

  if (!currentScene) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>Card scene not found</p>
        </div>
      </div>
    );
  }

  if (slideCount === 0) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>This card scene has no slides.</p>
          <p className="text-sm mt-2">Add slides to see them here.</p>
        </div>
      </div>
    );
  }

  // Convert the generic Scene to CardScene format
  const cardScene: CardScene = {
    id: currentScene.id.toString(),
    scene_type: 'card',
    title: currentScene.name,
    slug: currentScene.slug,
    config: {
      defaultTransition: 'fade',
      autoAdvance: false,
      autoAdvanceDelay: 5000,
      loop: false,
      theme: {
        defaultBackground: '#ffffff',
        defaultTextColor: '#000000',
        defaultFontFamily: 'Inter, sans-serif',
        defaultFontSize: 24,
        defaultAlignment: 'center'
      }
    },
    slides: currentScene.slides?.map((slide, index) => ({
      id: slide.id.toString(),
      kind: 'text' as const,
      order: index,
      text: slide.name || `Slide ${index + 1}`,
      fontSize: 24,
      alignment: 'center' as const,
      textColor: '#000000',
      backgroundColor: '#ffffff',
      padding: 32,
      title: slide.name,
      notes: slide.description,
      duration: 5000,
      enterAnimation: 'fade' as const,
      animationDuration: 300
    })) || []
  };

  return (
    <div className={`w-full h-full ${className}`}>
      <CardSceneRenderer
        scene={cardScene}
        currentSlideIndex={currentSlideIndex}
        onSlideChange={navigateToSlide}
        authoringMode={false}
        className="w-full h-full"
      />
    </div>
  );
}



