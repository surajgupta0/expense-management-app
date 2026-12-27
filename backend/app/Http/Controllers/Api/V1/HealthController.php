<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Health\HealthChecker;
use Illuminate\Http\JsonResponse;

class HealthController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'message' => 'Expense Management API is running',
        ]);
    }

    public function ready(HealthChecker $healthChecker): JsonResponse
    {
        $databaseUp = $healthChecker->databaseIsReachable();
        $redisUp = $healthChecker->redisIsReachable();
        $ready = $databaseUp && $redisUp;

        return response()->json([
            'status' => $ready ? 'success' : 'error',
            'message' => $ready
                ? 'Expense Management API is ready'
                : 'Expense Management API is not ready',
            'checks' => [
                'database' => $databaseUp ? 'up' : 'down',
                'redis' => $redisUp ? 'up' : 'down',
            ],
        ], $ready ? 200 : 503);
    }
}
