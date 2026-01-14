/*
  File: js/theme.js
  Purpose: Handle light/dark theme toggling, persistence using LocalStorage,
           and synchronizing the toggle state across pages.
*/

(function () {
  // Storage key for the theme
  const THEME_STORAGE_KEY = "expenseTrackerTheme";

  /**
   * Apply the specified theme to the document body.
   * @param {"light" | "dark"} theme
   */
  function applyTheme(theme) {
    // Fallback to dark if theme is not valid
    const safeTheme = theme === "light" || theme === "dark" ? theme : "dark";
    document.body.dataset.theme = safeTheme;
  }

  /**
   * Read theme from LocalStorage or use default.
   * @returns {"light" | "dark"}
   */
  function getStoredTheme() {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    // Default to dark theme
    return "dark";
  }

  /**
   * Save current theme to LocalStorage.
   * @param {"light" | "dark"} theme
   */
  function saveTheme(theme) {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }

  /**
   * Initialize the theme toggle button interactions.
   */
  function initThemeToggle() {
    const toggleButton = document.querySelector(".theme-toggle");
    if (!toggleButton) return;

    const currentTheme = getStoredTheme();
    applyTheme(currentTheme);

    // Update ARIA state based on theme
    toggleButton.setAttribute("aria-pressed", currentTheme === "light");

    toggleButton.addEventListener("click", function () {
      const newTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(newTheme);
      saveTheme(newTheme);

      // Update accessibility state
      toggleButton.setAttribute("aria-pressed", newTheme === "light");

      // Add a small "pulse" animation to the thumb via CSS class
      toggleButton.classList.remove("theme-toggle--pulse");
      void toggleButton.offsetWidth; // Force reflow so animation can restart
      toggleButton.classList.add("theme-toggle--pulse");
    });
  }

  // Public initialization when DOM is ready
  document.addEventListener("DOMContentLoaded", initThemeToggle);
})();


