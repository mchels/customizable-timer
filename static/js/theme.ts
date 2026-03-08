export const initThemeToggle = (): void => {
  const themeToggle = document.getElementById("theme-toggle");
  if (!themeToggle) return;

  const updateTheme = (isDark: boolean): void => {
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
      themeToggle.textContent = "☀️";
    } else {
      document.documentElement.removeAttribute("data-theme");
      themeToggle.textContent = "🌙";
    }
  };

  themeToggle.addEventListener("click", () => {
    const isDark =
      document.documentElement.getAttribute("data-theme") !== "dark";
    updateTheme(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    updateTheme(true);
  }
};
