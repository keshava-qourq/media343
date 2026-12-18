import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi, beforeEach } from "vitest";

import { api } from "@/api/client";
import Screen from "./SignIn";

vi.mock("@/api/client", () => ({
  api: { POST: vi.fn(), GET: vi.fn() },
}));

function renderScreen() {
  return render(
    <MemoryRouter>
      <Screen />
    </MemoryRouter>,
  );
}

async function goToRegisterTab(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

function submitButton() {
  return screen
    .getAllByRole("button", { name: "Create account" })
    .find((btn) => btn.closest("form") !== null) as HTMLButtonElement;
}

function strongPassword() {
  // Meets the stated strength rules (8+, a letter, a number) without a literal secret.
  return `Aa1${crypto.randomUUID().slice(0, 10)}`;
}

describe("SignIn - registration form", () => {
  beforeEach(() => {
    vi.mocked(api.POST).mockReset();
  });

  it("[AC-001] creates the account and shows the email-verification prompt", async () => {
    const user = userEvent.setup();
    const password = strongPassword();
    const email = "new.visitor@example.com";
    vi.mocked(api.POST).mockResolvedValue({
      data: { email },
      error: undefined,
      response: { status: 201 },
    } as never);

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/register", {
        body: { email, password, ageConfirmed: true },
      });
    });

    expect(await screen.findByText("Check your email")).toBeInTheDocument();
    expect(screen.getByText(email)).toBeInTheDocument();
  });

  it("[AC-002] shows the already-registered-email message and does not verify", async () => {
    const user = userEvent.setup();
    const password = strongPassword();
    const email = "taken@example.com";
    vi.mocked(api.POST).mockResolvedValue({
      data: undefined,
      error: { detail: "already registered" },
      response: { status: 409 },
    } as never);

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    expect(
      await screen.findByText("That email is already in use on Media343."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Check your email")).not.toBeInTheDocument();
  });

  it("[AC-003] rejects a blank email with a validation message and does not call the API", async () => {
    const user = userEvent.setup();
    const password = strongPassword();

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    expect(
      await screen.findByText("We need an email address to send your verification link."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-003] rejects a malformed email with a validation message", async () => {
    const user = userEvent.setup();
    const password = strongPassword();

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), "not-an-email");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    expect(
      await screen.findByText("That is not a full email address. Check for a typo."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-003] rejects a password that fails the strength rules", async () => {
    const user = userEvent.setup();

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), "weak.password@example.com");
    await user.type(screen.getByLabelText("Password"), "short");
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    expect(
      await screen.findByText("Your password still misses one of the rules below."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-004] blocks submission and reminds of the minimum age when unconfirmed", async () => {
    const user = userEvent.setup();
    const password = strongPassword();

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), "someone@example.com");
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(submitButton());

    expect(
      await screen.findByText("Confirm you are 13 or older. Media343 is for people 13 and up."),
    ).toBeInTheDocument();
    expect(api.POST).not.toHaveBeenCalled();
  });

  it("[AC-005] records the age attestation and proceeds with registration", async () => {
    const user = userEvent.setup();
    const password = strongPassword();
    const email = "older.visitor@example.com";
    vi.mocked(api.POST).mockResolvedValue({
      data: { email },
      error: undefined,
      response: { status: 201 },
    } as never);

    renderScreen();
    await goToRegisterTab(user);

    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText("I am 13 years old or older"));
    await user.click(submitButton());

    await waitFor(() => {
      expect(api.POST).toHaveBeenCalledWith("/auth/register", {
        body: { email, password, ageConfirmed: true },
      });
    });

    expect(await screen.findByText("Check your email")).toBeInTheDocument();
  });
});
