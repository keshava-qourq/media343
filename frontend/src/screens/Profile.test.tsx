import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
});
