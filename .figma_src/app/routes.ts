import { createBrowserRouter } from "react-router";
import Layout from "./components/layout";
import PredictPage from "./pages/predict";
import ResultsPage from "./pages/results";
import InsightsPage from "./pages/insights";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: PredictPage },
      { path: "predict", Component: PredictPage },
      { path: "results", Component: ResultsPage },
      { path: "insights", Component: InsightsPage },
      { path: "batch", Component: PredictPage },
      { path: "models", Component: PredictPage },
    ],
  },
]);
