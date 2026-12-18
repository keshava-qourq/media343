import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import Screen from "./PostDetail";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

function me(handle: string) {
  return {
    id: crypto.randomUUID(),
    email: "someone@example.com",
    role: "member",
    handle,
    displayName: "Someone",
    bio: "",
    avatarStorageKey: null,
    avatarUrl: null,
  };
}

describe("PostDetail - editing a post", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
  });

  it("[AC-023] lets the author edit the text and save it, marked as edited everywhere it appears", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: me("leila.builds"),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();

    const editButton = await screen.findByRole("button", { name: /Edit/ });
    await user.click(editButton);

    const textarea = await screen.findByLabelText("Post text");
    await user.clear(textarea);
    await user.type(textarea, "Updated: the pump now logs every outage too.");

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("Updated: the pump now logs every outage too."),
    ).toBeInTheDocument();
    expect(screen.getByText("Edited")).toBeInTheDocument();
    expect(
      await screen.findByText("Post updated. It shows as edited wherever it appears."),
    ).toBeInTheDocument();
  });

  it("[AC-023] rejects an edit over the same character limit as creation", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: me("leila.builds"),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();

    await user.click(await screen.findByRole("button", { name: /Edit/ }));
    const textarea = await screen.findByLabelText("Post text");
    await user.clear(textarea);
    await user.type(textarea, "x".repeat(281));

    expect(
      await screen.findByText("1 characters over the 280 limit. Trim it to post."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("[AC-024] shows no edit option when viewing a post authored by someone else", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: me("nadia.reyes"),
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();

    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/me"));
    expect(screen.queryByRole("button", { name: /Edit/ })).not.toBeInTheDocument();
  });
});

describe("PostDetail - deleting a post", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
  });

  it("[AC-025] lets the author delete the post after confirming, removing it along with its likes and reposts", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: me("leila.builds"),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();

    const article = await screen.findByRole("article", { name: "Post by Leila Okonkwo" });
    await user.click(within(article).getByRole("button", { name: "Delete" }));

    expect(await screen.findByText("Delete this post?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete post" }));

    expect(await screen.findByText("Post deleted")).toBeInTheDocument();
    expect(
      screen.getByText(
        "It is off your profile, out of every feed and out of search, along with its 142 likes and 18 reposts. The replies went with it.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-026] shows no delete option when viewing a post authored by someone else", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: me("nadia.reyes"),
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();

    const article = await screen.findByRole("article", { name: "Post by Leila Okonkwo" });
    await waitFor(() => expect(api.GET).toHaveBeenCalledWith("/me"));
    expect(within(article).queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});
