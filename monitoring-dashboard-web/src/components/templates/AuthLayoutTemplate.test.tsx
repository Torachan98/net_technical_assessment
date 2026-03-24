import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AuthLayoutTemplate } from "./AuthLayoutTemplate";

describe("AuthLayoutTemplate", () => {
  it("renders children inside a constrained, responsive wrapper", () => {
    render(
      <AuthLayoutTemplate>
        <div>Child</div>
      </AuthLayoutTemplate>
    );
    expect(screen.getByText("Child")).toBeInTheDocument();
    const wrapper = screen.getByText("Child").parentElement;
    expect(wrapper).toHaveClass("max-w-md", "min-w-0", "w-full");
  });
});
