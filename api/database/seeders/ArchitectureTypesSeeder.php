<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\CoreGraphNodeType;
use App\Models\CoreGraphEdgeType;

class ArchitectureTypesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Create architecture-specific node types
        $architectureNodeTypes = [
            [
                'name' => 'component',
                'display_name' => 'Component',
                'description' => 'A software component or module',
                'icon' => 'package',
                'icon_color' => '#3b82f6',
                'is_system' => true,
            ],
            [
                'name' => 'service',
                'display_name' => 'Service',
                'description' => 'A microservice or API service',
                'icon' => 'server',
                'icon_color' => '#10b981',
                'is_system' => true,
            ],
            [
                'name' => 'database',
                'display_name' => 'Database',
                'description' => 'A database or data store',
                'icon' => 'database',
                'icon_color' => '#f59e0b',
                'is_system' => true,
            ],
            [
                'name' => 'api',
                'display_name' => 'API',
                'description' => 'An API endpoint or interface',
                'icon' => 'zap',
                'icon_color' => '#8b5cf6',
                'is_system' => true,
            ],
            [
                'name' => 'queue',
                'display_name' => 'Queue',
                'description' => 'A message queue or event bus',
                'icon' => 'arrow-right-left',
                'icon_color' => '#ef4444',
                'is_system' => true,
            ],
            [
                'name' => 'cache',
                'display_name' => 'Cache',
                'description' => 'A caching layer or store',
                'icon' => 'clock',
                'icon_color' => '#06b6d4',
                'is_system' => true,
            ],
            [
                'name' => 'gateway',
                'display_name' => 'Gateway',
                'description' => 'An API gateway or proxy',
                'icon' => 'shield',
                'icon_color' => '#84cc16',
                'is_system' => true,
            ],
            [
                'name' => 'storage',
                'display_name' => 'Storage',
                'description' => 'A file storage or object store',
                'icon' => 'hard-drive',
                'icon_color' => '#f97316',
                'is_system' => true,
            ],
            [
                'name' => 'monitoring',
                'display_name' => 'Monitoring',
                'description' => 'A monitoring or observability service',
                'icon' => 'activity',
                'icon_color' => '#ec4899',
                'is_system' => true,
            ],
            [
                'name' => 'auth',
                'display_name' => 'Authentication',
                'description' => 'An authentication or authorization service',
                'icon' => 'key',
                'icon_color' => '#6366f1',
                'is_system' => true,
            ],
        ];

        foreach ($architectureNodeTypes as $nodeType) {
            CoreGraphNodeType::updateOrCreate(
                ['name' => $nodeType['name']],
                $nodeType
            );
        }

        // Create architecture-specific edge types
        $architectureEdgeTypes = [
            [
                'name' => 'calls',
                'display_name' => 'Calls',
                'description' => 'One service calls another',
                'color' => '#3b82f6',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'stores',
                'display_name' => 'Stores',
                'description' => 'One component stores data in another',
                'color' => '#10b981',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'reads',
                'display_name' => 'Reads',
                'description' => 'One component reads from another',
                'color' => '#f59e0b',
                'style' => ['arrow' => 'forward', 'style' => 'dashed'],
                'is_system' => true,
            ],
            [
                'name' => 'publishes',
                'display_name' => 'Publishes',
                'description' => 'One component publishes to another',
                'color' => '#8b5cf6',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'subscribes',
                'display_name' => 'Subscribes',
                'description' => 'One component subscribes to another',
                'color' => '#ef4444',
                'style' => ['arrow' => 'forward', 'style' => 'dashed'],
                'is_system' => true,
            ],
            [
                'name' => 'authenticates',
                'display_name' => 'Authenticates',
                'description' => 'One component authenticates with another',
                'color' => '#6366f1',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'monitors',
                'display_name' => 'Monitors',
                'description' => 'One component monitors another',
                'color' => '#ec4899',
                'style' => ['arrow' => 'forward', 'style' => 'dotted'],
                'is_system' => true,
            ],
            [
                'name' => 'load_balances',
                'display_name' => 'Load Balances',
                'description' => 'One component load balances to another',
                'color' => '#84cc16',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'proxies',
                'display_name' => 'Proxies',
                'description' => 'One component proxies requests to another',
                'color' => '#06b6d4',
                'style' => ['arrow' => 'forward', 'style' => 'solid'],
                'is_system' => true,
            ],
            [
                'name' => 'depends_on',
                'display_name' => 'Depends On',
                'description' => 'One component depends on another',
                'color' => '#f97316',
                'style' => ['arrow' => 'forward', 'style' => 'dashed'],
                'is_system' => true,
            ],
        ];

        foreach ($architectureEdgeTypes as $edgeType) {
            CoreGraphEdgeType::updateOrCreate(
                ['name' => $edgeType['name']],
                $edgeType
            );
        }

        $this->command->info('Architecture node and edge types seeded successfully.');
    }
}



