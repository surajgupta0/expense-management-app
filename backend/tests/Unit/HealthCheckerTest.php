<?php

namespace Tests\Unit;

use App\Services\Health\HealthChecker;
use Tests\TestCase;

class HealthCheckerTest extends TestCase
{
    public function test_database_check_succeeds_against_the_testing_database(): void
    {
        $checker = new HealthChecker;

        $this->assertTrue($checker->databaseIsReachable());
    }
}
