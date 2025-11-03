<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Feedback;
use App\Models\FeedbackComment;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class FeedbackController extends Controller
{
    /**
     * Display a listing of feedback for a specific content item.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'content_type' => 'required|string',
                'content_id' => 'required|string',
                'feedback_type' => 'nullable|string',
                'include_comments' => 'nullable|boolean',
            ]);

            $query = Feedback::query()
                ->where('content_type', $validated['content_type'])
                ->where('content_id', $validated['content_id'])
                ->where('is_public', true)
                ->where('moderation_status', 'approved');

            if (isset($validated['feedback_type'])) {
                $query->where('feedback_type', $validated['feedback_type']);
            }

            $feedback = $query->with(['user', 'moderator'])
                ->orderBy('created_at', 'desc')
                ->get();

            // Include comments if requested
            if ($validated['include_comments'] ?? false) {
                $feedback->load(['comments' => function ($query) {
                    $query->where('is_active', true)
                        ->with(['user', 'parent'])
                        ->orderBy('created_at', 'asc');
                }]);
            }

            return response()->json([
                'success' => true,
                'data' => $feedback,
                'message' => 'Feedback retrieved successfully'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve feedback: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Store a newly created feedback.
     */
    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'content_type' => 'required|string',
                'content_id' => 'required|string',
                'feedback_type' => 'required|string',
                'content' => 'required|array',
                'meta' => 'nullable|array',
                'is_public' => 'nullable|boolean',
            ]);

            $user = Auth::user();
            $tenantId = $user->tenant_id ?? 1; // Default tenant for now

            $feedback = Feedback::create([
                'content_type' => $validated['content_type'],
                'content_id' => $validated['content_id'],
                'tenant_id' => $tenantId,
                'user_id' => $user->id,
                'feedback_type' => $validated['feedback_type'],
                'content' => $validated['content'],
                'meta' => $validated['meta'] ?? [],
                'is_public' => $validated['is_public'] ?? true,
                'moderation_status' => 'pending',
            ]);

            $feedback->load(['user']);

            return response()->json([
                'success' => true,
                'data' => $feedback,
                'message' => 'Feedback created successfully'
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to create feedback: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Display the specified feedback.
     */
    public function show(Feedback $feedback): JsonResponse
    {
        try {
            $feedback->load(['user', 'moderator', 'comments' => function ($query) {
                $query->where('is_active', true)
                    ->with(['user', 'parent'])
                    ->orderBy('created_at', 'asc');
            }]);

            return response()->json([
                'success' => true,
                'data' => $feedback,
                'message' => 'Feedback retrieved successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve feedback: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update the specified feedback.
     */
    public function update(Request $request, Feedback $feedback): JsonResponse
    {
        try {
            $user = Auth::user();
            
            // Check if user can update this feedback
            if ($feedback->user_id !== $user->id && !$user->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to update this feedback'
                ], 403);
            }

            $validated = $request->validate([
                'content' => 'nullable|array',
                'meta' => 'nullable|array',
                'is_public' => 'nullable|boolean',
            ]);

            $feedback->update(array_filter($validated, function ($value) {
                return $value !== null;
            }));

            $feedback->load(['user']);

            return response()->json([
                'success' => true,
                'data' => $feedback,
                'message' => 'Feedback updated successfully'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update feedback: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Remove the specified feedback.
     */
    public function destroy(Feedback $feedback): JsonResponse
    {
        try {
            $user = Auth::user();
            
            // Check if user can delete this feedback
            if ($feedback->user_id !== $user->id && !$user->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to delete this feedback'
                ], 403);
            }

            $feedback->delete();

            return response()->json([
                'success' => true,
                'message' => 'Feedback deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete feedback: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Add a comment to feedback.
     */
    public function addComment(Request $request, Feedback $feedback): JsonResponse
    {
        try {
            $validated = $request->validate([
                'content' => 'required|string',
                'parent_id' => 'nullable|exists:feedback_comments,id',
                'metadata' => 'nullable|array',
            ]);

            $user = Auth::user();

            $comment = FeedbackComment::create([
                'feedback_id' => $feedback->id,
                'user_id' => $user->id,
                'parent_id' => $validated['parent_id'] ?? null,
                'content' => $validated['content'],
                'metadata' => $validated['metadata'] ?? [],
                'is_active' => true,
            ]);

            $comment->load(['user', 'parent']);

            return response()->json([
                'success' => true,
                'data' => $comment,
                'message' => 'Comment added successfully'
            ], 201);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to add comment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Update a comment.
     */
    public function updateComment(Request $request, FeedbackComment $comment): JsonResponse
    {
        try {
            $user = Auth::user();
            
            // Check if user can update this comment
            if ($comment->user_id !== $user->id && !$user->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to update this comment'
                ], 403);
            }

            $validated = $request->validate([
                'content' => 'required|string',
                'metadata' => 'nullable|array',
            ]);

            $comment->update([
                'content' => $validated['content'],
                'metadata' => $validated['metadata'] ?? $comment->metadata,
            ]);

            $comment->load(['user', 'parent']);

            return response()->json([
                'success' => true,
                'data' => $comment,
                'message' => 'Comment updated successfully'
            ]);

        } catch (ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update comment: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Delete a comment.
     */
    public function deleteComment(FeedbackComment $comment): JsonResponse
    {
        try {
            $user = Auth::user();
            
            // Check if user can delete this comment
            if ($comment->user_id !== $user->id && !$user->is_admin) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized to delete this comment'
                ], 403);
            }

            $comment->update(['is_active' => false]);

            return response()->json([
                'success' => true,
                'message' => 'Comment deleted successfully'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete comment: ' . $e->getMessage()
            ], 500);
        }
    }
}