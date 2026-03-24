import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider } from "@/context/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { setMatchMedia } from "@/test/matchMedia";
import { AppShellTemplate } from "./AppShellTemplate";

function renderShell() {
  return render(
    <MemoryRouter initialEntries={["/app/dashboards"]}>
      <QueryProvider>
        <AuthProvider>
          <AppShellTemplate title="Boards" subtitle="Sub">
            <p>Main content</p>
          </AppShellTemplate>
        </AuthProvider>
      </QueryProvider>
    </MemoryRouter>
  );
}

describe("AppShellTemplate", () => {
  beforeEach(() => {
    localStorage.setItem("flexmonitor_token", "t");
    localStorage.setItem("flexmonitor_user", "demo");
  });

  it("does not show the mobile menu control on desktop", () => {
    setMatchMedia("(min-width: 768px)", true);
    renderShell();
    expect(screen.queryByRole("button", { name: /open navigation menu/i })).not.toBeInTheDocument();
  });

  it("opens the mobile drawer and exposes navigation links", async () => {
    const user = userEvent.setup();
    setMatchMedia("(min-width: 768px)", false);
    renderShell();

    expect(screen.queryByRole("link", { name: /all dashboards/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /open navigation menu/i }));

    expect(await screen.findByRole("link", { name: /all dashboards/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /data sources/i })).toBeInTheDocument();
  });

  it("closes the drawer when the backdrop is pressed", async () => {
    const user = userEvent.setup();
    setMatchMedia("(min-width: 768px)", false);
    renderShell();

    await user.click(screen.getByRole("button", { name: /open navigation menu/i }));
    await screen.findByRole("link", { name: /all dashboards/i });

    await user.click(screen.getByRole("button", { name: /close navigation menu/i }));

    expect(screen.queryByRole("link", { name: /all dashboards/i })).not.toBeInTheDocument();
  });
});
