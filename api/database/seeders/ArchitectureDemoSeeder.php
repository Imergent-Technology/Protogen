<?php

namespace Database\Seeders;

use App\Models\CoreGraphNode;
use App\Models\CoreGraphNodeType;
use App\Models\CoreGraphEdge;
use App\Models\CoreGraphEdgeType;
use App\Models\Subgraph;
use App\Models\Scene;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ArchitectureDemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get architecture node types
        $componentType = CoreGraphNodeType::where('name', 'component')->first();
        $serviceType = CoreGraphNodeType::where('name', 'service')->first();
        $databaseType = CoreGraphNodeType::where('name', 'database')->first();
        $apiType = CoreGraphNodeType::where('name', 'api')->first();
        $queueType = CoreGraphNodeType::where('name', 'queue')->first();
        $cacheType = CoreGraphNodeType::where('name', 'cache')->first();
        $gatewayType = CoreGraphNodeType::where('name', 'gateway')->first();
        $authType = CoreGraphNodeType::where('name', 'auth')->first();
        $monitoringType = CoreGraphNodeType::where('name', 'monitoring')->first();

        // Get architecture edge types
        $callsType = CoreGraphEdgeType::where('name', 'calls')->first();
        $storesType = CoreGraphEdgeType::where('name', 'stores')->first();
        $readsType = CoreGraphEdgeType::where('name', 'reads')->first();
        $publishesType = CoreGraphEdgeType::where('name', 'publishes')->first();
        $subscribesType = CoreGraphEdgeType::where('name', 'subscribes')->first();
        $authenticatesType = CoreGraphEdgeType::where('name', 'authenticates')->first();
        $monitorsType = CoreGraphEdgeType::where('name', 'monitors')->first();
        $loadBalancesType = CoreGraphEdgeType::where('name', 'load_balances')->first();

        if (!$componentType || !$serviceType || !$databaseType) {
            $this->command->warn('Architecture types not found. Please run ArchitectureTypesSeeder first.');
            return;
        }

        // Create architecture nodes
        $nodes = [
            // API Gateway
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440001',
                'node_type_id' => $gatewayType->id,
                'label' => 'API Gateway',
                'description' => 'Main entry point for all API requests',
                'position' => ['x' => 100, 'y' => 200],
                'properties' => ['version' => '1.0', 'environment' => 'production'],
            ],
            // Authentication Service
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440002',
                'node_type_id' => $authType->id,
                'label' => 'Auth Service',
                'description' => 'Handles user authentication and authorization',
                'position' => ['x' => 300, 'y' => 100],
                'properties' => ['version' => '2.1', 'environment' => 'production'],
            ],
            // User Service
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440003',
                'node_type_id' => $serviceType->id,
                'label' => 'User Service',
                'description' => 'Manages user profiles and preferences',
                'position' => ['x' => 500, 'y' => 200],
                'properties' => ['version' => '1.5', 'environment' => 'production'],
            ],
            // Content Service
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440004',
                'node_type_id' => $serviceType->id,
                'label' => 'Content Service',
                'description' => 'Manages content creation and retrieval',
                'position' => ['x' => 500, 'y' => 300],
                'properties' => ['version' => '2.0', 'environment' => 'production'],
            ],
            // Graph Service
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440005',
                'node_type_id' => $serviceType->id,
                'label' => 'Graph Service',
                'description' => 'Handles graph operations and queries',
                'position' => ['x' => 500, 'y' => 400],
                'properties' => ['version' => '1.8', 'environment' => 'production'],
            ],
            // User Database
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440006',
                'node_type_id' => $databaseType->id,
                'label' => 'User DB',
                'description' => 'PostgreSQL database for user data',
                'position' => ['x' => 700, 'y' => 200],
                'properties' => ['type' => 'postgresql', 'version' => '14'],
            ],
            // Content Database
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440007',
                'node_type_id' => $databaseType->id,
                'label' => 'Content DB',
                'description' => 'MongoDB database for content storage',
                'position' => ['x' => 700, 'y' => 300],
                'properties' => ['type' => 'mongodb', 'version' => '5.0'],
            ],
            // Graph Database
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440008',
                'node_type_id' => $databaseType->id,
                'label' => 'Graph DB',
                'description' => 'Neo4j database for graph data',
                'position' => ['x' => 700, 'y' => 400],
                'properties' => ['type' => 'neo4j', 'version' => '4.4'],
            ],
            // Redis Cache
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440009',
                'node_type_id' => $cacheType->id,
                'label' => 'Redis Cache',
                'description' => 'Redis cache for session and data caching',
                'position' => ['x' => 300, 'y' => 300],
                'properties' => ['type' => 'redis', 'version' => '6.2'],
            ],
            // Message Queue
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440010',
                'node_type_id' => $queueType->id,
                'label' => 'Message Queue',
                'description' => 'RabbitMQ for asynchronous messaging',
                'position' => ['x' => 300, 'y' => 400],
                'properties' => ['type' => 'rabbitmq', 'version' => '3.9'],
            ],
            // Monitoring Service
            [
                'guid' => '550e8400-e29b-41d4-a716-446655440011',
                'node_type_id' => $monitoringType->id,
                'label' => 'Monitoring',
                'description' => 'Prometheus and Grafana monitoring stack',
                'position' => ['x' => 100, 'y' => 400],
                'properties' => ['type' => 'prometheus', 'version' => '2.30'],
            ],
        ];

        $createdNodes = [];
        foreach ($nodes as $nodeData) {
            $node = CoreGraphNode::updateOrCreate(
                ['guid' => $nodeData['guid']],
                $nodeData
            );
            $createdNodes[$nodeData['guid']] = $node;
        }

        // Create architecture edges
        $edges = [
            // API Gateway calls Auth Service
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440001',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440001',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440002',
                'edge_type_id' => $callsType->id,
                'label' => 'authenticate',
                'description' => 'Gateway authenticates requests',
            ],
            // API Gateway calls User Service
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440002',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440001',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'edge_type_id' => $callsType->id,
                'label' => 'proxy',
                'description' => 'Gateway proxies user requests',
            ],
            // API Gateway calls Content Service
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440003',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440001',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440004',
                'edge_type_id' => $callsType->id,
                'label' => 'proxy',
                'description' => 'Gateway proxies content requests',
            ],
            // API Gateway calls Graph Service
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440004',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440001',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440005',
                'edge_type_id' => $callsType->id,
                'label' => 'proxy',
                'description' => 'Gateway proxies graph requests',
            ],
            // User Service stores in User DB
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440005',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440006',
                'edge_type_id' => $storesType->id,
                'label' => 'persist',
                'description' => 'User service persists user data',
            ],
            // User Service reads from User DB
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440006',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440006',
                'edge_type_id' => $readsType->id,
                'label' => 'query',
                'description' => 'User service queries user data',
            ],
            // Content Service stores in Content DB
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440007',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440004',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440007',
                'edge_type_id' => $storesType->id,
                'label' => 'persist',
                'description' => 'Content service persists content',
            ],
            // Graph Service stores in Graph DB
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440008',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440005',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440008',
                'edge_type_id' => $storesType->id,
                'label' => 'persist',
                'description' => 'Graph service persists graph data',
            ],
            // Services use Redis Cache
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440009',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440009',
                'edge_type_id' => $readsType->id,
                'label' => 'cache',
                'description' => 'User service uses cache',
            ],
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440010',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440004',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440009',
                'edge_type_id' => $readsType->id,
                'label' => 'cache',
                'description' => 'Content service uses cache',
            ],
            // Services publish to Message Queue
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440011',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440010',
                'edge_type_id' => $publishesType->id,
                'label' => 'events',
                'description' => 'User service publishes events',
            ],
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440012',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440004',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440010',
                'edge_type_id' => $publishesType->id,
                'label' => 'events',
                'description' => 'Content service publishes events',
            ],
            // Monitoring monitors all services
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440013',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440011',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440001',
                'edge_type_id' => $monitorsType->id,
                'label' => 'metrics',
                'description' => 'Monitor API Gateway',
            ],
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440014',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440011',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440003',
                'edge_type_id' => $monitorsType->id,
                'label' => 'metrics',
                'description' => 'Monitor User Service',
            ],
            [
                'guid' => '650e8400-e29b-41d4-a716-446655440015',
                'source_node_guid' => '550e8400-e29b-41d4-a716-446655440011',
                'target_node_guid' => '550e8400-e29b-41d4-a716-446655440004',
                'edge_type_id' => $monitorsType->id,
                'label' => 'metrics',
                'description' => 'Monitor Content Service',
            ],
        ];

        foreach ($edges as $edgeData) {
            CoreGraphEdge::updateOrCreate(
                ['guid' => $edgeData['guid']],
                $edgeData
            );
        }

        // Create an architecture scene
        $architectureScene = Scene::updateOrCreate(
            ['slug' => 'architecture-demo'],
            [
                'name' => 'Architecture Demo',
                'slug' => 'architecture-demo',
                'description' => 'Sample microservices architecture diagram',
                'scene_type' => 'graph',
                'config' => [
                    'layout' => 'force_directed',
                    'auto_layout' => true,
                    'show_labels' => true,
                    'show_weights' => false,
                    'node_size' => 'large',
                    'edge_curvature' => 0.2,
                    'node_colors' => [
                        'component' => '#3b82f6',
                        'service' => '#10b981',
                        'database' => '#f59e0b',
                        'api' => '#8b5cf6',
                        'queue' => '#ef4444',
                        'cache' => '#06b6d4',
                        'gateway' => '#84cc16',
                        'auth' => '#6366f1',
                        'monitoring' => '#ec4899',
                    ],
                    'edge_colors' => [
                        'calls' => '#3b82f6',
                        'stores' => '#10b981',
                        'reads' => '#f59e0b',
                        'publishes' => '#8b5cf6',
                        'subscribes' => '#ef4444',
                        'authenticates' => '#6366f1',
                        'monitors' => '#ec4899',
                    ],
                ],
                'is_active' => true,
                'is_public' => true,
                'published_at' => now(),
            ]
        );

        // Create a subgraph for the architecture scene
        $subgraph = Subgraph::updateOrCreate(
            ['name' => 'Architecture Demo Subgraph'],
            [
                'name' => 'Architecture Demo Subgraph',
                'description' => 'Subgraph containing architecture demo nodes',
                'tenant_id' => 1, // Assuming tenant with ID 1 exists
                'is_public' => true,
            ]
        );

        // Add all architecture nodes to the subgraph
        $nodeIds = array_map(fn($node) => $node->id, $createdNodes);
        $subgraph->nodes()->sync($nodeIds);

        // Link the subgraph to the scene
        $architectureScene->update(['subgraph_id' => $subgraph->id]);

        $this->command->info('Architecture demo data created successfully.');
        $this->command->info("Created {$architectureScene->name} scene (ID: {$architectureScene->id})");
        $this->command->info("Created {$subgraph->name} subgraph (ID: {$subgraph->id})");
        $this->command->info('Added ' . count($createdNodes) . ' architecture nodes');
        $this->command->info('Added ' . count($edges) . ' architecture edges');
    }
}
