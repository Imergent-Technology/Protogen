import React, { useState, useEffect } from 'react';
import { Button, Badge, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@protogen/shared';
import { Link, ArrowRight, ArrowLeft, Sync, Info } from 'lucide-react';
import { useSceneLinks } from '../hooks/useSceneLinks';
import { useNavigator } from '../systems/navigator';
import { SceneLink } from '../services/SceneLinkService';

interface SyncIndicatorProps {
  sceneId: number;
  className?: string;
  showLabels?: boolean;
}

export const SyncIndicator: React.FC<SyncIndicatorProps> = ({ 
  sceneId, 
  className = '',
  showLabels = true 
}) => {
  const { outgoingLinks, incomingLinks, loading } = useSceneLinks({ sceneId });
  const { navigateTo } = useNavigator();
  const [showTooltip, setShowTooltip] = useState(false);

  const phaseToArchitectureLinks = outgoingLinks.filter(link => link.link_type === 'phase_to_architecture');
  const architectureToPhaseLinks = incomingLinks.filter(link => link.link_type === 'architecture_to_phase');
  const relatedLinks = [...outgoingLinks, ...incomingLinks].filter(link => 
    link.link_type === 'related_scene' || link.link_type === 'dependency'
  );

  const hasSyncLinks = phaseToArchitectureLinks.length > 0 || architectureToPhaseLinks.length > 0;
  const hasRelatedLinks = relatedLinks.length > 0;

  const handleNavigateToLinkedScene = (link: SceneLink) => {
    const targetSceneId = link.target_scene_id || link.source_scene_id;
    if (targetSceneId) {
      navigateTo({ type: 'scene', id: targetSceneId.toString() });
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="animate-pulse bg-muted h-6 w-6 rounded"></div>
        {showLabels && <span className="text-sm text-muted-foreground">Loading...</span>}
      </div>
    );
  }

  if (!hasSyncLinks && !hasRelatedLinks) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className={`flex items-center space-x-2 ${className}`}>
        {/* Sync Links Indicator */}
        {hasSyncLinks && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-2"
                onClick={() => setShowTooltip(!showTooltip)}
              >
                <Sync className="h-4 w-4" />
                {showLabels && (
                  <span className="ml-1 text-xs">
                    {phaseToArchitectureLinks.length + architectureToPhaseLinks.length}
                  </span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-2">
                <p className="font-medium">Synchronized Scenes</p>
                {phaseToArchitectureLinks.map((link) => (
                  <div key={link.id} className="flex items-center space-x-2">
                    <ArrowRight className="h-3 w-3" />
                    <span className="text-xs">{link.target_scene?.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs"
                      onClick={() => handleNavigateToLinkedScene(link)}
                    >
                      View
                    </Button>
                  </div>
                ))}
                {architectureToPhaseLinks.map((link) => (
                  <div key={link.id} className="flex items-center space-x-2">
                    <ArrowLeft className="h-3 w-3" />
                    <span className="text-xs">{link.source_scene?.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs"
                      onClick={() => handleNavigateToLinkedScene(link)}
                    >
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Related Links Indicator */}
        {hasRelatedLinks && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-2"
              >
                <Link className="h-4 w-4" />
                {showLabels && (
                  <span className="ml-1 text-xs">{relatedLinks.length}</span>
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="space-y-2">
                <p className="font-medium">Related Scenes</p>
                {relatedLinks.slice(0, 5).map((link) => (
                  <div key={link.id} className="flex items-center space-x-2">
                    <span className="text-xs">{link.target_scene?.name || link.source_scene?.name}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-xs"
                      onClick={() => handleNavigateToLinkedScene(link)}
                    >
                      View
                    </Button>
                  </div>
                ))}
                {relatedLinks.length > 5 && (
                  <p className="text-xs text-muted-foreground">
                    +{relatedLinks.length - 5} more...
                  </p>
                )}
              </div>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Info Badge */}
        {(hasSyncLinks || hasRelatedLinks) && (
          <Badge variant="secondary" className="text-xs">
            <Info className="h-3 w-3 mr-1" />
            Linked
          </Badge>
        )}
      </div>
    </TooltipProvider>
  );
};



