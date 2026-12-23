(async function () {
  const status = document.getElementById("authCallbackStatus");
  const link = document.getElementById("authCallbackLink");
  try {
    if (!window.VelloraAuth) throw new Error("Appwrite authentication is not configured.");
    await window.VelloraAuth.ready;
    await window.VelloraAuth.establishServerSession();
    const next = new URLSearchParams(window.location.search).get("next");
    window.location.replace(window.VelloraAuth.getPostAuthDestination(next));
  } catch (error) {
    console.error("Could not complete the Appwrite sign-in callback:", error.message);
    status.textContent = `${error.message} You can return to the sign-in page and try again.`;
    link.classList.remove("hidden");
  }
})();
