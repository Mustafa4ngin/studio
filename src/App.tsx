import { useEffect, useState, type ReactNode } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { Skeleton } from "./components/Empty";
import { ClientPage } from "./pages/ClientPage";
import { Clients } from "./pages/Clients";
import { Dashboard } from "./pages/Dashboard";
import { InvoicePage } from "./pages/InvoicePage";
import { Invoices } from "./pages/Invoices";
import { ProjectPage } from "./pages/ProjectPage";
import { Projects } from "./pages/Projects";
import { useStudio } from "./store";
import { ThemeProvider } from "./theme";

function Boot({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(() => useStudio.persist.hasHydrated());

  useEffect(() => {
    const unsub = useStudio.persist.onFinishHydration(() => setReady(true));
    if (useStudio.persist.hasHydrated()) setReady(true);
    return unsub;
  }, []);

  if (!ready) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-6 py-16">
        <Skeleton className="h-8 w-40" />
        <div className="grid gap-3 sm:grid-cols-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <Boot>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<Dashboard />} />
            <Route path="clients" element={<Clients />} />
            <Route path="clients/:id" element={<ClientPage />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectPage />} />
            <Route path="invoices" element={<Invoices />} />
            <Route path="invoices/:id" element={<InvoicePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      </Boot>
    </ThemeProvider>
  );
}
