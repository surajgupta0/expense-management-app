import { createBrowserRouter } from "react-router-dom";
import { HealthStatusPage } from "@/pages/HealthStatusPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <HealthStatusPage />,
  },
]);
