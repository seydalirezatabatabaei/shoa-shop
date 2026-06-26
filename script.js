// Splash screen logic

import { getStorage } from "./src/utils/storage.js";

const redirectUser = () => {
  const isLoggedIn = getStorage("isLoggedIn") === "false";

  const targetPage = isLoggedIn
    ? "/src/pages/home/home.html"
    : "/src/pages/onboarding/onboarding.html";

  setTimeout(() => {
    window.location.href = targetPage;
  }, 3000);
};

redirectUser();
