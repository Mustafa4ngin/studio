import { render, type RenderOptions } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ReactElement, ReactNode } from "react";
import { ThemeProvider } from "../theme";
import { seedWorkspace } from "../seed";
import { defaultProfile } from "../seed";
import { useStudio } from "../store";

export function resetStore() {
  const seed = seedWorkspace();
  useStudio.setState({
    bootstrapped: true,
    profile: defaultProfile,
    ...seed,
  });
}

export function emptyStore() {
  useStudio.setState({
    bootstrapped: true,
    profile: defaultProfile,
    clients: [],
    projects: [],
    invoices: [],
    notes: [],
    activity: [],
  });
}

function Wrap({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <MemoryRouter>{children}</MemoryRouter>
    </ThemeProvider>
  );
}

export function renderApp(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  return render(ui, { wrapper: Wrap, ...options });
}
