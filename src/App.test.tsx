// @vitest-environment jsdom
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App.tsx";

beforeEach(() => {
  localStorage.clear();
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Insight Desk mounted workflow", () => {
  it("filters pending evidence, validates a revision, and restores the review after remount", async () => {
    const user = userEvent.setup();
    const session = render(<App />);
    const inbox = screen.getByRole("region", { name: "Review inbox" });
    await user.click(within(inbox).getByRole("button", { name: "Pending" }));
    expect(
      within(inbox).getAllByRole("button", { name: /^Review / }),
    ).toHaveLength(3);
    await user.type(
      within(inbox).getByRole("textbox", { name: "Search documents" }),
      "D-1083",
    );
    expect(
      within(inbox).getAllByRole("button", { name: /^Review / }),
    ).toHaveLength(1);
    await user.click(
      within(inbox).getByRole("button", {
        name: "Review Packaging specification",
      }),
    );
    const review = screen.getByRole("region", { name: "Document review" });
    await user.click(
      within(review).getByRole("button", { name: "Request revision" }),
    );
    expect(within(review).getByRole("alert").textContent).toContain(
      "Add a revision reason.",
    );
    await user.type(
      within(review).getByRole("textbox", { name: /Review note/ }),
      "Confirm the unit of measurement.",
    );
    await user.click(
      within(review).getByRole("button", { name: "Request revision" }),
    );
    expect(within(review).getByRole("status").textContent).toContain(
      "Review saved. Needs revision.",
    );
    expect(within(inbox).getByText("No matching documents")).toBeTruthy();
    expect(
      within(review).getByText("Confirm the unit of measurement."),
    ).toBeTruthy();

    session.unmount();
    render(<App />);
    const restoredInbox = screen.getByRole("region", { name: "Review inbox" });
    await user.click(
      within(restoredInbox).getByRole("button", { name: "Needs revision" }),
    );
    await user.click(
      within(restoredInbox).getByRole("button", {
        name: "Review Packaging specification",
      }),
    );
    const restoredReview = screen.getByRole("region", {
      name: "Document review",
    });
    expect(
      within(restoredReview).getByText("Confirm the unit of measurement."),
    ).toBeTruthy();
    expect(
      within(restoredReview).queryByText(
        "This document is outside the current filter. Your review stays open.",
        { exact: false },
      ),
    ).toBeFalsy();
  });
});
