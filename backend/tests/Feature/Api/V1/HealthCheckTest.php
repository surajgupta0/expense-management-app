<?php

namespace Tests\Feature\Api\V1;

use App\Services\Health\HealthChecker;
use Mockery\MockInterface;
use Tests\TestCase;

class HealthCheckTest extends TestCase
{
    public function test_liveness_endpoint_returns_success_payload(): void
    {
        $response = $this->getJson('/api/v1/health');

        $response
            ->assertOk()
            ->assertExactJson([
                'status' => 'success',
                'message' => 'Expense Management API is running',
            ]);
    }

    public function test_liveness_endpoint_allows_configured_frontend_origin(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://localhost:5173',
        ])->getJson('/api/v1/health');

        $response
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_liveness_endpoint_does_not_reflect_unknown_origin(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://evil.example',
        ])->getJson('/api/v1/health');

        $response->assertOk();
        $this->assertNotSame(
            'http://evil.example',
            $response->headers->get('Access-Control-Allow-Origin')
        );
    }

    public function test_health_preflight_allows_frontend_get_requests(): void
    {
        $response = $this->call('OPTIONS', '/api/v1/health', [], [], [], [
            'HTTP_ORIGIN' => 'http://localhost:5173',
            'HTTP_ACCESS_CONTROL_REQUEST_METHOD' => 'GET',
            'HTTP_ACCESS_CONTROL_REQUEST_HEADERS' => 'accept',
        ]);

        $response
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_readiness_endpoint_returns_success_when_dependencies_are_up(): void
    {
        $this->mock(HealthChecker::class, function (MockInterface $mock): void {
            $mock->shouldReceive('databaseIsReachable')->once()->andReturn(true);
            $mock->shouldReceive('redisIsReachable')->once()->andReturn(true);
        });

        $response = $this->getJson('/api/v1/health/ready');

        $response
            ->assertOk()
            ->assertExactJson([
                'status' => 'success',
                'message' => 'Expense Management API is ready',
                'checks' => [
                    'database' => 'up',
                    'redis' => 'up',
                ],
            ]);
    }

    public function test_readiness_endpoint_returns_service_unavailable_when_redis_is_down(): void
    {
        $this->mock(HealthChecker::class, function (MockInterface $mock): void {
            $mock->shouldReceive('databaseIsReachable')->once()->andReturn(true);
            $mock->shouldReceive('redisIsReachable')->once()->andReturn(false);
        });

        $response = $this->getJson('/api/v1/health/ready');

        $response
            ->assertStatus(503)
            ->assertExactJson([
                'status' => 'error',
                'message' => 'Expense Management API is not ready',
                'checks' => [
                    'database' => 'up',
                    'redis' => 'down',
                ],
            ]);
    }
}
