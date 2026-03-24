import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as dashboardsApi from "@/api/dashboardsApi";
import { AuthProvider } from "@/context/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { setMatchMedia } from "@/test/matchMedia";
import { DashboardListPage } from "./DashboardListPage";

vi.mock("@/api/dashboardsApi");

function renderDashboardList() {
  return render(
    <MemoryRouter initialEntries={["/app/dashboards"]}>
      <QueryProvider>
        <AuthProvider>
          <DashboardListPage />
        </AuthProvider>
      </QueryProvider>
    </MemoryRouter>
  );
}

describe("DashboardListPage", () => {
  beforeEach(() => {
    localStorage.setItem("flexmonitor_token", "t");
    localStorage.setItem("flexmonitor_user", "demo");
    vi.mocked(dashboardsApi.fetchDashboards).mockReset();
    vi.mocked(dashboardsApi.createDashboard).mockReset();
    vi.mocked(dashboardsApi.renameDashboard).mockReset();
    vi.mocked(dashboardsApi.deleteDashboard).mockReset();
    setMatchMedia("(min-width: 768px)", true);
  });

  it("shows dashboard actions menu without hovering", async () => {
    vi.mocked(dashboardsApi.fetchDashboards).mockResolvedValue([
      {
        id: "d1",
        name: "Prod",
        updatedAt: new Date().toISOString(),
        widgetCount: 2,
      },
    ]);

    renderDashboardList();

    const menuBtn = await screen.findByRole("button", { name: /dashboard actions/i });
    expect(menuBtn).toBeVisible();
  });

  it("opens actions menu with Rename and Delete", async () => {
    const user = userEvent.setup();
    vi.mocked(dashboardsApi.fetchDashboards).mockResolvedValue([
      {
        id: "d1",
        name: "Prod",
        updatedAt: new Date().toISOString(),
        widgetCount: 1,
      },
    ]);

    renderDashboardList();

    await user.click(await screen.findByRole("button", { name: /dashboard actions/i }));

    expect(screen.getByRole("menuitem", { name: /^rename$/i })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /^delete$/i })).toBeInTheDocument();
  });

  it("closes menu on Escape", async () => {
    const user = userEvent.setup();
    vi.mocked(dashboardsApi.fetchDashboards).mockResolvedValue([
      {
        id: "d1",
        name: "Prod",
        updatedAt: new Date().toISOString(),
        widgetCount: 0,
      },
    ]);

    renderDashboardList();

    await user.click(await screen.findByRole("button", { name: /dashboard actions/i }));
    expect(screen.getByRole("menuitem", { name: /^rename$/i })).toBeInTheDocument();

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("menuitem", { name: /^rename$/i })).not.toBeInTheDocument();
    });
  });
});
