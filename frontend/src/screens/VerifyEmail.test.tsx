import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import Screen from "./VerifyEmail";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn() },
}));

function renderScreen(query: string) {
  return render(
    <MemoryRouter initialEntries={[`/verify-email${query}`]}>
      <Routes>
        <Route path="/verify-email" element={<Screen />} />
        <Route path="/sign-in" element={<div>Sign in screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("VerifyEmail", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-007] marks the account verified and offers to sign in for a valid, unexpired link", async () => {
    vi.mocked(api.POST).mockResolvedValue({
      data: { email: "verified@example.com" },
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen("?token=good-token");

    await screen.findByText("Your account is verified. You can sign in and use Media343.");
    expect(api.POST).toHaveBeenCalledWith("/auth/verify-email", {
      body: { token: "good-token" },
    });
    expect(screen.getByTestId("verify-email-sign-in-button")).toBeInTheDocument();
  });

  it("[AC-007] goes to the sign in screen when the user follows the button", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST).mockResolvedValue({
      data: { email: "verified@example.com" },
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen("?token=good-token");

    await screen.findByTestId("verify-email-sign-in-button");
    await user.click(screen.getByTestId("verify-email-sign-in-button"));

    expect(await screen.findByText("Sign in screen")).toBeInTheDocument();
  });

  it("[AC-008] tells the user an expired or already-used link is no longer valid and offers to resend", async () => {
    vi.mocked(api.POST).mockResolvedValueOnce({
      data: undefined,
      error: { detail: "That verification link is no longer valid." },
      response: { status: 410 },
    } as never);

    renderScreen("?token=stale-token");

    expect(
      await screen.findByText("That verification link is no longer valid."),
    ).toBeInTheDocument();
    expect(screen.getByTestId("resend-verification-button")).toBeInTheDocument();
  });

  it("[AC-008] resends a new verification email when asked", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST)
      .mockResolvedValueOnce({
        data: undefined,
        error: { detail: "That verification link is no longer valid." },
        response: { status: 410 },
      } as never)
      .mockResolvedValueOnce({
        data: { email: "resent@example.com" },
        error: undefined,
        response: { status: 200 },
      } as never);

    renderScreen("?token=stale-token");

    await screen.findByTestId("resend-verification-button");
    await user.click(screen.getByTestId("resend-verification-button"));

    expect(api.POST).toHaveBeenLastCalledWith("/auth/resend-verification", {
      body: { token: "stale-token" },
    });
    expect(
      await screen.findByText("We sent a new verification link to resent@example.com."),
    ).toBeInTheDocument();
  });

  it("[AC-008] shows a server error message when resending fails", async () => {
    const user = userEvent.setup();
    vi.mocked(api.POST)
      .mockResolvedValueOnce({
        data: undefined,
        error: { detail: "That verification link is no longer valid." },
        response: { status: 410 },
      } as never)
      .mockResolvedValueOnce({
        data: undefined,
        error: { detail: "Too many attempts. Try again later." },
        response: { status: 429 },
      } as never);

    renderScreen("?token=stale-token");

    await screen.findByTestId("resend-verification-button");
    await user.click(screen.getByTestId("resend-verification-button"));

    expect(await screen.findByText("Too many attempts. Try again later.")).toBeInTheDocument();
  });
});
