<?php

namespace Database\Seeders;

use App\Models\Scene;
use App\Models\SceneLink;
use Illuminate\Database\Seeder;

class SceneLinkSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('Creating scene links...');

        // Find the architecture demo scene
        $architectureScene = Scene::where('slug', 'architecture-demo')->first();
        
        if (!$architectureScene) {
            $this->command->warn('Architecture demo scene not found. Please run ArchitectureDemoSeeder first.');
            return;
        }

        // Create a sample roadmap scene
        $roadmapScene = Scene::updateOrCreate(
            ['slug' => 'project-roadmap'],
            [
                'name' => 'Project Roadmap',
                'slug' => 'project-roadmap',
                'description' => 'Project timeline with phases and milestones',
                'scene_type' => 'roadmap',
                'config' => [
                    'phases' => [
                        [
                            'name' => 'Phase 1: Discovery & Planning',
                            'status' => 'completed',
                            'start_date' => '2024-01-01',
                            'end_date' => '2024-03-31',
                            'milestones' => [
                                ['name' => 'Requirements Document', 'date' => '2024-02-15', 'completed' => true],
                                ['name' => 'Project Plan Approved', 'date' => '2024-03-30', 'completed' => true],
                            ]
                        ],
                        [
                            'name' => 'Phase 2: Core Development',
                            'status' => 'in_progress',
                            'start_date' => '2024-04-01',
                            'end_date' => '2024-08-31',
                            'milestones' => [
                                ['name' => 'API V1 Complete', 'date' => '2024-06-30', 'completed' => false],
                                ['name' => 'Frontend Alpha', 'date' => '2024-08-15', 'completed' => false],
                            ]
                        ],
                        [
                            'name' => 'Phase 3: Testing & Deployment',
                            'status' => 'upcoming',
                            'start_date' => '2024-09-01',
                            'end_date' => '2024-12-31',
                            'milestones' => [
                                ['name' => 'User Acceptance Testing', 'date' => '2024-10-31', 'completed' => false],
                                ['name' => 'Production Launch', 'date' => '2024-12-15', 'completed' => false],
                            ]
                        ]
                    ]
                ],
                'is_active' => true,
                'is_public' => true,
                'published_at' => now(),
            ]
        );

        // Create links between roadmap phases and architecture components
        $links = [
            [
                'source_scene_id' => $roadmapScene->id,
                'target_scene_id' => $architectureScene->id,
                'link_type' => 'phase_to_architecture',
                'label' => 'Phase 2 → Architecture',
                'description' => 'Phase 2 development maps to the current system architecture',
                'metadata' => [
                    'phase' => 'Phase 2: Core Development',
                    'architecture_focus' => ['api_gateway', 'user_service', 'content_service', 'graph_service']
                ],
            ],
            [
                'source_scene_id' => $architectureScene->id,
                'target_scene_id' => $roadmapScene->id,
                'link_type' => 'architecture_to_phase',
                'label' => 'Architecture → Phase 2',
                'description' => 'Current architecture supports Phase 2 development goals',
                'metadata' => [
                    'phase' => 'Phase 2: Core Development',
                    'components' => ['gateway', 'services', 'databases']
                ],
            ],
        ];

        foreach ($links as $linkData) {
            SceneLink::updateOrCreate(
                [
                    'source_scene_id' => $linkData['source_scene_id'],
                    'target_scene_id' => $linkData['target_scene_id'],
                    'link_type' => $linkData['link_type'],
                ],
                [
                    'label' => $linkData['label'],
                    'description' => $linkData['description'],
                    'metadata' => $linkData['metadata'],
                    'is_active' => true,
                    'tenant_id' => 1,
                ]
            );
        }

        $this->command->info('Scene links created successfully.');
        $this->command->info("Created roadmap scene: {$roadmapScene->name} (ID: {$roadmapScene->id})");
        $this->command->info("Linked to architecture scene: {$architectureScene->name} (ID: {$architectureScene->id})");
    }
}
