// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.

import React from "react";
import { useSearchParams } from "react-router-dom";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";

export default function Screen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const hairline = brand.neutralColor + "33";
  const muted = brand.neutralColor;

  const [status, setStatus] = React.useState("checking");
  const [message, setMessage] = React.useState("");
  const [resendBusy, setResendBusy] = React.useState(false);
  const [resendMessage, setResendMessage] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;
    async function verify() {
      if (!token) {
        setStatus("invalid");
        setMessage("This verification link is missing its token.");
        return;
      }
      const { data, error } = await api.POST("/auth/verify-email", {
        body: { token },
      });
      if (cancelled) return;
      if (error) {
        setStatus("invalid");
        setMessage(
          (error && error.detail) ||
            "That verification link is no longer valid. It may have expired or already been used.",
        );
      } else {
        setStatus("verified");
        setMessage((data && data.email) || "");
      }
    }
    verify();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const resend = async () => {
    setResendBusy(true);
    setResendMessage("");
    const { data, error } = await api.POST("/auth/resend-verification", {
      body: { token },
    });
    setResendBusy(false);
    if (error) {
      setResendMessage(
        (error && error.detail) || "We could not send a new verification email. Try again.",
      );
    } else {
      setResendMessage(
        "We sent a new verification link to " +
          ((data && data.email) || "your email address") +
          ".",
      );
    }
  };

  return (
    <div
      className="flex min-h-screen w-full items-center justify-center p-6"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.accentColor,
        fontFamily: brand.fontBody,
      }}
    >
      <UI.Card
        data-testid="verify-email-card"
        className="w-full max-w-md border"
        style={{ borderColor: hairline, borderRadius: 8, boxShadow: "none" }}
      >
        <UI.CardContent className="space-y-4 p-6">
          {status === "checking" && (
            <div className="flex items-center gap-3" data-testid="verify-email-checking">
              <span
                className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
                aria-hidden="true"
              />
              <p className="text-sm">Checking your verification link...</p>
            </div>
          )}

          {status === "verified" && (
            <div className="flex items-start gap-3" data-testid="verify-email-success">
              <Icons.CheckCircle
                className="mt-px h-5 w-5 shrink-0"
                style={{ color: brand.primaryColor }}
                aria-hidden="true"
              />
              <div className="space-y-3">
                <p role="status" className="text-sm">
                  Your account is verified. You can sign in and use Media343.
                </p>
                <UI.Button
                  type="button"
                  onClick={() => navigate("sign-in")}
                  data-testid="verify-email-sign-in-button"
                  className="h-11 w-full text-sm font-medium"
                  style={{
                    backgroundColor: brand.primaryColor,
                    color: brand.backgroundColor,
                    borderRadius: 8,
                  }}
                >
                  Sign in
                </UI.Button>
              </div>
            </div>
          )}

          {status === "invalid" && (
            <div className="space-y-4" data-testid="verify-email-invalid">
              <div className="flex items-start gap-3">
                <Icons.AlertCircle className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
                <p role="alert" className="text-sm">
                  {message}
                </p>
              </div>
              <UI.Button
                type="button"
                onClick={resend}
                disabled={resendBusy}
                data-testid="resend-verification-button"
                className="h-11 w-full text-sm font-medium"
                style={{
                  backgroundColor: "transparent",
                  color: brand.accentColor,
                  border: "1px solid " + hairline,
                  borderRadius: 8,
                  opacity: resendBusy ? 0.72 : 1,
                }}
              >
                {resendBusy ? "Sending..." : "Resend verification email"}
              </UI.Button>
              <div aria-live="polite">
                {resendMessage && (
                  <p
                    className="text-xs"
                    style={{ color: muted }}
                    data-testid="resend-verification-message"
                  >
                    {resendMessage}
                  </p>
                )}
              </div>
            </div>
          )}
        </UI.CardContent>
      </UI.Card>
    </div>
  );
}
