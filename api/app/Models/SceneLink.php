<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SceneLink extends Model
{
    protected $fillable = [
        'source_scene_id',
        'target_scene_id',
        'link_type',
        'label',
        'description',
        'metadata',
        'is_active',
        'created_by',
        'tenant_id',
    ];

    protected $casts = [
        'metadata' => 'array',
        'is_active' => 'boolean',
    ];

    protected $attributes = [
        'is_active' => true,
    ];

    // Relationships
    public function sourceScene(): BelongsTo
    {
        return $this->belongsTo(Scene::class, 'source_scene_id');
    }

    public function targetScene(): BelongsTo
    {
        return $this->belongsTo(Scene::class, 'target_scene_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByType($query, $type)
    {
        return $query->where('link_type', $type);
    }

    public function scopeFromScene($query, $sceneId)
    {
        return $query->where('source_scene_id', $sceneId);
    }

    public function scopeToScene($query, $sceneId)
    {
        return $query->where('target_scene_id', $sceneId);
    }

    // Helper methods
    public function getLinkTypeDisplayName(): string
    {
        return match($this->link_type) {
            'phase_to_architecture' => 'Phase → Architecture',
            'architecture_to_phase' => 'Architecture → Phase',
            'related_scene' => 'Related Scene',
            'dependency' => 'Dependency',
            'reference' => 'Reference',
            default => ucfirst(str_replace('_', ' ', $this->link_type))
        };
    }

    public function isBidirectional(): bool
    {
        return in_array($this->link_type, ['related_scene', 'dependency']);
    }

    public function getReverseLink(): ?SceneLink
    {
        if (!$this->isBidirectional()) {
            return null;
        }

        return static::where('source_scene_id', $this->target_scene_id)
            ->where('target_scene_id', $this->source_scene_id)
            ->where('link_type', $this->link_type)
            ->first();
    }
}



