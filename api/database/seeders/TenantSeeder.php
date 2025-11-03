<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Tenant;

class TenantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('Creating default tenant...');

        Tenant::updateOrCreate(
            ['id' => 1],
            [
                'name' => 'Default Tenant',
                'slug' => 'default',
                'description' => 'Default tenant for development and testing',
                'is_active' => true,
                'config' => [
                    'theme' => 'default',
                    'features' => ['graph_studio', 'scene_authoring', 'feedback_system']
                ],
            ]
        );

        $this->command->info('Default tenant created successfully.');
    }
}
