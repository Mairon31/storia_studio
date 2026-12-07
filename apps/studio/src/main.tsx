import React from "react";
import ReactDOM from "react-dom/client";
import "./i18n";
import { syncLanguageFromServer } from "./i18n";
import { App } from "./App";
import { RenderHarness } from "./RenderHarness";
import "./styles/studio.css";

const isRenderRoute =
  window.location.pathname.replace(/\/+$/, "") === "/render" ||
  new URLSearchParams(window.location.search).get("mode") === "render";

if (!isRenderRoute) {
  void syncLanguageFromServer();
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  isRenderRoute ? (
    <RenderHarness />
  ) : (
    <React.StrictMode>
      <App />
    </React.StrictMode>
  ),
);
