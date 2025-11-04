/**
 * DocumentSceneViewer - Document scene visualization for portal
 * 
 * Provides document scene exploration with text rendering and navigation.
 */

import React, { useState, useEffect } from 'react';
import { useScene } from '@protogen/shared/systems/scene';

export interface DocumentSceneViewerProps {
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
 * DocumentSceneViewer - Document scene visualization for portal
 * 
 * Provides document scene exploration with text rendering and navigation.
 */
export function DocumentSceneViewer({
  sceneId,
  className = '',
}: DocumentSceneViewerProps) {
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
          <p className="text-muted-foreground">Loading document scene...</p>
        </div>
      </div>
    );
  }

  if (!currentScene) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>Document scene not found</p>
        </div>
      </div>
    );
  }

  if (slideCount === 0) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>This document scene has no content.</p>
          <p className="text-sm mt-2">Add content to see it here.</p>
        </div>
      </div>
    );
  }

  // Get the current slide content
  const currentSlide = currentScene.slides?.[currentSlideIndex];
  const content = currentSlide?.description || currentSlide?.name || 'No content available';

  return (
    <div className={`w-full h-full ${className}`}>
      {/* Document Content */}
      <div className="document-scene h-full flex flex-col">
        {/* Header */}
        <div className="document-scene__header p-4 border-b bg-muted/50">
          <h1 className="text-2xl font-bold">{currentScene.name}</h1>
          {currentScene.description && (
            <p className="text-muted-foreground mt-2">{currentScene.description}</p>
          )}
        </div>

        {/* Content Area */}
        <div className="document-scene__content flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            {/* Render content based on slide type */}
            {currentSlide && (
              <div className="prose prose-lg max-w-none">
                <h2 className="text-xl font-semibold mb-4">{currentSlide.name}</h2>
                
                {/* Basic text content */}
                <div className="text-content">
                  {content.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {/* Placeholder for future rich content */}
                <div className="mt-8 p-4 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Rich text content, media, and interactive elements will render here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Controls */}
        {slideCount > 1 && (
          <div className="document-scene__navigation p-4 border-t bg-muted/50">
            <div className="flex items-center justify-between">
              <button
                className="px-4 py-2 text-sm bg-background border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={previousSlide}
                disabled={!canGoPrevious || isAnimating}
              >
                ← Previous
              </button>
              
              <div className="flex items-center space-x-2">
                <span className="text-sm text-muted-foreground">
                  {currentSlideIndex + 1} of {slideCount}
                </span>
                
                {/* Slide indicators */}
                <div className="flex space-x-1">
                  {Array.from({ length: slideCount }, (_, index) => (
                    <button
                      key={index}
                      className={`w-2 h-2 rounded-full ${
                        index === currentSlideIndex 
                          ? 'bg-primary' 
                          : 'bg-muted-foreground/30'
                      }`}
                      onClick={() => navigateToSlide(index)}
                      aria-label={`Go to slide ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
              
              <button
                className="px-4 py-2 text-sm bg-background border rounded-md hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={nextSlide}
                disabled={!canGoNext || isAnimating}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



