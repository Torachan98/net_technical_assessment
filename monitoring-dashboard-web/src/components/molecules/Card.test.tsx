import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Card, CardBody, CardHeader } from "./Card";

describe("Card", () => {
  it("CardHeader truncates long titles", () => {
    const long = "A".repeat(200);
    render(
      <Card>
        <CardHeader title={long} subtitle="Sub" />
        <CardBody>Body</CardBody>
      </Card>
    );
    const heading = screen.getByRole("heading", { level: 3 });
    expect(heading).toHaveClass("truncate");
    expect(screen.getByText("Body")).toBeInTheDocument();
  });
});
