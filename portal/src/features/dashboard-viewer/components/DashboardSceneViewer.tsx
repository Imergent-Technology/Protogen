/**
 * DashboardSceneViewer - Dashboard scene visualization for portal
 * 
 * Provides dashboard scene exploration with widget layout and interaction.
 */

import React, { useState, useEffect } from 'react';
import { useScene } from '@protogen/shared/systems/scene';

export interface DashboardSceneViewerProps {
  /**
   * Scene ID to load
   */
  sceneId: number | string;
  
  /**
   * Additional className
   */
  className?: string;
}

// Basic widget types
interface DashboardWidget {
  id: string;
  type: 'chart' | 'table' | 'metric' | 'text' | 'custom';
  title: string;
  position: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  config: Record<string, any>;
}

// Widget components
const MetricWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="metric-widget p-4 bg-background border rounded-lg">
    <h3 className="text-sm font-medium text-muted-foreground mb-2">{widget.title}</h3>
    <div className="text-2xl font-bold">
      {widget.config.value || '0'}
    </div>
    <div className="text-xs text-muted-foreground mt-1">
      {widget.config.label || 'Metric'}
    </div>
  </div>
);

const TextWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="text-widget p-4 bg-background border rounded-lg">
    <h3 className="text-sm font-medium text-muted-foreground mb-2">{widget.title}</h3>
    <div className="text-sm">
      {widget.config.content || 'No content'}
    </div>
  </div>
);

const ChartWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="chart-widget p-4 bg-background border rounded-lg">
    <h3 className="text-sm font-medium text-muted-foreground mb-2">{widget.title}</h3>
    <div className="h-32 flex items-center justify-center text-muted-foreground">
      <div className="text-center">
        <div className="text-2xl mb-2">📊</div>
        <div className="text-sm">Chart visualization</div>
        <div className="text-xs">Data: {widget.config.dataSource || 'No data'}</div>
      </div>
    </div>
  </div>
);

const TableWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="table-widget p-4 bg-background border rounded-lg">
    <h3 className="text-sm font-medium text-muted-foreground mb-2">{widget.title}</h3>
    <div className="text-sm text-muted-foreground">
      Table data will render here
    </div>
  </div>
);

const CustomWidget: React.FC<{ widget: DashboardWidget }> = ({ widget }) => (
  <div className="custom-widget p-4 bg-background border rounded-lg">
    <h3 className="text-sm font-medium text-muted-foreground mb-2">{widget.title}</h3>
    <div className="text-sm text-muted-foreground">
      Custom widget content
    </div>
  </div>
);

// Widget renderer
const WidgetRenderer: React.FC<{ widget: DashboardWidget }> = ({ widget }) => {
  switch (widget.type) {
    case 'metric':
      return <MetricWidget widget={widget} />;
    case 'text':
      return <TextWidget widget={widget} />;
    case 'chart':
      return <ChartWidget widget={widget} />;
    case 'table':
      return <TableWidget widget={widget} />;
    case 'custom':
      return <CustomWidget widget={widget} />;
    default:
      return <div>Unknown widget type</div>;
  }
};

/**
 * DashboardSceneViewer - Dashboard scene visualization for portal
 * 
 * Provides dashboard scene exploration with widget layout and interaction.
 */
export function DashboardSceneViewer({
  sceneId,
  className = '',
}: DashboardSceneViewerProps) {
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
          <p className="text-muted-foreground">Loading dashboard scene...</p>
        </div>
      </div>
    );
  }

  if (!currentScene) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>Dashboard scene not found</p>
        </div>
      </div>
    );
  }

  // Create sample widgets for demonstration
  const sampleWidgets: DashboardWidget[] = [
    {
      id: 'metric-1',
      type: 'metric',
      title: 'Total Users',
      position: { x: 0, y: 0, width: 2, height: 1 },
      config: { value: '1,234', label: 'Active users' }
    },
    {
      id: 'metric-2',
      type: 'metric',
      title: 'Revenue',
      position: { x: 2, y: 0, width: 2, height: 1 },
      config: { value: '$12,345', label: 'This month' }
    },
    {
      id: 'chart-1',
      type: 'chart',
      title: 'User Growth',
      position: { x: 0, y: 1, width: 3, height: 2 },
      config: { dataSource: 'user_analytics' }
    },
    {
      id: 'text-1',
      type: 'text',
      title: 'Notes',
      position: { x: 3, y: 1, width: 1, height: 2 },
      config: { content: 'Important updates and notes will appear here.' }
    }
  ];

  return (
    <div className={`w-full h-full ${className}`}>
      {/* Dashboard Content */}
      <div className="dashboard-scene h-full flex flex-col">
        {/* Header */}
        <div className="dashboard-scene__header p-4 border-b bg-muted/50">
          <h1 className="text-2xl font-bold">{currentScene.name}</h1>
          {currentScene.description && (
            <p className="text-muted-foreground mt-2">{currentScene.description}</p>
          )}
        </div>

        {/* Widget Grid */}
        <div className="dashboard-scene__content flex-1 p-4 overflow-y-auto">
          <div className="grid grid-cols-4 gap-4 h-full">
            {sampleWidgets.map((widget) => (
              <div
                key={widget.id}
                className={`col-span-${widget.position.width} row-span-${widget.position.height}`}
                style={{
                  gridColumn: `span ${widget.position.width}`,
                  gridRow: `span ${widget.position.height}`
                }}
              >
                <WidgetRenderer widget={widget} />
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Controls */}
        {slideCount > 1 && (
          <div className="dashboard-scene__navigation p-4 border-t bg-muted/50">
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



