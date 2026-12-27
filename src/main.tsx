import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource-variable/familjen-grotesk";
import "@fontsource/caveat/500.css";
import App from "./App";
import { TaalProvider } from "./taal";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><BrowserRouter><TaalProvider><App /></TaalProvider></BrowserRouter></StrictMode>,
);
