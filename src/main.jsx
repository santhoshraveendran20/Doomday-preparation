import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./fonts.js";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { store } from "./Components/redux/store/store.jsx";
import { ThemeProvider } from "./Themecontext.jsx";
import queryClient from "./Components/Tanstack/queryClient.jsx";
import { QueryClientProvider } from "@tanstack/react-query";
import { WatchProgressProvider } from "./Components/common/WatchProgress.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <ThemeProvider>
          <WatchProgressProvider>
            <App />
          </WatchProgressProvider>
        </ThemeProvider>
      </Provider>
    </QueryClientProvider>
  </StrictMode>,
);
