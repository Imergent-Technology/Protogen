import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@protogen/shared';
import { Link, ExternalLink, Plus, X, ArrowRight, ArrowLeft } from 'lucide-react';
import { useSceneLinks } from '../hooks/useSceneLinks';
import { useNavigator } from '../systems/navigator';
import { SceneLink } from '../services/SceneLinkService';

interface SceneLinkPanelProps {
  sceneId: number;
  className?: string;
}

export const SceneLinkPanel: React.FC<SceneLinkPanelProps> = ({ sceneId, className }) => {
  const { outgoingLinks, incomingLinks, loading, error, createLink, deleteLink } = useSceneLinks({ sceneId });
  const { navigateTo } = useNavigator();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const handleNavigateToScene = (targetSceneId: number) => {
    navigateTo({ type: 'scene', id: targetSceneId.toString() });
  };

  const handleDeleteLink = async (linkId: number) => {
    if (confirm('Are you sure you want to delete this link?')) {
      try {
        await deleteLink(linkId);
      } catch (err) {
        console.error('Failed to delete link:', err);
      }
    }
  };

  const getLinkTypeIcon = (linkType: string) => {
    switch (linkType) {
      case 'phase_to_architecture':
        return <ArrowRight className="h-4 w-4" />;
      case 'architecture_to_phase':
        return <ArrowLeft className="h-4 w-4" />;
      case 'related_scene':
        return <Link className="h-4 w-4" />;
      case 'dependency':
        return <ExternalLink className="h-4 w-4" />;
      default:
        return <Link className="h-4 w-4" />;
    }
  };

  const getLinkTypeColor = (linkType: string) => {
    switch (linkType) {
      case 'phase_to_architecture':
        return 'bg-blue-100 text-blue-800';
      case 'architecture_to_phase':
        return 'bg-green-100 text-green-800';
      case 'related_scene':
        return 'bg-purple-100 text-purple-800';
      case 'dependency':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderLinkList = (links: SceneLink[], title: string) => {
    if (links.length === 0) {
      return (
        <div className="text-sm text-muted-foreground text-center py-4">
          No {title.toLowerCase()} found
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {links.map((link) => (
          <div key={link.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors">
            <div className="flex items-center space-x-3 flex-grow">
              <div className={`p-1 rounded ${getLinkTypeColor(link.link_type)}`}>
                {getLinkTypeIcon(link.link_type)}
              </div>
              <div className="flex-grow">
                <div className="flex items-center space-x-2">
                  <span className="font-medium text-sm">
                    {link.target_scene?.name || link.source_scene?.name || 'Unknown Scene'}
                  </span>
                  <Badge variant="secondary" className="text-xs">
                    {link.link_type.replace('_', ' ')}
                  </Badge>
                </div>
                {link.label && (
                  <p className="text-xs text-muted-foreground">{link.label}</p>
                )}
                {link.description && (
                  <p className="text-xs text-muted-foreground mt-1">{link.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleNavigateToScene(link.target_scene_id || link.source_scene_id)}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleDeleteLink(link.id)}
                className="text-destructive hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="animate-pulse">Loading scene links...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="text-destructive">Error loading scene links: {error}</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg">Scene Links</CardTitle>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Link
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Scene Link</DialogTitle>
            </DialogHeader>
            <div className="p-4">
              <p className="text-sm text-muted-foreground">
                Scene link creation dialog will be implemented here.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Outgoing Links */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center">
            <ArrowRight className="h-4 w-4 mr-2" />
            Outgoing Links ({outgoingLinks.length})
          </h4>
          {renderLinkList(outgoingLinks, 'outgoing links')}
        </div>

        {/* Incoming Links */}
        <div>
          <h4 className="text-sm font-medium mb-3 flex items-center">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Incoming Links ({incomingLinks.length})
          </h4>
          {renderLinkList(incomingLinks, 'incoming links')}
        </div>
      </CardContent>
    </Card>
  );
};



