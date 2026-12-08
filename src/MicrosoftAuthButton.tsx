import { useState } from "react";
import { useMsal } from "@azure/msal-react";

export default function MicrosoftAuthButton() {
  const { instance, accounts } = useMsal();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const account = instance.getActiveAccount() ?? accounts[0];

  const handleAuth = async () => {
    setBusy(true);
    setError("");

    try {
      if (account) {
        await instance.logoutPopup({ account });
      } else {
        await instance.loginPopup({ scopes: [] });
      }
    } catch (authError) {
      console.error("Microsoft authentication failed", authError);
      setError(authError instanceof Error ? authError.message : "Microsoft sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="microsoft-auth">
      <button
        className="auth-button"
        type="button"
        onClick={handleAuth}
        disabled={busy}
        aria-label={account ? "Sign out of Microsoft" : "Sign in with Microsoft"}
        title={account?.username ?? "Sign in with Microsoft"}
      >
        {busy ? "WAIT..." : account ? "MS SIGN OUT" : "MS SIGN IN"} 
        {/* shows ms sign out if account is logged in */}
      </button>
      {error && <span className="auth-error" role="alert">{error}</span>}
    </div>
  );
}
