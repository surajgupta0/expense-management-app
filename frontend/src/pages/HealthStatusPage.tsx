import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getLiveness, getReadiness } from "@/features/health/api";
import type { DependencyStatus } from "@/features/health/types";

function statusLabel(status: DependencyStatus | undefined): string {
  if (status === "up") return "Up";
  if (status === "down") return "Down";
  return "Unknown";
}

export function HealthStatusPage() {
  const livenessQuery = useQuery({
    queryKey: ["health", "liveness"],
    queryFn: getLiveness,
    retry: 1,
  });

  const readinessQuery = useQuery({
    queryKey: ["health", "readiness"],
    queryFn: getReadiness,
    retry: 1,
    enabled: livenessQuery.isSuccess,
  });

  const connectionFailed = livenessQuery.isError;
  const apiReady =
    livenessQuery.isSuccess &&
    readinessQuery.isSuccess &&
    readinessQuery.data.status === "success";

  return (
    <main className="mx-auto flex min-h-svh max-w-xl items-center px-6 py-12">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Expense Management App</CardTitle>
          <CardDescription>
            API connectivity check for the local frontend and Laravel backend.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {livenessQuery.isLoading ? (
            <p className="text-muted-foreground">Connecting to backend...</p>
          ) : null}

          {livenessQuery.isSuccess && readinessQuery.isLoading ? (
            <p className="text-muted-foreground">
              Checking database and Redis...
            </p>
          ) : null}

          {connectionFailed ? (
            <div className="space-y-3">
              <p className="text-destructive">Backend connection failed.</p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void livenessQuery.refetch();
                }}
              >
                Retry
              </Button>
            </div>
          ) : null}

          {livenessQuery.isSuccess ? (
            <div className="space-y-3">
              <p className="text-green-600">{livenessQuery.data.message}</p>

              {readinessQuery.isError ? (
                <p className="text-destructive">
                  API is reachable, but readiness checks could not be completed.
                </p>
              ) : null}

              {readinessQuery.data ? (
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <dt className="text-muted-foreground">Database</dt>
                  <dd>{statusLabel(readinessQuery.data.checks.database)}</dd>
                  <dt className="text-muted-foreground">Redis</dt>
                  <dd>{statusLabel(readinessQuery.data.checks.redis)}</dd>
                </dl>
              ) : null}

              {readinessQuery.data ? (
                <p
                  className={
                    apiReady
                      ? "text-sm text-muted-foreground"
                      : "text-sm text-destructive"
                  }
                >
                  {readinessQuery.data.message}
                </p>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>
    </main>
  );
}
