/*
  File: js/navigation.js
  Purpose: Handle navigation between pages using JavaScript (window.location),
           and populate summary data on the dashboard using LocalStorage.
*/

(function () {
  const TRACKER_PAGE = "tracker.html";
  const HOME_PAGE = "index.html";
  const EXPENSE_STORAGE_KEY = "expenseTrackerData";

  /**
   * Navigate to the tracker page.
   */
  function goToTracker() {
    window.location.href = TRACKER_PAGE;
  }

  /**
   * Navigate to the home (dashboard) page.
   */
  function goToHome() {
    window.location.href = HOME_PAGE;
  }

  /**
   * Hook up click events for navigation buttons on both pages.
   */
  function initNavigation() {
    const navButtons = document.querySelectorAll("[data-nav]");
    navButtons.forEach((button) => {
      const destination = button.getAttribute("data-nav");
      if (!destination) return;

      button.addEventListener("click", function () {
        if (destination === "tracker") {
          goToTracker();
        } else if (destination === "home") {
          goToHome();
        }
      });
    });

    // Landing page "Open Tracker" CTA
    const openTrackerButton = document.getElementById("open-tracker-btn");
    if (openTrackerButton) {
      openTrackerButton.addEventListener("click", goToTracker);
    }

    // Optional "View Summary" just scrolls / focuses stats (for demo)
    const summaryButton = document.getElementById("view-summary-btn");
    const dashboardTotal = document.getElementById("dashboard-total");
    if (summaryButton && dashboardTotal) {
      summaryButton.addEventListener("click", function () {
        dashboardTotal.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }

  /**
   * Load expenses from LocalStorage and update dashboard summary
   * when on the landing page.
   */
  function updateDashboardSummaryIfPresent() {
    const totalElement = document.getElementById("dashboard-total");
    const countElement = document.getElementById("dashboard-count");

    // Only run on dashboard if summary elements exist
    if (!totalElement || !countElement) {
      return;
    }

    try {
      const raw = window.localStorage.getItem(EXPENSE_STORAGE_KEY);
      const expenses = raw ? JSON.parse(raw) : [];

      const total = expenses.reduce(function (sum, item) {
        return sum + (Number(item.amount) || 0);
      }, 0);

      totalElement.textContent = formatCurrency(total);
      countElement.textContent = String(expenses.length);
    } catch (error) {
      // If parsing fails, show safe defaults
      totalElement.textContent = "$0.00";
      countElement.textContent = "0";
    }
  }

  /**
   * Format a number as a currency string.
   * Kept simple for beginners, but can be replaced with Intl.NumberFormat.
   * @param {number} value
   * @returns {string}
   */
  function formatCurrency(value) {
    return "$" + value.toFixed(2);
  }

  // Initialize when DOM is ready
  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    updateDashboardSummaryIfPresent();
  });
})();


