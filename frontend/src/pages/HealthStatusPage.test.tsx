import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HealthStatusPage } from "./HealthStatusPage";
import { getLiveness, getReadiness } from "@/features/health/api";

vi.mock("@/features/health/api", () => ({
  getLiveness: vi.fn(),
  getReadiness: vi.fn(),
}));

const mockedGetLiveness = vi.mocked(getLiveness);
const mockedGetReadiness = vi.mocked(getReadiness);

function renderPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <HealthStatusPage />
    </QueryClientProvider>,
  );
}

describe("HealthStatusPage", () => {
  beforeEach(() => {
    mockedGetLiveness.mockReset();
    mockedGetReadiness.mockReset();
  });

  it("shows API connectivity and dependency status when the backend is healthy", async () => {
    mockedGetLiveness.mockResolvedValue({
      status: "success",
      message: "Expense Management API is running",
    });
    mockedGetReadiness.mockResolvedValue({
      status: "success",
      message: "Expense Management API is ready",
      checks: {
        database: "up",
        redis: "up",
      },
    });

    renderPage();

    expect(
      await screen.findByText("Expense Management API is running"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Database")).toBeInTheDocument();
    expect(screen.getAllByText("Up")).toHaveLength(2);
    expect(screen.getByText("Expense Management API is ready")).toBeInTheDocument();
  });

  it("shows a retry action when the backend cannot be reached", async () => {
    mockedGetLiveness.mockRejectedValue(new Error("network error"));

    renderPage();

    expect(
      await screen.findByText("Backend connection failed.", {}, { timeout: 3000 }),
    ).toBeInTheDocument();

    mockedGetLiveness.mockResolvedValue({
      status: "success",
      message: "Expense Management API is running",
    });
    mockedGetReadiness.mockResolvedValue({
      status: "success",
      message: "Expense Management API is ready",
      checks: {
        database: "up",
        redis: "up",
      },
    });

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByText("Expense Management API is running"),
    ).toBeInTheDocument();
  });

  it("shows dependency failures when the API is up but not ready", async () => {
    mockedGetLiveness.mockResolvedValue({
      status: "success",
      message: "Expense Management API is running",
    });
    mockedGetReadiness.mockResolvedValue({
      status: "error",
      message: "Expense Management API is not ready",
      checks: {
        database: "up",
        redis: "down",
      },
    });

    renderPage();

    expect(
      await screen.findByText("Expense Management API is not ready"),
    ).toBeInTheDocument();
    expect(await screen.findByText("Down")).toBeInTheDocument();
  });
});
