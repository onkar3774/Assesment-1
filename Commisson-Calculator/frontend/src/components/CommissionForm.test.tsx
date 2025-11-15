// frontend/src/components/CommissionForm.test.tsx
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, test, expect, vi } from "vitest";
import { CommissionForm } from "./CommissionForm";

// Mock response used by the test
const mockResponse = {
  avalpha: { local: 200, foreign: 350, total: 550 },
  competitor: { local: 20, foreign: 75.5, total: 95.5 },
  localSalesCount: 10,
  foreignSalesCount: 10,
  averageSaleAmount: 100,
};

beforeEach(() => {
  // Use vi.stubGlobal which is recommended in Vitest v4
  // Stub global.fetch to return the mocked JSON response
  vi.stubGlobal("fetch", vi.fn(async () => ({
    ok: true,
    json: async () => mockResponse,
  })));
});

afterEach(() => {
  // Restore global stubs/mocks
  vi.restoreAllMocks();
});

test("renders form and shows results after calculate", async () => {
  render(<CommissionForm />);

  // Grab inputs and button
  const localInput = screen.getByLabelText(/Local sales count/i);
  const foreignInput = screen.getByLabelText(/Foreign sales count/i);
  const avgInput = screen.getByLabelText(/Average sale amount/i);
  const button = screen.getByRole("button", { name: /calculate/i });

  // Type values (userEvent returns promises — await them)
  await userEvent.type(localInput, "10");
  await userEvent.type(foreignInput, "10");
  await userEvent.type(avgInput, "100");

  // Click calculate
  await userEvent.click(button);

  // Wait for the results section to appear
  await waitFor(() => {
    expect(screen.getByText(/Avalpha Commission/i)).toBeInTheDocument();
  });

  // Check numeric pieces of the results are visible
  // We search for the important numbers, not exact currency strings
  expect(screen.getByText(/550/)).toBeInTheDocument();
  expect(screen.getByText(/95.5/)).toBeInTheDocument();

  // Also ensure fetch was called with expected body shape
  expect((globalThis.fetch as unknown as vi.Mock).mock.calls.length).toBeGreaterThanOrEqual(1);
  const lastCall = (globalThis.fetch as unknown as vi.Mock).mock.calls.slice(-1)[0];
  const fetchBodyRaw = lastCall?.[1]?.body;
  if (fetchBodyRaw) {
    const payload = JSON.parse(fetchBodyRaw);
    expect(payload.localSalesCount).toBe(10);
    expect(payload.foreignSalesCount).toBe(10);
    expect(payload.averageSaleAmount).toBe(100);
  }
});
