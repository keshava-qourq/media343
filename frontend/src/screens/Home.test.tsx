import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import { getSessionToken, setSessionToken } from "@/lib/api";
import Screen from "./Home";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter initialEntries={["/home"]}>
      <Routes>
        <Route path="/home" element={<Screen />} />
        <Route path="/sign-in" element={<div>Sign in screen</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("Home", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
    vi.mocked(api.GET).mockReset();
    setSessionToken(crypto.randomUUID());
  });

  it("[AC-011] ends the session and returns to sign-in when the user signs out", async () => {
    const user = userEvent.setup();
    vi.mocked(api.GET).mockResolvedValue({
      data: { id: "u1", email: "member@example.com", role: "member" },
      error: undefined,
      response: { status: 200 },
    } as never);
    vi.mocked(api.POST).mockResolvedValue({
      data: { revoked: true },
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();

    await screen.findByText("member@example.com", { exact: false });

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    await user.click(screen.getAllByRole("button", { name: "Sign out" })[1]);

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/logout");
    });
    expect(await screen.findByText("Sign in screen")).toBeInTheDocument();
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-012] sends the user back to sign-in when the session has expired", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: undefined,
      error: {},
      response: { status: 401 },
    } as never);

    renderScreen();

    expect(await screen.findByText("Sign in screen")).toBeInTheDocument();
    expect(getSessionToken()).toBeNull();
  });

  it("[AC-020] publishing a post from the composer puts it at the top of the feed with authorship and a timestamp", async () => {
    const user = userEvent.setup();
    vi.mocked(api.GET).mockResolvedValue({
      data: { id: "u1", email: "member@example.com", role: "member" },
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();
    await screen.findByText("member@example.com", { exact: false });

    await user.type(
      screen.getByTestId("post-composer-text"),
      "Freshly fired mugs cooling on the shelf",
    );
    await user.click(screen.getByTestId("post-composer-submit"));

    const feed = await screen.findByRole("region", { name: "Posts from accounts you follow" });
    const firstPost = feed.querySelector("li");
    expect(firstPost).toHaveTextContent("Freshly fired mugs cooling on the shelf");
    expect(firstPost).toHaveTextContent("Hannah Vogel");
    expect(firstPost).toHaveTextContent("Just now");
    expect(await screen.findByText("Posted. It is at the top of your feed.")).toBeInTheDocument();
  });

  it("[AC-022] shows the composer's rejection message instead of adding a post", async () => {
    const user = userEvent.setup();
    vi.mocked(api.GET).mockResolvedValue({
      data: { id: "u1", email: "member@example.com", role: "member" },
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();
    await screen.findByText("member@example.com", { exact: false });

    await user.click(screen.getByTestId("post-composer-submit"));

    expect(
      await screen.findByText("Write something or attach an image before posting."),
    ).toBeInTheDocument();
  });
});
