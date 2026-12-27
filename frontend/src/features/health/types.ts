export type HealthStatus = "success" | "error";

export type DependencyStatus = "up" | "down";

export type LivenessResponse = {
  status: HealthStatus;
  message: string;
};

export type ReadinessResponse = {
  status: HealthStatus;
  message: string;
  checks: {
    database: DependencyStatus;
    redis: DependencyStatus;
  };
};
