import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn().mockResolvedValue({ data: undefined, error: undefined }) },
}));

import Screen from "./Home";

function renderScreen() {
  render(
    <MemoryRouter initialEntries={["/home"]}>
      <Screen />
    </MemoryRouter>,
  );
}

function composer() {
  return screen.getByLabelText(/Post as @hvogel/i);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Home screen composer", () => {
  it("[AC-020] publishes a post within the character limit and shows it at the top of the feed", () => {
    renderScreen();

    fireEvent.change(composer(), {
      target: { value: "Fresh batch of oat bread, best crumb yet." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    expect(
      screen.getByText("Posted. It is at the top of your feed.", { exact: false }),
    ).toBeInTheDocument();

    const posts = screen.getAllByText(/Fresh batch of oat bread, best crumb yet\./);
    expect(posts.length).toBeGreaterThan(0);
    // The new post carries my authorship and a "just now" timestamp.
    expect(screen.getAllByRole("button", { name: "Hannah Vogel" }).length).toBeGreaterThan(0);
    expect(screen.getByText("Just now")).toBeInTheDocument();
  });

  it("[AC-022] rejects publishing with empty text and no image", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    expect(
      screen.getByText("Write something or attach an image before posting."),
    ).toBeInTheDocument();
  });

  it("[AC-022] rejects publishing when the text exceeds the character limit", () => {
    renderScreen();

    fireEvent.change(composer(), { target: { value: "x".repeat(281) } });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    expect(
      screen.getByText("Your post is 1 characters over the 280 limit. Trim it to post."),
    ).toBeInTheDocument();
  });

  it("[AC-022] rejects a disallowed image type and video is not offered", () => {
    renderScreen();

    const input = screen.getByLabelText("Attach image") as HTMLInputElement;
    expect(input.accept).toBe("image/png,image/jpeg,image/webp");

    const file = new File(["clip-bytes"], "clip.mp4", { type: "video/mp4" });
    fireEvent.change(input, { target: { files: [file] } });

    expect(screen.getByText("Images must be a PNG, JPEG or WebP file.")).toBeInTheDocument();
  });

  it("[AC-022] rejects an oversized image", () => {
    renderScreen();

    const input = screen.getByLabelText("Attach image") as HTMLInputElement;
    const bigContent = new Uint8Array(5 * 1024 * 1024 + 1);
    const file = new File([bigContent], "huge.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [file] } });

    expect(screen.getByText("Images must be at most 5MB. Trim it to post.")).toBeInTheDocument();
  });

  it("[AC-027] renders a hashtag in post text as a link to its hashtag page", () => {
    renderScreen();

    const link = screen.getByRole("link", { name: "#ceramics" });
    expect(link).toHaveAttribute("href", "/hashtag/ceramics");
  });

  it("[AC-027] links a freshly published hashtag to its hashtag page too", () => {
    renderScreen();

    fireEvent.change(composer(), {
      target: { value: "Trying a new glaze recipe this week. #glazenotes" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    const link = screen.getByRole("link", { name: "#glazenotes" });
    expect(link).toHaveAttribute("href", "/hashtag/glazenotes");
  });

  it("[AC-031] shows followed accounts' posts and reposts newest first with no re-ranking", () => {
    renderScreen();

    const region = screen.getByRole("region", { name: "Posts from accounts you follow" });
    const text = region.textContent || "";
    // p9 (tlind, newest) must precede p8 (naomiok) which must precede p6 (meilin), matching
    // the strict reverse-chronological order of the feed, unchanged by any ranking.
    const i9 = text.indexOf("Third attempt at the glaze");
    const i8 = text.indexOf("Shipped the offline cache today");
    const i6 = text.indexOf("Sourdough log, week 11");
    expect(i9).toBeGreaterThan(-1);
    expect(i8).toBeGreaterThan(i9);
    expect(i6).toBeGreaterThan(i8);
  });

  it("[AC-032] shows an empty-state prompt to explore and follow when I follow no one with posts", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    ["Unfollow @tlind", "Unfollow @naomiok", "Unfollow @priyar", "Unfollow @meilin"].forEach(
      (label) => fireEvent.click(screen.getByRole("button", { name: label })),
    );

    fireEvent.click(screen.getByRole("button", { name: "Following" }));

    expect(screen.getByText("Your feed is waiting on people")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Follow a few accounts and their posts arrive here, newest first. Nothing is ranked or promoted.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Find people to follow" })).toBeInTheDocument();
  });

  it("[AC-033] excludes posts and reposts from a blocked/blocking account from my home feed", () => {
    renderScreen();

    // danw is followed, but a block relationship exists both ways (AC-033): neither their
    // own post nor their repost of someone I do follow should reach my feed (NFR-006).
    expect(screen.queryByText(/Cold swim at Brighton beach/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Six hours on the Kyoto to Kanazawa line/)).not.toBeInTheDocument();

    // Posts from other followed accounts still show.
    expect(screen.getByText(/Third attempt at the glaze/)).toBeInTheDocument();
  });

  it("[AC-029] following a suggested account brings their future posts into my home feed", async () => {
    renderScreen();

    expect(screen.queryByText(/Rebuilt the rear wheel on the commuter/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    fireEvent.click(screen.getByRole("button", { name: "Follow Jonas Brandt" }));

    expect(
      await screen.findByText("Following @jbrandt. New posts will land in your feed.", {
        exact: false,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Following" }));

    expect(screen.getByText(/Rebuilt the rear wheel on the commuter/)).toBeInTheDocument();
  });

  it("[AC-030] unfollowing an account removes their posts from my home feed", async () => {
    renderScreen();

    expect(screen.getByText(/Third attempt at the glaze/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    fireEvent.click(screen.getByRole("button", { name: "Unfollow @tlind" }));

    expect(
      await screen.findByText("Unfollowed @tlind. Their posts have left your feed.", {
        exact: false,
      }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Following" }));

    expect(screen.queryByText(/Third attempt at the glaze/)).not.toBeInTheDocument();
  });

  it("[AC-021] attaches an allowed image and publishes it displayed with the post", async () => {
    renderScreen();

    const input = screen.getByLabelText("Attach image") as HTMLInputElement;
    const file = new File(["img-bytes"], "harbour-frost.jpg", { type: "image/jpeg" });
    fireEvent.change(input, { target: { files: [file] } });

    await screen.findByText("harbour-frost.jpg", { exact: false });

    fireEvent.change(composer(), { target: { value: "Frost on the harbour this morning." } });
    fireEvent.click(screen.getByRole("button", { name: "Post" }));

    expect(
      screen.getByText("Posted. It is at the top of your feed.", { exact: false }),
    ).toBeInTheDocument();

    const img = await screen.findByAltText("Image attached by @hvogel, stored in Amazon S3.");
    expect(img).toBeInTheDocument();
    expect((img as HTMLImageElement).src).toContain("data:");
  });

  it("[AC-034] explore shows recent public posts independent of who I follow", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));

    expect(screen.getByText("Recent public posts")).toBeInTheDocument();
    expect(
      screen.getByText("Everyone on Media343, newest first, whether you follow them or not."),
    ).toBeInTheDocument();
    // jbrandt is not among the accounts I follow, yet their public post still shows here.
    expect(screen.getByText(/Rebuilt the rear wheel on the commuter/)).toBeInTheDocument();
  });

  it("[AC-035] searching shows a matching post by hashtag, actionable from the results", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    fireEvent.change(screen.getByLabelText("Search posts, hashtags and people"), {
      target: { value: "kilnlife" },
    });

    expect(screen.getByText(/kiln finally agreed/)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Like post by Tomas Lindqvist/ }),
    ).toBeInTheDocument();
  });

  it("[AC-035] searching shows a matching person by handle, actionable from the results", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    fireEvent.change(screen.getByLabelText("Search posts, hashtags and people"), {
      target: { value: "efischer" },
    });

    expect(screen.getByText("Elena Fischer")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Follow Elena Fischer" })).toBeInTheDocument();
  });

  it("[AC-037] liking a post increases its like count and records my like", () => {
    renderScreen();

    const likeButton = screen.getByRole("button", { name: "Like post by Tomas Lindqvist" });
    expect(screen.getByText("Like 42")).toBeInTheDocument();

    fireEvent.click(likeButton);

    expect(screen.getByText("Liked 43")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Remove your like from post by Tomas Lindqvist" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("[AC-038] removing my like decreases the like count and removes my like", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Like post by Tomas Lindqvist" }));
    expect(screen.getByText("Liked 43")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Remove your like from post by Tomas Lindqvist" }),
    );

    expect(screen.getByText("Like 42")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Like post by Tomas Lindqvist" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("[AC-036] shows a clear no-results message when my search matches nothing", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Explore" }));
    fireEvent.change(screen.getByLabelText("Search posts, hashtags and people"), {
      target: { value: "zzzznotfound" },
    });

    expect(screen.getByText('Nothing matches "zzzznotfound"')).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear search" })).toBeInTheDocument();
  });
});
