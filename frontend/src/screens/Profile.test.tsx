import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

const getMock = vi.fn();
vi.mock("@/api/client", () => ({
  api: { GET: (...args: unknown[]) => getMock(...args) },
}));

import Screen from "./Profile";

function renderScreen() {
  render(
    <MemoryRouter initialEntries={["/profile"]}>
      <Screen />
    </MemoryRouter>,
  );
}

async function openMyEditForm() {
  fireEvent.click(screen.getByRole("button", { name: "Your profile" }));
  await waitFor(() => expect(getMock).toHaveBeenCalled());
  fireEvent.click(screen.getAllByRole("button", { name: "Edit profile" })[0]);
}

describe("Profile settings screen", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("[AC-015] loads the signed-in profile from GET /me and pre-fills the edit form", async () => {
    getMock.mockResolvedValue({
      data: {
        handle: "mirandaokafor",
        displayName: "Miranda Okafor",
        bio: "Product writer in Bristol.",
        avatarUrl: "https://cdn.example.com/avatars/miranda.jpg",
      },
      error: undefined,
    });
    renderScreen();

    await openMyEditForm();

    expect(getMock).toHaveBeenCalledWith("/me");
    expect(await screen.findByDisplayValue("mirandaokafor")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Miranda Okafor")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Product writer in Bristol.")).toBeInTheDocument();
  });

  it("[AC-015] saves a display name and bio within the limits and shows the change to anyone viewing the profile", async () => {
    getMock.mockResolvedValue({
      data: { handle: "mirandaokafor", displayName: "Miranda Okafor", bio: "", avatarUrl: null },
      error: undefined,
    });
    renderScreen();

    await openMyEditForm();

    fireEvent.change(screen.getByLabelText("Display name"), {
      target: { value: "Miranda O." },
    });
    fireEvent.change(screen.getByLabelText("Bio"), {
      target: { value: "Writing shorter sentences." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(
      await screen.findByText(
        "@mirandaokafor is updated. Anyone opening your profile sees it now.",
      ),
    ).toBeInTheDocument();

    // Head back to the posts tab: the profile header now reads the saved name.
    fireEvent.click(screen.getByRole("button", { name: "Posts" }));
    expect(screen.getByRole("heading", { name: "Miranda O." })).toBeInTheDocument();
  });

  it("[AC-016] rejects a handle that is already taken with the unavailable message", async () => {
    getMock.mockResolvedValue({
      data: { handle: "mirandaokafor", displayName: "Miranda Okafor", bio: "", avatarUrl: null },
      error: undefined,
    });
    renderScreen();

    await openMyEditForm();

    fireEvent.change(screen.getByLabelText("@handle"), { target: { value: "lena" } });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(screen.getByText("@lena is taken. Try another handle.")).toBeInTheDocument();
  });

  it("[AC-016] rejects a handle with disallowed characters as invalid", async () => {
    getMock.mockResolvedValue({
      data: { handle: "mirandaokafor", displayName: "Miranda Okafor", bio: "", avatarUrl: null },
      error: undefined,
    });
    renderScreen();

    await openMyEditForm();

    fireEvent.change(screen.getByLabelText("@handle"), { target: { value: "no spaces!" } });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(
      screen.getByText("Handles use letters, numbers and underscores, 3 to 15 characters."),
    ).toBeInTheDocument();
  });

  it("[AC-017] uploads an avatar image and displays it as my avatar after saving", async () => {
    getMock.mockResolvedValue({
      data: { handle: "mirandaokafor", displayName: "Miranda Okafor", bio: "", avatarUrl: null },
      error: undefined,
    });
    renderScreen();

    await openMyEditForm();

    const file = new File(["img-bytes"], "me-avatar.jpg", { type: "image/jpeg" });
    const input = screen.getByLabelText("Choose a photo") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    expect(
      await screen.findByText("me-avatar.jpg is ready. It uploads to Amazon S3 when you save."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(
      await screen.findByText(
        "@mirandaokafor is updated, and me-avatar.jpg is stored in Amazon S3 and shown as your avatar.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-015] shows an error when the profile fails to load", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { detail: "nope" } });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Your profile" }));
    fireEvent.click((await screen.findAllByRole("button", { name: "Edit profile" }))[0]);

    expect(
      await screen.findByText("We could not load your profile. Refresh to try again."),
    ).toBeInTheDocument();
  });

  it("[AC-018] shows the handle, display name, bio, follower/following counts and posts newest first", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    expect(screen.getByRole("heading", { name: "Lena Kraus" })).toBeInTheDocument();
    expect(screen.getByText("@lenakraus")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Transit maps, platform signage and far too much filter coffee. Drawing the Leipzig night network one line at a time.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("followers")).toBeInTheDocument();
    expect(screen.getByText("following")).toBeInTheDocument();

    const posts = await screen.findAllByText(/^(14 Dec|13 Dec|12 Dec|11 Dec|10 Dec), /);
    expect(posts.map((n) => n.textContent)).toEqual([
      "14 Dec, 09:12",
      "13 Dec, 18:40",
      "12 Dec, 08:05",
      "11 Dec, 21:33",
      "10 Dec, 07:58",
    ]);
  });

  it("[AC-019] hides posts and interactions once the viewer blocks the profile owner", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "More" }));
    fireEvent.click(screen.getByRole("button", { name: "Block @lenakraus" }));
    fireEvent.click(screen.getByRole("button", { name: "Block @lenakraus" }));

    expect(await screen.findByText("You blocked @lenakraus")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Their posts, replies and likes stay hidden from you, and they cannot follow you or reply to yours.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/09:12/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Follow" })).toBeDisabled();
  });

  it("[AC-019] hides posts and interactions when the profile owner has blocked the viewer", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "View @zaraultra" }));

    expect(await screen.findByText("@zaraultra has blocked you")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Their posts, replies and likes stay hidden from you, and you cannot follow or reply to theirs.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Follow" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "More" })).not.toBeInTheDocument();
    expect(
      screen.getByText("You can't follow, reply to or report @zaraultra: they have blocked you."),
    ).toBeInTheDocument();
  });

  it("[AC-029] following an unblocked user I do not follow adds them to my following and raises their follower count", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    const followersItem = screen.getByText("followers").closest("li");
    expect(followersItem).toHaveTextContent("1,284");

    const followButton = screen.getByRole("button", { name: "Follow" });
    expect(followButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(followButton);

    expect(screen.getByRole("button", { name: "Following" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(followersItem).toHaveTextContent("1,285");
  });

  it("[AC-030] unfollowing a user I already follow removes them from my following and lowers their follower count", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    const followersItem = screen.getByText("followers").closest("li");
    fireEvent.click(screen.getByRole("button", { name: "Follow" }));
    expect(followersItem).toHaveTextContent("1,285");

    fireEvent.click(screen.getByRole("button", { name: "Following" }));

    const followButton = screen.getByRole("button", { name: "Follow" });
    expect(followButton).toHaveAttribute("aria-pressed", "false");
    expect(followersItem).toHaveTextContent("1,284");
  });

  it("[AC-025] deletes my own post after confirming, removing it from my profile", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Your profile" }));
    await screen.findByText(
      "Shipped the handle rename flow this morning. Three people had already taken @miranda. Fair enough.",
    );

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/ });
    fireEvent.click(deleteButtons[0]);

    expect(screen.getByRole("alertdialog", { name: "Confirm delete post" })).toBeInTheDocument();
    expect(
      screen.getByText(
        "Delete this post? It goes from your profile, every feed and search, along with its likes and reposts.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete post" }));

    await waitFor(() =>
      expect(
        screen.queryByText(
          "Shipped the handle rename flow this morning. Three people had already taken @miranda. Fair enough.",
        ),
      ).not.toBeInTheDocument(),
    );
  });

  it("[AC-025] keeps my post when the deletion is cancelled", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Your profile" }));
    await screen.findByText(
      "Shipped the handle rename flow this morning. Three people had already taken @miranda. Fair enough.",
    );

    const deleteButtons = screen.getAllByRole("button", { name: /Delete/ });
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getByRole("button", { name: "Keep post" }));

    expect(
      screen.queryByRole("alertdialog", { name: "Confirm delete post" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(
        "Shipped the handle rename flow this morning. Three people had already taken @miranda. Fair enough.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-037] liking a post increases its like count and records my like", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    const text = await screen.findByText(/Repainted the Line 11 night map/);
    const item = text.closest("li") as HTMLElement;
    const likeButton = within(item).getAllByRole("button")[0];
    expect(likeButton).toHaveTextContent("86");
    expect(likeButton).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(likeButton);

    expect(likeButton).toHaveTextContent("87");
    expect(likeButton).toHaveTextContent("Liked");
    expect(likeButton).toHaveAttribute("aria-pressed", "true");
  });

  it("[AC-038] removing my like decreases the like count and removes my like", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    const text = await screen.findByText(/Platform signage at Leipzig Hbf/);
    const item = text.closest("li") as HTMLElement;
    const likeButton = within(item).getAllByRole("button")[0];
    expect(likeButton).toHaveTextContent("44");
    expect(likeButton).toHaveTextContent("Liked");
    expect(likeButton).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(likeButton);

    expect(likeButton).toHaveTextContent("43");
    expect(likeButton).not.toHaveTextContent("Liked");
    expect(likeButton).toHaveAttribute("aria-pressed", "false");
  });

  it("[AC-026] shows no delete option on posts authored by someone else", async () => {
    getMock.mockResolvedValue({ data: undefined, error: undefined });
    renderScreen();

    await screen.findByText(/Repainted the Line 11 night map/);

    expect(screen.queryByRole("button", { name: /Delete/ })).not.toBeInTheDocument();
  });
});
