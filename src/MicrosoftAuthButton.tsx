import { useState } from "react";
import { useMsal } from "@azure/msal-react";
import { InteractionRequiredAuthError } from "@azure/msal-browser";

export default function MicrosoftAuthButton() {
  const { instance, accounts } = useMsal();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [todoConnected, setTodoConnected] = useState(false);
  const account = instance.getActiveAccount() ?? accounts[0];

  const handleAuth = async () => {
    setBusy(true);
    setError("");

    try {
      if (account) {
        await instance.logoutPopup({ account });
        setTodoConnected(false);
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

  const connectToDo = async () => {
    if (!account) {
      setError("Sign in with Microsoft first.");
      return;
    }

    setBusy(true);
    setError("");

    const tokenRequest = {
      scopes: ["Tasks.ReadWrite"],
      account,
    };

    try {
      try {
        await instance.acquireTokenSilent(tokenRequest);
      } catch (tokenError) {
        if (!(tokenError instanceof InteractionRequiredAuthError)) {
          throw tokenError;
        }

        await instance.acquireTokenPopup(tokenRequest);
      }

      setTodoConnected(true);
    } catch (tokenError) {
      console.error("Microsoft To Do permission request failed", tokenError);
      setError(tokenError instanceof Error ? tokenError.message : "Unable to connect to Microsoft To Do.");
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
      {account && (
        <button
          className="auth-button todo-connect-button"
          type="button"
          onClick={connectToDo}
          disabled={busy || todoConnected}
        >
          {busy ? "WAIT..." : todoConnected ? "TO DO CONNECTED" : "CONNECT TO TO DO"}
        </button>
      )}
      {error && <span className="auth-error" role="alert">{error}</span>}
    </div>
  );
}
