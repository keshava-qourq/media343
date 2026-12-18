import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AuthForm } from "./auth-form";

function strongPassword() {
  return `Aa1${crypto.randomUUID().slice(0, 10)}`;
}

describe("AuthForm - registration notice", () => {
  it("[AC-006] shows a notice that a verification email was sent after the account is created", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const email = "new.user@example.com";
    const password = strongPassword();

    render(<AuthForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.type(screen.getByLabelText("Full name"), "New User");
    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText(/I accept the terms/));
    await user.click(screen.getByRole("button", { name: "Create account" }));

    expect(onSubmit).toHaveBeenCalledWith("register", expect.objectContaining({ email, password }));
    expect(
      await screen.findByText(
        "We sent a verification link to " +
          email +
          ". Open it to verify your account before you sign in.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Check your email" })).toBeInTheDocument();
  });

  it("[AC-006] offers a way back to sign in instead of signing the user in immediately", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onDone = vi.fn();
    const email = "another.user@example.com";
    const password = strongPassword();

    render(<AuthForm onSubmit={onSubmit} onDone={onDone} />);

    await user.click(screen.getByRole("button", { name: "Create account" }));
    await user.type(screen.getByLabelText("Full name"), "Another User");
    await user.type(screen.getByLabelText("Email"), email);
    await user.type(screen.getByLabelText("Password"), password);
    await user.click(screen.getByLabelText(/I accept the terms/));
    await user.click(screen.getByRole("button", { name: "Create account" }));

    await screen.findByRole("heading", { name: "Check your email" });
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Back to sign in" })).toBeInTheDocument();
  });
});
