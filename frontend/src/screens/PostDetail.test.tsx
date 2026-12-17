import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

import Screen from "./PostDetail";

function renderScreen() {
  render(
    <MemoryRouter initialEntries={["/post-detail"]}>
      <Screen />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PostDetail screen", () => {
  it("[AC-027] renders each hashtag in the post body as a link to its hashtag page", () => {
    renderScreen();

    const article = screen.getByRole("article", { name: "Post by Leila Okonkwo" });
    expect(within(article).getByRole("link", { name: "#gardening" })).toHaveAttribute(
      "href",
      "/hashtag/gardening",
    );
    expect(within(article).getByRole("link", { name: "#arduino" })).toHaveAttribute(
      "href",
      "/hashtag/arduino",
    );
  });

  it("[AC-023] edits the post text and marks it as edited after saving within the limits", async () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));

    const textarea = screen.getByLabelText("Post text *");
    fireEvent.change(textarea, {
      target: { value: "Updated: the pump now shuts itself off reliably." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("Post updated. It shows as edited wherever it appears."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Updated: the pump now shuts itself off reliably."),
    ).toBeInTheDocument();
    expect(screen.getByText("Edited")).toBeInTheDocument();
  });

  it("[AC-023] lets the author remove the attached image while saving the edit", async () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Attached image"), {
      target: { value: "Remove the image" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByText("Post updated. It shows as edited wherever it appears.");
    expect(screen.queryByText("greenhouse-wiring.jpg")).not.toBeInTheDocument();
  });

  it("[AC-024] shows the edit option to the author", () => {
    renderScreen();

    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it("[AC-024] hides the edit option when viewing a post authored by someone else", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Viewing as the author" }));

    expect(screen.getByRole("button", { name: "Viewing as a reader" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Edit your post" })).not.toBeInTheDocument();
  });

  it("[AC-025] deletes the post after confirming, removing it from profile, feeds and search along with its likes and reposts", async () => {
    renderScreen();

    const article = screen.getByRole("article", { name: "Post by Leila Okonkwo" });
    fireEvent.click(within(article).getByRole("button", { name: "Delete" }));

    expect(screen.getByRole("group", { name: "Confirm deleting this post" })).toBeInTheDocument();
    expect(screen.getByText("Delete this post?")).toBeInTheDocument();
    expect(
      screen.getByText(
        "It comes off your profile, out of every feed and out of search, along with its 142 likes and 18 reposts. This cannot be undone.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Delete post" }));

    expect(await screen.findByText("Post deleted")).toBeInTheDocument();
    expect(
      screen.getByText(
        "It is off your profile, out of every feed and out of search, along with its 142 likes and 18 reposts. The replies went with it.",
      ),
    ).toBeInTheDocument();
  });

  it("[AC-025] keeps the post when the deletion is cancelled", () => {
    renderScreen();

    const article = screen.getByRole("article", { name: "Post by Leila Okonkwo" });
    fireEvent.click(within(article).getByRole("button", { name: "Delete" }));
    fireEvent.click(screen.getByRole("button", { name: "Keep post" }));

    expect(screen.queryByText("Delete this post?")).not.toBeInTheDocument();
    expect(screen.queryByText("Post deleted")).not.toBeInTheDocument();
  });

  it("[AC-037] liking the post increases the like count, records my like and notifies the author", () => {
    renderScreen();

    expect(screen.getByText("142 likes")).toBeInTheDocument();
    const likeButton = screen.getByRole("button", { name: "Like" });

    fireEvent.click(likeButton);

    expect(screen.getByText("143 likes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Liked" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Liked. Leila will see it in her notifications.")).toBeInTheDocument();
  });

  it("[AC-038] removing my like decreases the like count and removes my like", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Like" }));
    expect(screen.getByText("143 likes")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Liked" }));

    expect(screen.getByText("142 likes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Like" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Like removed.")).toBeInTheDocument();
  });

  it("[AC-026] shows no delete option when viewing a post authored by someone else", () => {
    renderScreen();

    fireEvent.click(screen.getByRole("button", { name: "Viewing as the author" }));

    expect(screen.getByRole("button", { name: "Viewing as a reader" })).toBeInTheDocument();
    const article = screen.getByRole("article", { name: "Post by Leila Okonkwo" });
    expect(within(article).queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });
});
