import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import Screen from "./Profile";

vi.mock("@/api/client", () => ({
  api: { GET: vi.fn(), PUT: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

async function goToMyProfile(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Your profile" }));
}

async function goToEditTab(user: ReturnType<typeof userEvent.setup>) {
  const buttons = screen.getAllByRole("button", { name: "Edit profile" });
  await user.click(buttons[buttons.length - 1]);
}

function profile(overrides: Record<string, unknown> = {}) {
  return {
    id: crypto.randomUUID(),
    email: "miranda@example.com",
    role: "member",
    handle: "mirandaokafor",
    displayName: "Miranda Okafor",
    bio: "Product writer in Bristol.",
    avatarStorageKey: null,
    avatarUrl: null,
    ...overrides,
  };
}

describe("Profile - editing my profile", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PUT).mockReset();
  });

  it("[AC-015] loads the signed-in user's own profile through GET /me", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);

    expect(api.GET).toHaveBeenCalledWith("/me");
    await goToEditTab(user);

    expect(await screen.findByLabelText("@handle")).toHaveValue("mirandaokafor");
    expect(screen.getByLabelText("Display name")).toHaveValue("Miranda Okafor");
    expect(screen.getByLabelText("Bio")).toHaveValue("Product writer in Bristol.");
  });

  it("[AC-015] shows an error and a retry when the profile fails to load", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: undefined,
      error: { detail: "nope" },
      response: { status: 500 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);
    await goToEditTab(user);

    expect(
      await screen.findByText("We could not load your profile. Try again."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("[AC-015] saves display name and bio and shows the server's updated profile", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);
    vi.mocked(api.PUT).mockResolvedValue({
      data: profile({ displayName: "Miranda O.", bio: "Edited bio." }),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);
    await goToEditTab(user);

    const name = await screen.findByLabelText("Display name");
    await user.clear(name);
    await user.type(name, "Miranda O.");
    const bio = screen.getByLabelText("Bio");
    await user.clear(bio);
    await user.type(bio, "Edited bio.");

    await user.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => {
      expect(api.PUT).toHaveBeenCalledWith(
        "/me",
        expect.objectContaining({ body: expect.any(FormData) }),
      );
    });

    expect(
      await screen.findByText(
        "@mirandaokafor is updated. Anyone opening your profile sees it now.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-016] rejects a handle with disallowed characters before calling the API", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);
    await goToEditTab(user);

    const handle = await screen.findByLabelText("@handle");
    await user.clear(handle);
    await user.type(handle, "no spaces!");
    await user.click(screen.getByRole("button", { name: "Save profile" }));

    expect(
      await screen.findByText("Handles use letters, numbers and underscores, 3 to 15 characters."),
    ).toBeInTheDocument();
    expect(api.PUT).not.toHaveBeenCalled();
  });

  it("[AC-016] shows the server's unavailable-handle message when the handle is taken", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);
    vi.mocked(api.PUT).mockResolvedValue({
      data: undefined,
      error: { detail: "@taken is already taken." },
      response: { status: 409 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);
    await goToEditTab(user);

    const handle = await screen.findByLabelText("@handle");
    await user.clear(handle);
    await user.type(handle, "taken");
    await user.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByText("@taken is already taken.")).toBeInTheDocument();
  });

  it("[AC-017] uploads the chosen avatar and displays the image at the URL the server returns", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);
    vi.mocked(api.PUT).mockResolvedValue({
      data: profile({
        avatarStorageKey: "avatars/mirandaokafor.jpg",
        avatarUrl: "https://cdn.example.com/avatars/mirandaokafor.jpg",
      }),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);
    await goToEditTab(user);

    const fileInput = await screen.findByLabelText("Avatar file");
    const file = new File(["img-bytes"], "me.jpg", { type: "image/jpeg" });
    await user.upload(fileInput, file);

    expect(
      await screen.findByText("me.jpg is ready. It uploads to Amazon S3 when you save."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save profile" }));

    await waitFor(() => {
      expect(api.PUT).toHaveBeenCalled();
    });

    const images = await screen.findAllByAltText("Miranda Okafor");
    expect(
      images.some(
        (img) => img.getAttribute("src") === "https://cdn.example.com/avatars/mirandaokafor.jpg",
      ),
    ).toBe(true);
  });
});

describe("Profile - editing my own posts", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PUT).mockReset();
  });

  it("[AC-023] lets me edit one of my own posts and marks it edited", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);

    const original = await screen.findByText(/Shipped the handle rename flow this morning/);
    expect(original).toBeInTheDocument();

    const editButtons = screen.getAllByRole("button", { name: "Edit" });
    await user.click(editButtons[0]);

    const textarea = await screen.findByLabelText("Edit your post");
    await user.clear(textarea);
    await user.type(textarea, "Shipped the handle rename flow, with a fix for the edge case.");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("Shipped the handle rename flow, with a fix for the edge case."),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Edited").length).toBeGreaterThan(0);
  });

  it("[AC-023] rejects an edit over the same 280 character limit as creation", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);

    const editButtons = await screen.findAllByRole("button", { name: "Edit" });
    await user.click(editButtons[0]);

    const textarea = await screen.findByLabelText("Edit your post");
    await user.clear(textarea);
    await user.type(textarea, "x".repeat(281));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("That is 281 characters. Trim it to 280 or fewer."),
    ).toBeInTheDocument();
  });

  it("[AC-024] offers no edit option on a post authored by someone else", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();

    await screen.findByText(/Repainted the Line 11 night map/);
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("[AC-025] deletes one of my own posts after confirming, removing it from my profile feed", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    const user = userEvent.setup();
    renderScreen();
    await goToMyProfile(user);

    const target = await screen.findByText(/Shipped the handle rename flow this morning/);
    expect(target).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    await user.click(deleteButtons[0]);

    expect(
      await screen.findByText(
        "Delete this post? It goes from your profile, every feed and search, along with its likes and reposts.",
      ),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete post" }));

    expect(
      screen.queryByText(/Shipped the handle rename flow this morning/),
    ).not.toBeInTheDocument();
  });

  it("[AC-026] offers no delete option on a post authored by someone else", async () => {
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);

    renderScreen();

    await screen.findByText(/Repainted the Line 11 night map/);
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});

describe("Profile - viewing another user's public profile", () => {
  beforeEach(() => {
    vi.mocked(api.GET).mockReset();
    vi.mocked(api.PUT).mockReset();
    vi.mocked(api.GET).mockResolvedValue({
      data: profile(),
      error: undefined,
      response: { status: 200 },
    } as never);
  });

  it("[AC-018] shows the handle, display name, bio, avatar, follower/following counts and posts newest first", async () => {
    renderScreen();

    expect(await screen.findByRole("heading", { name: "Lena Kraus" })).toBeInTheDocument();
    expect(screen.getByText("@lenakraus")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Transit maps, platform signage and far too much filter coffee. Drawing the Leipzig night network one line at a time.",
      ),
    ).toBeInTheDocument();
    expect(screen.getAllByText("LK").length).toBeGreaterThan(0);
    expect(screen.getByText("1,284")).toBeInTheDocument();
    expect(screen.getByText("followers")).toBeInTheDocument();
    expect(screen.getByText("312")).toBeInTheDocument();
    expect(screen.getByText("following")).toBeInTheDocument();

    const newest = await screen.findByText(/Repainted the Line 11 night map/);
    const oldest = screen.getByText(/Snow on the tracks, trams running anyway/);
    expect(newest.compareDocumentPosition(oldest) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("[AC-019] hides their posts and interactions once blocked, in line with the blocking rules", async () => {
    const user = userEvent.setup();
    renderScreen();

    await screen.findByText(/Repainted the Line 11 night map/);

    await user.click(screen.getByRole("button", { name: /More/ }));
    await user.click(screen.getByRole("button", { name: "Block @lenakraus" }));
    await user.click(screen.getByRole("button", { name: "Block @lenakraus" }));

    expect(await screen.findByText("You blocked @lenakraus")).toBeInTheDocument();
    expect(screen.queryByText(/Repainted the Line 11 night map/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Follow" })).toBeDisabled();
  });
});
