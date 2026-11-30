import "bootstrap/dist/css/bootstrap.min.css";
import "react-loading-skeleton/dist/skeleton.css";
import "./App.css";
import { Toaster } from "react-hot-toast";
import { RouterProvider } from "react-router-dom";
import router from "./router";

#Admin
function App() {
  return (
    <div>
      <Toaster
        position="top-center"
        reverseOrder={false}
        gutter={8}
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--surface)",
            color: "var(--text)",
            borderRadius: "var(--radius)",
            maxWidth: "480px",
            minHeight: "52px",
            padding: "10px 14px",
            border: "1px solid var(--border-strong)",
            fontFamily: "var(--font-label)",
            letterSpacing: "0.04em",
          },
        }}
      />
      <RouterProvider router={router} />
    </div>
  );
}

export default App;
