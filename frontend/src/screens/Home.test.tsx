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
});
