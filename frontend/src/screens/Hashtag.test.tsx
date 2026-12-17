import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/navigate", () => ({
  useNavigate: () => vi.fn(),
}));

import Screen from "./Hashtag";

function renderScreen(tag: string) {
  render(
    <MemoryRouter initialEntries={["/hashtag/" + tag]}>
      <Routes>
        <Route path="/hashtag/:tag" element={<Screen />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Hashtag screen", () => {
  it("[AC-028] shows public posts containing the hashtag, newest first", () => {
    renderScreen("ceramics");

    expect(screen.getByRole("heading", { name: "#ceramics" })).toBeInTheDocument();
    expect(screen.getByText("Public posts using this hashtag, newest first.")).toBeInTheDocument();

    const posts = screen.getAllByText(/#ceramics/);
    // The newest #ceramics post (18m ago) must appear before the older one (2 days ago).
    const newest = screen.getByText("Tomas Lindqvist");
    const oldest = screen.getByText("Hiroko Tanabe");
    expect(newest.compareDocumentPosition(oldest) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(posts.length).toBeGreaterThan(0);
  });

  it("[AC-028] is case-insensitive about the hashtag in the URL", () => {
    renderScreen("Ceramics");

    expect(screen.getByRole("heading", { name: "#ceramics" })).toBeInTheDocument();
    expect(screen.getByText("Tomas Lindqvist")).toBeInTheDocument();
  });

  it("[AC-028] shows an empty state when no public post uses the hashtag", () => {
    renderScreen("nosuchtag");

    expect(screen.getByText("Nothing tagged #nosuchtag yet")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Be the first to use it. Add the hashtag to a post and it will show up here.",
      ),
    ).toBeInTheDocument();
  });
});
