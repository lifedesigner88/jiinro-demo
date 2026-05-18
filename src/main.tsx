import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

import "./index.css";
import { demoReportLoader } from "./lib/design-canvas-shared";
import { questionnaireLoader } from "./lib/questionnaire-shared";
import {
  demo0425FullReportLoader,
  demo0425QuestionsLoader,
  demo0425SummaryLoader,
} from "./lib/demo0425-shared";
import { HomePage } from "./pages/home-page";
import { DemoMinimalPage } from "./pages/demo-minimal-page";
import { DemoMinimalQuestionnairePage } from "./pages/demo-questionnaire-page";
import { demoDetailLoader } from "./pages/demo-detail-page";
import { DemoMinimalDetailPage } from "./pages/demo-full-report-page";
import { Demo0425SummaryPage } from "./pages/demo0425-summary-page";
import { Demo0425QuestionsPage } from "./pages/demo0425-questions-page";
import { Demo0425FullReportPage } from "./pages/demo0425-full-report-page";
import { RouteErrorPage } from "./pages/route-error-page";

const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <HomePage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo1",
      loader: questionnaireLoader,
      element: <DemoMinimalQuestionnairePage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo1/summary",
      loader: demoReportLoader,
      element: <DemoMinimalPage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo1/detail",
      loader: demoDetailLoader,
      element: <DemoMinimalDetailPage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo0425",
      loader: demo0425SummaryLoader,
      element: <Demo0425SummaryPage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo0425/questions",
      loader: demo0425QuestionsLoader,
      element: <Demo0425QuestionsPage />,
      errorElement: <RouteErrorPage />,
    },
    {
      path: "/demo0425/full-report",
      loader: demo0425FullReportLoader,
      element: <Demo0425FullReportPage />,
      errorElement: <RouteErrorPage />,
    },
  ],
  {
    basename: import.meta.env.BASE_URL,
  },
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
