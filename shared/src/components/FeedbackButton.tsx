import React, { useState } from 'react';
import { Button } from '@protogen/shared';
import { MessageCircle, Star, Bookmark, Flag, ThumbsUp } from 'lucide-react';
import { useDialog } from '@protogen/shared/systems/dialog';
import CommentThread from './CommentThread';

interface FeedbackButtonProps {
  contentType: 'scene' | 'deck' | 'context' | 'node' | 'edge' | 'document' | 'pin';
  contentId: string;
  feedbackType?: 'comment' | 'rating' | 'bookmark' | 'like' | 'report' | 'suggestion';
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const FeedbackButton: React.FC<FeedbackButtonProps> = ({
  contentType,
  contentId,
  feedbackType = 'comment',
  variant = 'outline',
  size = 'sm',
  showLabel = true,
  className = ''
}) => {
  const { openDialog } = useDialog();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getIcon = () => {
    switch (feedbackType) {
      case 'comment':
        return <MessageCircle className="h-4 w-4" />;
      case 'rating':
        return <Star className="h-4 w-4" />;
      case 'bookmark':
        return <Bookmark className="h-4 w-4" />;
      case 'like':
        return <ThumbsUp className="h-4 w-4" />;
      case 'report':
        return <Flag className="h-4 w-4" />;
      case 'suggestion':
        return <MessageCircle className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const getLabel = () => {
    switch (feedbackType) {
      case 'comment':
        return 'Comment';
      case 'rating':
        return 'Rate';
      case 'bookmark':
        return 'Bookmark';
      case 'like':
        return 'Like';
      case 'report':
        return 'Report';
      case 'suggestion':
        return 'Suggest';
      default:
        return 'Feedback';
    }
  };

  const handleClick = async () => {
    if (feedbackType === 'comment') {
      // Open comment thread dialog
      openDialog({
        id: `comment-thread-${contentType}-${contentId}`,
        type: 'custom',
        title: `Comments`,
        content: (
          <CommentThread
            contentType={contentType}
            contentId={contentId}
            className="w-full h-full"
          />
        ),
        className: 'w-full max-w-4xl h-full max-h-[80vh]',
        metadata: {
          contentType,
          contentId,
          feedbackType
        }
      });
    } else {
      // Handle other feedback types (rating, bookmark, etc.)
      setIsSubmitting(true);
      try {
        // TODO: Implement other feedback types
        console.log(`Submitting ${feedbackType} for ${contentType}:${contentId}`);
      } catch (error) {
        console.error('Failed to submit feedback:', error);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      disabled={isSubmitting}
      className={className}
    >
      {getIcon()}
      {showLabel && (
        <span className="ml-2">{getLabel()}</span>
      )}
    </Button>
  );
};

export default FeedbackButton;



