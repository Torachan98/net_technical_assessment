import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "@/api/authApi";
import { ApiError } from "@/api/client";
import { AuthProvider } from "@/context/AuthProvider";
import { QueryProvider } from "@/providers/QueryProvider";
import { LoginPage } from "./LoginPage";

vi.mock("@/api/authApi");

function renderLogin(initialPath = "/login") {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <QueryProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/app/dashboards" element={<div>Dashboards home</div>} />
          </Routes>
        </AuthProvider>
      </QueryProvider>
    </MemoryRouter>
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(authApi.loginRequest).mockReset();
  });

  it("Sign in is a submit control and posts credentials", async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.loginRequest).mockResolvedValue({
      token: "t1",
      username: "demo",
      expiresAt: new Date().toISOString(),
    });

    renderLogin();

    await user.type(screen.getByLabelText(/^username$/i), "demo");
    await user.type(screen.getByLabelText(/^password$/i), "Demo123!");

    const signIn = screen.getByRole("button", { name: /^sign in$/i });
    expect(signIn).toHaveAttribute("type", "submit");

    await user.click(signIn);

    await waitFor(() => {
      expect(authApi.loginRequest).toHaveBeenCalledWith("demo", "Demo123!");
    });
    await waitFor(() => {
      expect(screen.getByText("Dashboards home")).toBeInTheDocument();
    });
  });

  it("shows error when credentials are invalid", async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.loginRequest).mockRejectedValue(new ApiError("Unauthorized", 401, null));

    renderLogin();

    await user.type(screen.getByLabelText(/^username$/i), "x");
    await user.type(screen.getByLabelText(/^password$/i), "y");
    await user.click(screen.getByRole("button", { name: /^sign in$/i }));

    await waitFor(() => {
      expect(screen.getByText(/invalid username or password/i)).toBeInTheDocument();
    });
  });

  it("redirects when already authenticated", () => {
    localStorage.setItem("flexmonitor_token", "existing");
    localStorage.setItem("flexmonitor_user", "demo");

    renderLogin("/login");

    expect(screen.getByText("Dashboards home")).toBeInTheDocument();
  });

  it("uses a full-width, responsive card shell", () => {
    renderLogin();
    const card = screen.getByRole("heading", { name: /sign in/i }).closest(".rounded-xl");
    expect(card).not.toBeNull();
    expect(card).toHaveClass("w-full");
  });
});
