import { createBrowserRouter } from "react-router-dom";
import { Dashboard } from "./pages/Dashboard";
import { Layout } from "./components/Layout";
import { Settings } from "./pages/Settings";
import { Analytics } from "./pages/Analytics";
import { Experiences } from "./pages/Experiences";
import { Reservations } from "./pages/Reservations";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: "experiences",
        element: <Experiences />,
      },
      {
        path: "reservations",
        element: <Reservations />,
      },
      {
        path: "analytics",
        element: <Analytics />,
      },
      {
        path: "settings",
        element: <Settings />,
      },
    ],
  },
]);
