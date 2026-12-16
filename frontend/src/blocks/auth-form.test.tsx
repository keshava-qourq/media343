import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AuthForm } from "./auth-form";

function openRegister() {
  fireEvent.click(screen.getByRole("button", { name: "Create account" }));
}

function fillRequired({ withAge }: { withAge: boolean }) {
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Taylor Doe" } });
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: `taylor.${crypto.randomUUID()}@example.com` },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: crypto.randomUUID() },
  });
  fireEvent.click(screen.getByLabelText(/I accept the terms/));
  if (withAge) {
    fireEvent.click(screen.getByLabelText("I am 13 years old or older."));
  }
}

describe("AuthForm registration: age self-attestation", () => {
  it("[AC-004] blocks submission and reminds of the 13-and-older minimum age when unconfirmed", async () => {
    render(<AuthForm requireMfa={false} />);
    openRegister();

    fillRequired({ withAge: false });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Confirm you are 13 or older to continue.")).toBeInTheDocument();
    // Registration did not proceed: still on the create-account form.
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });

  it("[AC-005] records the self-attestation and proceeds when the age box is confirmed", async () => {
    const onSubmit = vi.fn();
    render(<AuthForm requireMfa={false} onSubmit={onSubmit} />);
    openRegister();

    fillRequired({ withAge: true });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("heading", { name: "You are in" })).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(
      "register",
      expect.objectContaining({ ageConfirmed: true }),
    );
  });
});
