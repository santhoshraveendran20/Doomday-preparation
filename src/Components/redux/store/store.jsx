import { configureStore } from "@reduxjs/toolkit";
import sidebarReducer from "../features/SidebarSlice";

// No login in this app, so only the sidebar slice is needed.
export const store = configureStore({
  reducer: {
    sidebar: sidebarReducer,
  },
});
