<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('scene_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('source_scene_id')->constrained('scenes')->onDelete('cascade');
            $table->foreignId('target_scene_id')->constrained('scenes')->onDelete('cascade');
            $table->string('link_type')->index(); // phase_to_architecture, architecture_to_phase, related_scene, dependency, reference
            $table->string('label')->nullable();
            $table->text('description')->nullable();
            $table->json('metadata')->nullable();
            $table->boolean('is_active')->default(true);
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('tenant_id')->nullable()->constrained('tenants')->onDelete('cascade');
            $table->timestamps();

            $table->index(['source_scene_id', 'link_type']);
            $table->index(['target_scene_id', 'link_type']);
            $table->index(['source_scene_id', 'target_scene_id']);
            $table->unique(['source_scene_id', 'target_scene_id', 'link_type'], 'unique_scene_link');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scene_links');
    }
};
