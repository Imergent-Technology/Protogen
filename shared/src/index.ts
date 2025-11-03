// Export all shared components and utilities
export * from './themes';
export * from './hooks/useTheme';
export * from './hooks/use-toast';
export * from './hooks/useConfirm';
// useStageManager removed - Stage system has been completely removed
export * from './components';
export { default as CommentThread } from './components/CommentThread';
export { default as FeedbackButton } from './components/FeedbackButton';
export { SceneLinkPanel } from './components/SceneLinkPanel';
export { SyncIndicator } from './components/SyncIndicator';
export * from './contexts/AuthContext';
// StageTypeRegistry removed - Stage system has been completely removed
export * from './services';
export * from './types';
export * from './services/ApiClient';
export * from './hooks/useApi';

// Graph System exports
export * from './types/graph';
export * from './services/GraphQueryService';
export * from './services/SceneLinkService';
export * from './hooks/useGraphQuery';
export * from './hooks/useSceneLinks';

// System Modules - separately loadable
// Note: These are typically imported via subpath exports:
// - @protogen/shared/systems/navigator
// - @protogen/shared/systems/authoring  
// - @protogen/shared/systems/scene
// - @protogen/shared/systems/slide 