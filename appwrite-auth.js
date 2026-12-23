(function () {
  const config = window.VELLORA_APPWRITE_CONFIG;
  if (!config || !config.endpoint || !config.projectId) {
    console.error("Appwrite endpoint and project ID are required.");
    window.VelloraAuth = null;
    return;
  }

  const endpoint = config.endpoint.replace(/\/+$/, "");

  async function appwriteRequest(path, method, body) {
    const options = {
      method,
      credentials: "include",
      headers: {
        "X-Appwrite-Project": config.projectId,
        Accept: "application/json"
      }
    };
    if (body !== undefined) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${endpoint}${path}`, options);
    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      if (response.ok) throw new Error("Appwrite returned an unreadable response.");
    }
    if (!response.ok) {
      const requestError = new Error(
        typeof payload.message === "string" ? payload.message : `Appwrite request failed (${response.status}).`
      );
      requestError.status = response.status;
      throw requestError;
    }
    return payload;
  }

  function getPostAuthDestination(candidate) {
    const requested = candidate || new URLSearchParams(window.location.search).get("next") || "/index.html";
    try {
      const destination = new URL(requested, window.location.origin);
      if (
        destination.origin !== window.location.origin ||
        destination.pathname === "/sign-in.html" ||
        destination.pathname === "/auth-callback.html" ||
        destination.pathname.startsWith("/api/")
      ) return "/index.html";
      return `${destination.pathname}${destination.search}${destination.hash}`;
    } catch (error) {
      console.error("Could not resolve the post-sign-in destination:", error.message);
      return "/index.html";
    }
  }

  async function syncSignedInAccount() {
    try {
      const account = await appwriteRequest("/account", "GET");
      if (typeof account.email === "string" && account.email.includes("@")) {
        try {
          localStorage.setItem("vellora-user-email", account.email);
        } catch (error) {
          console.error("Could not save the verified account email:", error.message);
        }
        const profileName = document.querySelector(".profile-name");
        if (profileName) profileName.textContent = account.name || account.email;
      }
      return account;
    } catch (error) {
      if (error.status === 401) {
        try {
          localStorage.removeItem("vellora-user-email");
        } catch (storageError) {
          console.error("Could not clear the signed-in email:", storageError.message);
        }
        return null;
      }
      console.error("Could not sync the Appwrite account:", error.message);
      return null;
    }
  }

  async function establishServerSession() {
    const account = await syncSignedInAccount();
    if (!account) throw new Error("Your Appwrite sign-in could not be verified. Please sign in again.");

    const token = await appwriteRequest("/account/jwt", "POST", {});
    if (!token || typeof token.jwt !== "string" || !token.jwt) {
      throw new Error("Appwrite did not provide a session token.");
    }

    const response = await fetch("/api/auth/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jwt: token.jwt })
    });
    let payload = {};
    try {
      payload = await response.json();
    } catch (error) {
      if (response.ok) throw new Error("The app server returned an unreadable authentication response.");
    }
    if (!response.ok) {
      throw new Error(payload.message || "The app server could not establish your sign-in session.");
    }
    return payload.user;
  }

  async function createAccount(name, email, password) {
    const userId = crypto.randomUUID();
    return appwriteRequest("/account", "POST", { userId, name, email, password });
  }

  async function createEmailSession(email, password) {
    return appwriteRequest("/account/sessions/email", "POST", { email, password });
  }

  async function createRecovery(email) {
    const url = new URL("/sign-in.html", window.location.origin).href;
    return appwriteRequest("/account/recovery", "POST", { email, url });
  }

  async function completeRecovery(userId, secret, password) {
    return appwriteRequest("/account/recovery", "PUT", {
      userId,
      secret,
      password,
      passwordAgain: password
    });
  }

  async function signOut() {
    let providerError = null;
    try {
      await appwriteRequest("/account/sessions/current", "DELETE");
    } catch (error) {
      if (error.status !== 401) providerError = error;
    }

    const response = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin"
    });
    if (!response.ok) throw new Error("The app could not clear its sign-in session.");
    try {
      localStorage.removeItem("vellora-user-email");
    } catch (error) {
      console.error("Could not clear the saved account email:", error.message);
    }
    if (providerError) {
      console.error("The local session ended, but Appwrite sign-out could not be confirmed:", providerError.message);
    }
  }

  function signIn(provider) {
    if (provider !== "Google") {
      if (typeof window.showBanner === "function") {
        window.showBanner(`${provider} sign-in is not configured in this Appwrite project yet. Google sign-in is ready.`);
      }
      return;
    }

    const successUrl = new URL("/auth-callback.html", window.location.origin);
    const next = getPostAuthDestination();
    if (next !== "/index.html") successUrl.searchParams.set("next", next);
    const failureUrl = new URL("/sign-in.html?oauthError=google", window.location.origin).href;
    const oauthUrl = new URL(`${endpoint}/account/sessions/oauth2/google`);
    oauthUrl.searchParams.set("project", config.projectId);
    oauthUrl.searchParams.set("success", successUrl.href);
    oauthUrl.searchParams.set("failure", failureUrl);
    window.location.assign(oauthUrl.href);
  }

  window.VelloraAuth = {
    appwriteRequest,
    createAccount,
    createEmailSession,
    createRecovery,
    completeRecovery,
    establishServerSession,
    getPostAuthDestination,
    ready: syncSignedInAccount(),
    signIn,
    signOut
  };

  const params = new URLSearchParams(window.location.search);
  if (params.get("oauthError") === "google" && typeof window.showBanner === "function") {
    window.showBanner("Google sign-in did not complete. Please try again.");
  }
})();
