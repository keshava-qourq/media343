import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeAll } from "vitest";

import { PostComposer, POST_TEXT_LIMIT } from "./post-composer";

describe("PostComposer", () => {
  beforeAll(() => {
    // jsdom does not implement object URLs; the composer only needs a stable,
    // revokable string to preview the attached image with.
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:mock-preview");
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    }
  });

  it("[AC-020] publishes text within the limit with the author's handle", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.type(screen.getByTestId("post-composer-text"), "Hello followers");
    await user.click(screen.getByTestId("post-composer-submit"));

    expect(onPublish).toHaveBeenCalledWith({ text: "Hello followers", image: null });
    expect(screen.getByTestId("post-composer-text")).toHaveValue("");
  });

  it("[AC-022] rejects empty text with no image attached", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.click(screen.getByTestId("post-composer-submit"));

    expect(onPublish).not.toHaveBeenCalled();
    expect(screen.getByTestId("post-composer-error")).toHaveTextContent(
      "Write something or attach an image before posting.",
    );
  });

  it("[AC-022] rejects text over the character limit and explains the limit", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();
    const tooLong = "a".repeat(POST_TEXT_LIMIT + 5);

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.click(screen.getByTestId("post-composer-text"));
    await user.paste(tooLong);
    await user.click(screen.getByTestId("post-composer-submit"));

    expect(onPublish).not.toHaveBeenCalled();
    expect(screen.getByTestId("post-composer-error")).toHaveTextContent(
      "Your post is 5 characters over the " + POST_TEXT_LIMIT + " limit. Trim it to post.",
    );
  });

  it("[AC-022] rejects an image of a disallowed type", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();
    const file = new File(["clip"], "clip.mp4", { type: "video/mp4" });

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.upload(screen.getByTestId("post-composer-image-input"), file);

    expect(screen.getByTestId("post-composer-error")).toHaveTextContent(
      "Images must be a PNG, JPEG, GIF or WEBP file.",
    );
    expect(screen.queryByTestId("post-composer-image-preview")).not.toBeInTheDocument();
  });

  it("[AC-022] rejects an image over the size limit", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.png", {
      type: "image/png",
    });

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.upload(screen.getByTestId("post-composer-image-input"), big);

    expect(screen.getByTestId("post-composer-error")).toHaveTextContent(
      "Image must be 5MB or smaller.",
    );
  });

  it("[AC-021] publishes an attached image of an allowed type and size with the post", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();
    const file = new File(["img"], "harbour-frost.png", { type: "image/png" });

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.type(screen.getByTestId("post-composer-text"), "Cold morning");
    await user.upload(screen.getByTestId("post-composer-image-input"), file);
    expect(screen.getByTestId("post-composer-image-preview")).toHaveTextContent(
      "harbour-frost.png",
    );

    await user.click(screen.getByTestId("post-composer-submit"));

    expect(onPublish).toHaveBeenCalledWith({
      text: "Cold morning",
      image: { name: "harbour-frost.png", url: expect.stringContaining("blob:") },
    });
  });

  it("[AC-021] lets the image be removed before publishing", async () => {
    const user = userEvent.setup();
    const onPublish = vi.fn();
    const file = new File(["img"], "harbour-frost.png", { type: "image/png" });

    render(<PostComposer authorName="Hannah Vogel" authorHandle="hvogel" onPublish={onPublish} />);

    await user.upload(screen.getByTestId("post-composer-image-input"), file);
    await user.click(screen.getByTestId("post-composer-remove-image"));

    expect(screen.queryByTestId("post-composer-image-preview")).not.toBeInTheDocument();
  });
});
