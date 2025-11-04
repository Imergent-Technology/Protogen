/**
 * DeckOverview - Inter-scene navigation component
 * 
 * Provides overview of deck scenes with navigation and discovery features.
 */

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Button } from '@protogen/shared';
import { ChevronLeft, ChevronRight, Grid, List, Search, ExternalLink } from 'lucide-react';
import { useDeckManagement } from '@protogen/shared/systems/scene-management';
import { useNavigator } from '@protogen/shared/systems/navigator';
import { useBreadcrumbs } from '@protogen/shared/systems/navigator';

export interface DeckOverviewProps {
  /**
   * Deck ID to display
   */
  deckId: string;
  
  /**
   * Additional className
   */
  className?: string;
}

/**
 * DeckOverview - Inter-scene navigation component
 * 
 * Provides overview of deck scenes with navigation and discovery features.
 */
export function DeckOverview({
  deckId,
  className = '',
}: DeckOverviewProps) {
  const { decks, loading, error, getDeck } = useDeckManagement();
  const { navigateTo } = useNavigator();
  const breadcrumbs = useBreadcrumbs({ showHome: true });
  
  const [currentDeck, setCurrentDeck] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = useState('');

  // Load deck data
  useEffect(() => {
    if (deckId) {
      getDeck(deckId).then(deck => {
        if (deck) {
          setCurrentDeck(deck);
        }
      });
    }
  }, [deckId, getDeck]);

  // Handle scene navigation
  const handleSceneClick = (sceneId: string) => {
    navigateTo({
      type: 'scene',
      id: sceneId,
      params: { deckId }
    });
  };

  // Handle scene discovery (graph-based)
  const handleDiscoverScenes = () => {
    // TODO: Implement graph-based scene discovery
    console.log('Discovering related scenes...');
  };

  // Filter scenes based on search query
  const filteredScenes = currentDeck?.scenes?.filter((scene: any) =>
    scene.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    scene.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading deck...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>Error loading deck: {error}</p>
        </div>
      </div>
    );
  }

  if (!currentDeck) {
    return (
      <div className={`flex items-center justify-center h-full ${className}`}>
        <div className="text-center text-muted-foreground">
          <p>Deck not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full h-full ${className}`}>
      {/* Header */}
      <div className="deck-overview__header p-4 border-b bg-muted/50">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">{currentDeck.name}</h1>
            {currentDeck.description && (
              <p className="text-muted-foreground mt-2">{currentDeck.description}</p>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDiscoverScenes}
            >
              <Search className="h-4 w-4 mr-2" />
              Discover
            </Button>
            
            <div className="flex items-center space-x-1 border rounded-md">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          {breadcrumbs.map((crumb, index) => (
            <React.Fragment key={crumb.id}>
              {index > 0 && <ChevronRight className="h-4 w-4" />}
              <span className={crumb.isActive ? 'text-foreground font-medium' : ''}>
                {crumb.label}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="deck-overview__search p-4 border-b">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search scenes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Scenes Grid/List */}
      <div className="deck-overview__content flex-1 p-4 overflow-y-auto">
        {filteredScenes.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            <p>No scenes found</p>
            {searchQuery && (
              <p className="text-sm mt-2">Try adjusting your search query</p>
            )}
          </div>
        ) : (
          <div className={
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
              : 'space-y-2'
          }>
            {filteredScenes.map((scene: any) => (
              <Card
                key={scene.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => handleSceneClick(scene.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold mb-2">{scene.name}</h3>
                      {scene.description && (
                        <p className="text-sm text-muted-foreground mb-2">
                          {scene.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                        <span className="px-2 py-1 bg-muted rounded">
                          {scene.scene_type}
                        </span>
                        {scene.slide_count && (
                          <span>{scene.slide_count} slides</span>
                        )}
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Controls */}
      <div className="deck-overview__navigation p-4 border-t bg-muted/50">
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {filteredScenes.length} scene{filteredScenes.length !== 1 ? 's' : ''}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button variant="outline" size="sm">
              Next
              <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}



