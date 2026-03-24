import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";
import { installMatchMediaMock, resetMatchMediaMocks, setMatchMedia } from "./matchMedia";

beforeEach(() => {
  resetMatchMediaMocks();
  installMatchMediaMock();
  setMatchMedia("(min-width: 768px)", true);
});

afterEach(() => {
  cleanup();
});
