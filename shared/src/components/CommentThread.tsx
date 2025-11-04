import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, Button, Textarea, Avatar, Badge } from '@protogen/shared';
import { MessageCircle, Send, MoreHorizontal, Edit, Trash2, Reply } from 'lucide-react';
import { useApi } from '@protogen/shared/hooks/useApi';

interface Comment {
  id: number;
  content: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
  parent_id?: number;
  created_at: string;
  updated_at: string;
  children?: Comment[];
}

interface Feedback {
  id: number;
  content: {
    text: string;
  };
  user: {
    id: number;
    name: string;
    email: string;
  };
  feedback_type: string;
  created_at: string;
  comments?: Comment[];
}

interface CommentThreadProps {
  contentType: string;
  contentId: string;
  className?: string;
}

export const CommentThread: React.FC<CommentThreadProps> = ({ 
  contentType, 
  contentId, 
  className = '' 
}) => {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');

  const { apiClient } = useApi();

  // Load feedback and comments
  useEffect(() => {
    loadFeedback();
  }, [contentType, contentId]);

  const loadFeedback = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/feedback', {
        params: {
          content_type: contentType,
          content_id: contentId,
          feedback_type: 'comment',
          include_comments: true
        }
      });
      
      if (response.data.success) {
        setFeedback(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const submitComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await apiClient.post('/api/feedback', {
        content_type: contentType,
        content_id: contentId,
        feedback_type: 'comment',
        content: {
          text: newComment.trim()
        }
      });

      if (response.data.success) {
        setNewComment('');
        loadFeedback(); // Reload to show new comment
      }
    } catch (error) {
      console.error('Failed to submit comment:', error);
    }
  };

  const submitReply = async (feedbackId: number) => {
    if (!replyText.trim()) return;

    try {
      const response = await apiClient.post(`/api/feedback/${feedbackId}/comments`, {
        content: replyText.trim(),
        parent_id: replyingTo
      });

      if (response.data.success) {
        setReplyText('');
        setReplyingTo(null);
        loadFeedback(); // Reload to show new reply
      }
    } catch (error) {
      console.error('Failed to submit reply:', error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderComment = (comment: Comment, depth = 0) => {
    const isReply = depth > 0;
    
    return (
      <div key={comment.id} className={`${isReply ? 'ml-8 mt-2' : 'mt-4'}`}>
        <Card className={isReply ? 'border-l-2 border-l-blue-200' : ''}>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <Avatar className="h-8 w-8">
                <div className="flex items-center justify-center w-full h-full bg-primary text-primary-foreground text-sm font-medium">
                  {comment.user.name.charAt(0).toUpperCase()}
                </div>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-sm">{comment.user.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(comment.created_at)}
                  </span>
                </div>
                <p className="text-sm text-foreground whitespace-pre-wrap">
                  {comment.content}
                </p>
                <div className="flex items-center space-x-2 mt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setReplyingTo(comment.id)}
                    className="h-6 px-2 text-xs"
                  >
                    <Reply className="h-3 w-3 mr-1" />
                    Reply
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reply form */}
        {replyingTo === comment.id && (
          <div className="ml-11 mt-2">
            <Card>
              <CardContent className="p-4">
                <Textarea
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="min-h-[80px] mb-3"
                />
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setReplyingTo(null);
                      setReplyText('');
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => submitReply(comment.id)}
                    disabled={!replyText.trim()}
                  >
                    <Send className="h-3 w-3 mr-1" />
                    Reply
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Render child comments */}
        {comment.children && comment.children.length > 0 && (
          <div className="mt-2">
            {comment.children.map(child => renderComment(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-8 text-center">
          <div className="animate-pulse">Loading comments...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`comment-thread ${className}`}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Comments ({feedback.length})</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* New comment form */}
          <div className="space-y-3">
            <Textarea
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              className="min-h-[100px]"
            />
            <div className="flex justify-end">
              <Button
                onClick={submitComment}
                disabled={!newComment.trim()}
                size="sm"
              >
                <Send className="h-4 w-4 mr-2" />
                Post Comment
              </Button>
            </div>
          </div>

          {/* Comments list */}
          {feedback.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {feedback.map(item => (
                <div key={item.id}>
                  {/* Main feedback item */}
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <Avatar className="h-8 w-8">
                          <div className="flex items-center justify-center w-full h-full bg-primary text-primary-foreground text-sm font-medium">
                            {item.user.name.charAt(0).toUpperCase()}
                          </div>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium text-sm">{item.user.name}</span>
                            <Badge variant="secondary" className="text-xs">
                              {item.feedback_type}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(item.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-foreground whitespace-pre-wrap">
                            {item.content.text}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Comments on this feedback */}
                  {item.comments && item.comments.length > 0 && (
                    <div className="mt-2">
                      {item.comments.map(comment => renderComment(comment))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CommentThread;



