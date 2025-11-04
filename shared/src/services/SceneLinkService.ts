import { ApiClient } from '../services/ApiClient';

export interface SceneLink {
  id: number;
  source_scene_id: number;
  target_scene_id: number;
  link_type: 'phase_to_architecture' | 'architecture_to_phase' | 'related_scene' | 'dependency' | 'reference';
  label?: string;
  description?: string;
  metadata?: Record<string, any>;
  is_active: boolean;
  created_by?: number;
  tenant_id?: number;
  created_at: string;
  updated_at: string;
  
  // Relationships
  source_scene?: any; // Scene
  target_scene?: any; // Scene
  creator?: any; // User
}

export interface SceneLinksResponse {
  scene: any;
  outgoing_links: SceneLink[];
  incoming_links: SceneLink[];
}

export class SceneLinkService {
  private apiClient: ApiClient;

  constructor(apiClient: ApiClient) {
    this.apiClient = apiClient;
  }

  async getSceneLinks(sceneId: number): Promise<SceneLinksResponse> {
    const response = await this.apiClient.get(`/scenes/${sceneId}/links`);
    return response.data;
  }

  async createLink(linkData: Partial<SceneLink>): Promise<SceneLink> {
    const response = await this.apiClient.post('/scene-links', linkData);
    return response.data;
  }

  async updateLink(linkId: number, linkData: Partial<SceneLink>): Promise<SceneLink> {
    const response = await this.apiClient.put(`/scene-links/${linkId}`, linkData);
    return response.data;
  }

  async deleteLink(linkId: number): Promise<void> {
    await this.apiClient.delete(`/scene-links/${linkId}`);
  }

  async createBidirectionalLink(sceneId1: number, sceneId2: number, linkType: 'related_scene' | 'dependency', label?: string, description?: string): Promise<{ link_1: SceneLink; link_2: SceneLink }> {
    const response = await this.apiClient.post('/scene-links/bidirectional', {
      scene_id_1: sceneId1,
      scene_id_2: sceneId2,
      link_type: linkType,
      label,
      description,
    });
    return response.data;
  }

  async getLinksByType(linkType: string): Promise<SceneLink[]> {
    const response = await this.apiClient.get('/scene-links', { params: { link_type: linkType } });
    return response.data.data;
  }

  async getLinksFromScene(sceneId: number): Promise<SceneLink[]> {
    const response = await this.apiClient.get('/scene-links', { params: { source_scene_id: sceneId } });
    return response.data.data;
  }

  async getLinksToScene(sceneId: number): Promise<SceneLink[]> {
    const response = await this.apiClient.get('/scene-links', { params: { target_scene_id: sceneId } });
    return response.data.data;
  }
}



