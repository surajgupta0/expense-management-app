<?php

namespace App\Services\Health;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redis;
use Throwable;

class HealthChecker
{
    public function databaseIsReachable(): bool
    {
        try {
            DB::connection()->select('select 1 as ok');

            return true;
        } catch (Throwable) {
            return false;
        }
    }

    public function redisIsReachable(): bool
    {
        try {
            $pong = Redis::connection()->ping();

            if ($pong === true) {
                return true;
            }

            return strtoupper((string) $pong) === 'PONG';
        } catch (Throwable) {
            return false;
        }
    }
}
