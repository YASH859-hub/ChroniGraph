/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Routes, Route } from "react-router-dom";
import { Layout } from "./components/Layout";
import { LandingPage } from "./pages/LandingPage";
import { DashboardPage } from "./pages/DashboardPage";
import { CaseWorkflowPage } from "./pages/CaseWorkflowPage";
import { AnalysisWorkspacePage } from "./pages/AnalysisWorkspacePage";
import { GraphPage } from "./pages/GraphPage";
import { KnowledgeBasePage } from "./pages/KnowledgeBasePage";
import { AboutPage } from "./pages/AboutPage";
import { WellnessPage } from "./pages/WellnessPage";
import { RoutinePage } from "./pages/RoutinePage";
import { TeamPage } from "./pages/TeamPage";
import { DiscoverPage } from "./pages/DiscoverPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route element={<Layout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/cases/new" element={<CaseWorkflowPage />} />
        <Route path="/cases/:id" element={<AnalysisWorkspacePage />} />
        <Route path="/graph/:id" element={<GraphPage />} />
        <Route path="/knowledge" element={<KnowledgeBasePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/wellness" element={<WellnessPage />} />
        <Route path="/routine" element={<RoutinePage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/discover" element={<DiscoverPage />} />
      </Route>
    </Routes>
  );
}
