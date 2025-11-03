<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SceneLink;
use App\Models\Scene;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Auth;

class SceneLinkController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $query = SceneLink::query();

            if ($request->has('source_scene_id')) {
                $query->where('source_scene_id', $request->input('source_scene_id'));
            }

            if ($request->has('target_scene_id')) {
                $query->where('target_scene_id', $request->input('target_scene_id'));
            }

            if ($request->has('link_type')) {
                $query->where('link_type', $request->input('link_type'));
            }

            if ($request->has('is_active')) {
                $query->where('is_active', $request->boolean('is_active'));
            }

            $links = $query->with(['sourceScene', 'targetScene', 'creator'])
                           ->orderBy('created_at', 'desc')
                           ->paginate($request->input('per_page', 15));

            return response()->json([
                'success' => true,
                'data' => $links,
                'message' => 'Scene links retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve scene links: ' . $e->getMessage()
            ], 500);
        }
    }

    public function store(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'source_scene_id' => 'required|exists:scenes,id',
                'target_scene_id' => 'required|exists:scenes,id|different:source_scene_id',
                'link_type' => 'required|string|in:phase_to_architecture,architecture_to_phase,related_scene,dependency,reference',
                'label' => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'metadata' => 'nullable|array',
                'is_active' => 'boolean',
            ]);

            // Check if link already exists
            $existingLink = SceneLink::where('source_scene_id', $validated['source_scene_id'])
                ->where('target_scene_id', $validated['target_scene_id'])
                ->where('link_type', $validated['link_type'])
                ->first();

            if ($existingLink) {
                return response()->json([
                    'success' => false,
                    'message' => 'A link of this type already exists between these scenes'
                ], 422);
            }

            $link = SceneLink::create([
                'created_by' => Auth::id(),
                'tenant_id' => Auth::user()->tenant_id ?? null,
                'is_active' => $validated['is_active'] ?? true,
                ...$validated
            ]);

            return response()->json([
                'success' => true,
                'data' => $link->load(['sourceScene', 'targetScene', 'creator']),
                'message' => 'Scene link created successfully'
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
                'message' => 'Failed to create scene link: ' . $e->getMessage()
            ], 500);
        }
    }

    public function show(SceneLink $sceneLink): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $sceneLink->load(['sourceScene', 'targetScene', 'creator']),
            'message' => 'Scene link retrieved successfully'
        ]);
    }

    public function update(Request $request, SceneLink $sceneLink): JsonResponse
    {
        try {
            $this->authorize('update', $sceneLink); // Policy check

            $validated = $request->validate([
                'label' => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'metadata' => 'nullable|array',
                'is_active' => 'boolean',
            ]);

            $sceneLink->update($validated);

            return response()->json([
                'success' => true,
                'data' => $sceneLink->load(['sourceScene', 'targetScene', 'creator']),
                'message' => 'Scene link updated successfully'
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
                'message' => 'Failed to update scene link: ' . $e->getMessage()
            ], 500);
        }
    }

    public function destroy(SceneLink $sceneLink): JsonResponse
    {
        try {
            $this->authorize('delete', $sceneLink); // Policy check
            $sceneLink->delete();

            return response()->json([
                'success' => true,
                'message' => 'Scene link deleted successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete scene link: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getSceneLinks(Request $request, $sceneId): JsonResponse
    {
        try {
            $scene = Scene::findOrFail($sceneId);
            
            $outgoingLinks = $scene->outgoingLinks()
                ->with(['targetScene'])
                ->active()
                ->get();

            $incomingLinks = $scene->incomingLinks()
                ->with(['sourceScene'])
                ->active()
                ->get();

            return response()->json([
                'success' => true,
                'data' => [
                    'scene' => $scene,
                    'outgoing_links' => $outgoingLinks,
                    'incoming_links' => $incomingLinks,
                ],
                'message' => 'Scene links retrieved successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to retrieve scene links: ' . $e->getMessage()
            ], 500);
        }
    }

    public function createBidirectionalLink(Request $request): JsonResponse
    {
        try {
            $validated = $request->validate([
                'scene_id_1' => 'required|exists:scenes,id',
                'scene_id_2' => 'required|exists:scenes,id|different:scene_id_1',
                'link_type' => 'required|string|in:related_scene,dependency',
                'label' => 'nullable|string|max:255',
                'description' => 'nullable|string',
                'metadata' => 'nullable|array',
            ]);

            // Create bidirectional links
            $link1 = SceneLink::create([
                'source_scene_id' => $validated['scene_id_1'],
                'target_scene_id' => $validated['scene_id_2'],
                'link_type' => $validated['link_type'],
                'label' => $validated['label'],
                'description' => $validated['description'],
                'metadata' => $validated['metadata'],
                'created_by' => Auth::id(),
                'tenant_id' => Auth::user()->tenant_id ?? null,
            ]);

            $link2 = SceneLink::create([
                'source_scene_id' => $validated['scene_id_2'],
                'target_scene_id' => $validated['scene_id_1'],
                'link_type' => $validated['link_type'],
                'label' => $validated['label'],
                'description' => $validated['description'],
                'metadata' => $validated['metadata'],
                'created_by' => Auth::id(),
                'tenant_id' => Auth::user()->tenant_id ?? null,
            ]);

            return response()->json([
                'success' => true,
                'data' => [
                    'link_1' => $link1->load(['sourceScene', 'targetScene']),
                    'link_2' => $link2->load(['sourceScene', 'targetScene']),
                ],
                'message' => 'Bidirectional scene links created successfully'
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
                'message' => 'Failed to create bidirectional links: ' . $e->getMessage()
            ], 500);
        }
    }
}