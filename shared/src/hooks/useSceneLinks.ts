import { useState, useEffect, useCallback } from 'react';
import { SceneLinkService, SceneLink, SceneLinksResponse } from '../services/SceneLinkService';
import { ApiClient } from '../services/ApiClient';

export interface UseSceneLinksOptions {
  sceneId?: number;
  autoLoad?: boolean;
}

export interface UseSceneLinksReturn {
  sceneLinks: SceneLinksResponse | null;
  outgoingLinks: SceneLink[];
  incomingLinks: SceneLink[];
  loading: boolean;
  error: string | null;
  loadSceneLinks: (sceneId: number) => Promise<void>;
  createLink: (linkData: Partial<SceneLink>) => Promise<SceneLink>;
  updateLink: (linkId: number, linkData: Partial<SceneLink>) => Promise<SceneLink>;
  deleteLink: (linkId: number) => Promise<void>;
  createBidirectionalLink: (sceneId1: number, sceneId2: number, linkType: 'related_scene' | 'dependency', label?: string, description?: string) => Promise<{ link_1: SceneLink; link_2: SceneLink }>;
  refreshLinks: () => Promise<void>;
}

export function useSceneLinks(options: UseSceneLinksOptions = {}): UseSceneLinksReturn {
  const { sceneId, autoLoad = true } = options;
  
  const [sceneLinks, setSceneLinks] = useState<SceneLinksResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sceneLinkService = new SceneLinkService(new ApiClient());

  const loadSceneLinks = useCallback(async (targetSceneId: number) => {
    try {
      setLoading(true);
      setError(null);
      const links = await sceneLinkService.getSceneLinks(targetSceneId);
      setSceneLinks(links);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load scene links');
      console.error('Error loading scene links:', err);
    } finally {
      setLoading(false);
    }
  }, [sceneLinkService]);

  const createLink = useCallback(async (linkData: Partial<SceneLink>): Promise<SceneLink> => {
    try {
      setError(null);
      const newLink = await sceneLinkService.createLink(linkData);
      
      // Refresh the scene links if we're currently viewing the source scene
      if (sceneId && linkData.source_scene_id === sceneId) {
        await loadSceneLinks(sceneId);
      }
      
      return newLink;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create scene link';
      setError(errorMessage);
      throw err;
    }
  }, [sceneLinkService, sceneId, loadSceneLinks]);

  const updateLink = useCallback(async (linkId: number, linkData: Partial<SceneLink>): Promise<SceneLink> => {
    try {
      setError(null);
      const updatedLink = await sceneLinkService.updateLink(linkId, linkData);
      
      // Refresh the scene links if we're currently viewing a related scene
      if (sceneId) {
        await loadSceneLinks(sceneId);
      }
      
      return updatedLink;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update scene link';
      setError(errorMessage);
      throw err;
    }
  }, [sceneLinkService, sceneId, loadSceneLinks]);

  const deleteLink = useCallback(async (linkId: number): Promise<void> => {
    try {
      setError(null);
      await sceneLinkService.deleteLink(linkId);
      
      // Refresh the scene links if we're currently viewing a related scene
      if (sceneId) {
        await loadSceneLinks(sceneId);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete scene link';
      setError(errorMessage);
      throw err;
    }
  }, [sceneLinkService, sceneId, loadSceneLinks]);

  const createBidirectionalLink = useCallback(async (
    sceneId1: number, 
    sceneId2: number, 
    linkType: 'related_scene' | 'dependency', 
    label?: string, 
    description?: string
  ): Promise<{ link_1: SceneLink; link_2: SceneLink }> => {
    try {
      setError(null);
      const links = await sceneLinkService.createBidirectionalLink(sceneId1, sceneId2, linkType, label, description);
      
      // Refresh the scene links if we're currently viewing one of the linked scenes
      if (sceneId && (sceneId === sceneId1 || sceneId === sceneId2)) {
        await loadSceneLinks(sceneId);
      }
      
      return links;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create bidirectional link';
      setError(errorMessage);
      throw err;
    }
  }, [sceneLinkService, sceneId, loadSceneLinks]);

  const refreshLinks = useCallback(async () => {
    if (sceneId) {
      await loadSceneLinks(sceneId);
    }
  }, [sceneId, loadSceneLinks]);

  // Auto-load scene links when sceneId changes
  useEffect(() => {
    if (autoLoad && sceneId) {
      loadSceneLinks(sceneId);
    }
  }, [sceneId, autoLoad, loadSceneLinks]);

  return {
    sceneLinks,
    outgoingLinks: sceneLinks?.outgoing_links || [],
    incomingLinks: sceneLinks?.incoming_links || [],
    loading,
    error,
    loadSceneLinks,
    createLink,
    updateLink,
    deleteLink,
    createBidirectionalLink,
    refreshLinks,
  };
}



