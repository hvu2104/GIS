import React from 'react';
import { Refine } from "@refinedev/core";
import dataProvider from "@refinedev/simple-rest";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import routerBindings, { NavigateToResource, UnsavedChangesNotifier } from "@refinedev/react-router";

// Layout & Pages
import Layout from "./components/layout";
import GISPlatform from "./pages/gis-platform";
import Dashboard from "./pages/gis-platform/Dashboard";
import Analysis from "./pages/gis-platform/Analysis";
import History from "./pages/gis-platform/History";

const API_URL = "https://api.fake-rest.refine.dev";

function App() {
  return (
    <BrowserRouter>
      <Refine 
        dataProvider={dataProvider(API_URL)}
        routerProvider={routerBindings}
        resources={[
          {
            name: "dashboard",
            list: "/dashboard",
            meta: { label: "Bảng Điều Khiển" }
          },
          {
            name: "analysis",
            list: "/analysis",
            meta: { label: "Phân Tích Chi Tiết" }
          },
          {
            name: "history",
            list: "/history",
            meta: { label: "Nhật Ký Phân Tích" }
          }
        ]}
      >
        <Routes>
          <Route element={<Layout />}>
            <Route element={<GISPlatform />}>
              <Route index element={<NavigateToResource resource="dashboard" />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/analysis" element={<Analysis />} />
              <Route path="/history" element={<History />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Route>
        </Routes>
        <UnsavedChangesNotifier />
      </Refine>
    </BrowserRouter>
  );
}

export default App;
