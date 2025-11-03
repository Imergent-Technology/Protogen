// Scene System Types
// This file defines the TypeScript interfaces for the Scene layer of the Protogen architecture

import { SceneItem, SlideConfig, DefaultSlideAnimation } from '../systems/scene/types';
import { Subgraph } from '../services/ApiClient';
import { Position, Dimensions } from '../systems/scene/types';

export interface Scene {
  id: number;
  guid: string;
  name: string;
  slug: string;
  description?: string;
  scene_type: SceneType;
  config: SceneConfig;
  meta: SceneMetadata;
  style: SceneStyle;
  slide_config?: SlideConfig;
  default_slide_animation?: DefaultSlideAnimation;
  is_active: boolean;
  is_public: boolean;
  created_by: number;
  tenant_id?: number;
  subgraph_id?: number;
  published_at?: string;
  created_at: string;
  updated_at: string;
  
  // Relationships
  items?: SceneItem[];
  subgraph?: Subgraph;
  slides?: Slide[];
  creator?: any; // User type from shared library
}

export type SceneType = 'graph' | 'card' | 'document' | 'dashboard' | 'image' | 'custom' | 'roadmap';

export interface SceneConfig {
  layout?: SceneLayout;
  animation?: SceneAnimation;
  interactions?: SceneInteractions;
  constraints?: SceneConstraints;
  [key: string]: any; // Allow for extensibility
}

export interface SceneLayout {
  type: 'force' | 'grid' | 'hierarchical' | 'circular' | 'manual';
  spacing?: number;
  padding?: number;
  center?: { x: number; y: number };
  bounds?: { x: number; y: number; width: number; height: number };
  grid?: {
    columns: number;
    rows: number;
    cellSize: number;
  };
  force?: {
    gravity?: number;
    repulsion?: number;
    attraction?: number;
    damping?: number;
    iterations?: number;
  };
}

export interface SceneAnimation {
  enabled: boolean;
  duration: number;
  easing: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  stagger?: number;
  entrance?: 'fade' | 'slide' | 'scale' | 'bounce';
  exit?: 'fade' | 'slide' | 'scale' | 'bounce';
}

export interface SceneInteractions {
  drag: boolean;
  zoom: boolean;
  pan: boolean;
  select: boolean;
  hover: boolean;
  contextMenu: boolean;
  keyboard: boolean;
}

export interface SceneConstraints {
  minZoom?: number;
  maxZoom?: number;
  panBounds?: { x: number; y: number; width: number; height: number };
  nodeConstraints?: NodeConstraints;
  edgeConstraints?: EdgeConstraints;
}

export interface NodeConstraints {
  minDistance?: number;
  maxDistance?: number;
  snapToGrid?: boolean;
  gridSize?: number;
  lockAxis?: 'x' | 'y' | 'both' | 'none';
}

export interface EdgeConstraints {
  minLength?: number;
  maxLength?: number;
  avoidNodes?: boolean;
  smoothness?: number;
  routing?: 'straight' | 'curved' | 'orthogonal' | 'manhattan';
}

export interface SceneMetadata {
  tags?: string[];
  category?: string;
  version?: string;
  author?: string;
  license?: string;
  source?: string;
  [key: string]: any;
}

export interface SceneStyle {
  theme?: string;
  colorScheme?: 'light' | 'dark' | 'auto';
  nodeStyles?: NodeStylePresets;
  edgeStyles?: EdgeStylePresets;
  background?: BackgroundStyle;
  fonts?: FontSettings;
}

export interface NodeStylePresets {
  default?: NodeStyle;
  selected?: NodeStyle;
  hover?: NodeStyle;
  [key: string]: NodeStyle | undefined;
}

export interface EdgeStylePresets {
  default?: EdgeStyle;
  selected?: EdgeStyle;
  hover?: EdgeStyle;
  [key: string]: EdgeStyle | undefined;
}

export interface BackgroundStyle {
  color?: string;
  image?: string;
  pattern?: 'grid' | 'dots' | 'lines' | 'none';
  opacity?: number;
}

export interface FontSettings {
  family?: string;
  size?: number;
  weight?: string;
  color?: string;
}

// Node and Edge Style Types (for SceneItem styling)
export interface NodeStyle {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  borderRadius?: number;
  shadow?: ShadowStyle;
  text?: TextStyle;
  icon?: IconStyle;
  [key: string]: any;
}

export interface EdgeStyle {
  color?: string;
  width?: number;
  style?: 'solid' | 'dashed' | 'dotted';
  arrow?: ArrowStyle;
  label?: TextStyle;
  [key: string]: any;
}

export interface ShadowStyle {
  color?: string;
  offsetX?: number;
  offsetY?: number;
  blur?: number;
  spread?: number;
}

export interface TextStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  color?: string;
  textAlign?: 'left' | 'center' | 'right';
  textDecoration?: 'none' | 'underline' | 'line-through';
}

export interface IconStyle {
  name?: string;
  size?: number;
  color?: string;
  position?: 'left' | 'right' | 'top' | 'bottom' | 'center';
}

export interface ArrowStyle {
  enabled?: boolean;
  size?: number;
  color?: string;
  shape?: 'triangle' | 'circle' | 'square' | 'diamond';
}

// Slide Types (for card scenes)
export interface Slide {
  id: number;
  scene_id: number;
  name: string;
  description?: string;
  order: number;
  entrance_animation?: SlideAnimation;
  exit_animation?: SlideAnimation;
  duration?: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SlideAnimation {
  type: AnimationType;
  direction?: AnimationDirection;
  distance?: AnimationDistance;
  duration: number;
  easing: string;
  delay?: number;
}

export type AnimationType = 'fade' | 'slide' | 'scale' | 'rotate' | 'flip' | 'bounce' | 'elastic';
export type AnimationDirection = 'up' | 'down' | 'left' | 'right' | 'in' | 'out';
export type AnimationDistance = 'small' | 'medium' | 'large' | number;

// Scene Request Types
export interface CreateSceneRequest {
  name: string;
  slug?: string;
  description?: string;
  scene_type: SceneType;
  config?: SceneConfig;
  meta?: SceneMetadata;
  style?: SceneStyle;
  slide_config?: SlideConfig;
  default_slide_animation?: DefaultSlideAnimation;
  is_public?: boolean;
  subgraph_id?: number;
}

export interface UpdateSceneRequest extends Partial<CreateSceneRequest> {
  id?: number;
}

export interface CreateSceneItemRequest {
  scene_id: number;
  slide_id?: number;
  item_type: SceneItemType;
  item_id?: number;
  item_guid?: string;
  position: Position & { z: number };
  dimensions: Dimensions;
  style?: Record<string, any>;
  meta?: Record<string, any>;
  is_visible?: boolean;
  z_index?: number;
}

export interface UpdateSceneItemRequest extends Partial<CreateSceneItemRequest> {
  id?: number;
}

// Scene Export/Import Types
export interface SceneExport {
  version: string;
  scene: Omit<Scene, 'id' | 'created_at' | 'updated_at'>;
  items: Omit<SceneItem, 'id' | 'scene_id' | 'created_at' | 'updated_at'>[];
  metadata: {
    exportedAt: string;
    exportedBy: string;
    source: string;
  };
}

export interface SceneImport {
  scene: CreateSceneRequest;
  items: CreateSceneItemRequest[];
  metadata: {
    importedAt: string;
    importedBy: string;
    source: string;
  };
}

// Scene Validation Types
export interface SceneValidationResult {
  isValid: boolean;
  errors: SceneValidationError[];
  warnings: SceneValidationWarning[];
  suggestions: SceneValidationSuggestion[];
}

export interface SceneValidationError {
  type: 'error';
  code: string;
  message: string;
  path: string[];
  context?: any;
}

export interface SceneValidationWarning {
  type: 'warning';
  code: string;
  message: string;
  path: string[];
  context?: any;
}

export interface SceneValidationSuggestion {
  type: 'suggestion';
  code: string;
  message: string;
  path: string[];
  context?: any;
}

// Scene Viewport and Selection
export interface SceneViewport {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
}

export interface SceneSelection {
  items: string[];
  area?: { x: number; y: number; width: number; height: number };
}

// Scene Performance and Events
export interface ScenePerformanceMetrics {
  renderTime: number;
  frameRate: number;
  memoryUsage: number;
  nodeCount: number;
  edgeCount: number;
}

export interface SceneRenderOptions {
  quality: 'low' | 'medium' | 'high';
  antialiasing: boolean;
  shadows: boolean;
  animations: boolean;
}

export interface SceneEvent {
  type: string;
  data: any;
  timestamp: number;
  source: 'user' | 'system' | 'api';
}

// Scene State Management
export interface SceneState {
  scene: Scene | null;
  items: SceneItem[];
  selection: SceneSelection;
  viewport: SceneViewport;
  renderOptions: SceneRenderOptions;
  performance: ScenePerformanceMetrics;
  events: SceneEvent[];
  loading: boolean;
  error: string | null;
}

// Utility Types
export type SceneItemType = 'node' | 'edge' | 'text' | 'image' | 'video' | 'custom';

// Re-export types from systems
export type { SceneItem, SlideConfig, DefaultSlideAnimation, Position, Dimensions } from '../systems/scene/types';
export type { Subgraph } from '../services/ApiClient';