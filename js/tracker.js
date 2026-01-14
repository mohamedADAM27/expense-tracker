/*
  File: js/tracker.js
  Purpose: Implement core expense tracker logic:
           - Add expenses
           - Display list
           - Delete expenses
           - Calculate total
           - Persist data in LocalStorage
*/

(function () {
  const EXPENSE_STORAGE_KEY = "expenseTrackerData";

  // Cached DOM elements
  let formElement;
  let nameInput;
  let amountInput;
  let categorySelect;
  let errorName;
  let errorAmount;
  let errorCategory;
  let tableBody;
  let totalAmountElement;
  let listSubtitle;

  /** In-memory list of expenses. */
  let expenses = [];

  /**
   * Simple ID generator based on timestamp.
   * @returns {string}
   */
  function createId() {
    return "exp_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
  }

  /**
   * Load stored expenses from LocalStorage.
   */
  function loadExpenses() {
    try {
      const raw = window.localStorage.getItem(EXPENSE_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        expenses = parsed;
      } else {
        expenses = [];
      }
    } catch (error) {
      expenses = [];
    }
  }

  /**
   * Save current expenses array to LocalStorage.
   */
  function saveExpenses() {
    window.localStorage.setItem(EXPENSE_STORAGE_KEY, JSON.stringify(expenses));
  }

  /**
   * Calculate the total amount from all expenses.
   * @returns {number}
   */
  function calculateTotal() {
    return expenses.reduce(function (sum, item) {
      return sum + (Number(item.amount) || 0);
    }, 0);
  }

  /**
   * Format a number as currency.
   * @param {number} value
   * @returns {string}
   */
  function formatCurrency(value) {
    return "$" + value.toFixed(2);
  }

  /**
   * Render all expense rows in the table.
   * Optionally animate the last added row.
   * @param {string | null} newlyAddedId
   */
  function renderExpenses(newlyAddedId) {
    // Clear current rows
    tableBody.innerHTML = "";

    if (expenses.length === 0) {
      listSubtitle.textContent = "No expenses yet. Start by adding one.";
    } else {
      listSubtitle.textContent = "Your latest expenses are listed below.";
    }

    // Build fragment for performance
    const fragment = document.createDocumentFragment();

    expenses.forEach(function (expense) {
      const row = document.createElement("tr");
      row.dataset.id = expense.id;

      // Apply entry animation class for the newest item
      if (newlyAddedId && newlyAddedId === expense.id) {
        row.classList.add("expense-row--enter");
      }

      const nameCell = document.createElement("td");
      nameCell.textContent = expense.name;

      const categoryCell = document.createElement("td");
      categoryCell.textContent = expense.category;

      const amountCell = document.createElement("td");
      amountCell.textContent = formatCurrency(Number(expense.amount) || 0);

      const actionsCell = document.createElement("td");
      actionsCell.classList.add("expense-table__col-actions");

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn-delete";
      deleteButton.textContent = "Delete";
      deleteButton.setAttribute(
        "aria-label",
        "Delete expense " + expense.name
      );

      deleteButton.addEventListener("click", function () {
        deleteExpense(expense.id);
      });

      actionsCell.appendChild(deleteButton);

      row.appendChild(nameCell);
      row.appendChild(categoryCell);
      row.appendChild(amountCell);
      row.appendChild(actionsCell);

      fragment.appendChild(row);
    });

    tableBody.appendChild(fragment);

    // Update total
    const total = calculateTotal();
    totalAmountElement.textContent = formatCurrency(total);
  }

  /**
   * Add a new expense to the list and re-render.
   * @param {string} name
   * @param {number} amount
   * @param {string} category
   */
  function addExpense(name, amount, category) {
    const newExpense = {
      id: createId(),
      name: name,
      amount: amount,
      category: category,
    };

    expenses.push(newExpense);
    saveExpenses();
    renderExpenses(newExpense.id);
  }

  /**
   * Delete an expense by ID and re-render.
   * @param {string} id
   */
  function deleteExpense(id) {
    expenses = expenses.filter(function (item) {
      return item.id !== id;
    });
    saveExpenses();
    renderExpenses(null);
  }

  /**
   * Clear inline validation error messages.
   */
  function clearErrors() {
    errorName.textContent = "";
    errorAmount.textContent = "";
    errorCategory.textContent = "";
  }

  /**
   * Validate form inputs and return a simple result object.
   * @returns {{ isValid: boolean, name: string, amount: number, category: string }}
   */
  function validateForm() {
    const nameValue = nameInput.value.trim();
    const amountValueRaw = amountInput.value.trim();
    const categoryValue = categorySelect.value.trim();

    clearErrors();

    let isValid = true;

    if (!nameValue) {
      errorName.textContent = "Please enter a name.";
      isValid = false;
    }

    const amountNumber = Number(amountValueRaw);
    if (!amountValueRaw || Number.isNaN(amountNumber) || amountNumber <= 0) {
      errorAmount.textContent = "Enter a positive amount.";
      isValid = false;
    }

    if (!categoryValue) {
      errorCategory.textContent = "Please choose a category.";
      isValid = false;
    }

    return {
      isValid: isValid,
      name: nameValue,
      amount: amountNumber,
      category: categoryValue,
    };
  }

  /**
   * Handle form submission: validate and add expense.
   * @param {SubmitEvent} event
   */
  function handleFormSubmit(event) {
    event.preventDefault();

    const result = validateForm();
    if (!result.isValid) {
      return;
    }

    addExpense(result.name, result.amount, result.category);

    // Reset form fields for a better UX
    formElement.reset();
    nameInput.focus();
  }

  /**
   * Initialize DOM references and event listeners.
   */
  function initTracker() {
    formElement = document.getElementById("expense-form");
    if (!formElement) return; // Not on tracker page

    // Grab elements once to avoid repeated DOM queries
    nameInput = document.getElementById("expense-name");
    amountInput = document.getElementById("expense-amount");
    categorySelect = document.getElementById("expense-category");

    errorName = document.getElementById("error-name");
    errorAmount = document.getElementById("error-amount");
    errorCategory = document.getElementById("error-category");

    tableBody = document.getElementById("expense-table-body");
    totalAmountElement = document.getElementById("total-amount");
    listSubtitle = document.getElementById("list-subtitle");

    // Attach submit handler
    formElement.addEventListener("submit", handleFormSubmit);

    // Load existing data and render
    loadExpenses();
    renderExpenses(null);
  }

  // Initialize when DOM content is loaded
  document.addEventListener("DOMContentLoaded", initTracker);
})();


