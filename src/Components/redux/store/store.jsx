import { configureStore } from "@reduxjs/toolkit";
import sidebarReducer from "../features/SidebarSlice";

// Login state lives in Components/Auth/AuthContext.jsx (front-end only).
export const store = configureStore({
  reducer: {
    sidebar: sidebarReducer,
  },
});
