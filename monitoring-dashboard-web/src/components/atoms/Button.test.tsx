import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("defaults to type button", () => {
    render(<Button>Click</Button>);
    expect(screen.getByRole("button", { name: "Click" })).toHaveAttribute("type", "button");
  });

  it("forwards type submit for form submission", () => {
    render(<Button type="submit">Send</Button>);
    expect(screen.getByRole("button", { name: "Send" })).toHaveAttribute("type", "submit");
  });

  it("merges custom className for responsive layout tweaks", () => {
    render(<Button className="w-full sm:w-auto">Wide</Button>);
    expect(screen.getByRole("button", { name: "Wide" })).toHaveClass("w-full", "sm:w-auto");
  });
});
