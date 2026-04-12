// import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/styles/index.css";
import App from "./App";
import { ThemeProvider } from "@/provider/ThemeProvider";
import ToastProvider from "@/provider/ToastProvider";

createRoot(document.getElementById("root")!).render(
  // <StrictMode>
  <ThemeProvider>
    <ToastProvider />
    <App />
  </ThemeProvider>,
  // </StrictMode>,
);
