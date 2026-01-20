/**
 * Complete Expense Manager Logic with Monthly Income Tracking
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Global Elements ---
    const modalOverlay = document.getElementById('successModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalMessage = document.getElementById('modalMessage');

    // --- Helper Functions ---
    const showModal = (title, message, redirectUrl = null) => {
        if (!modalOverlay) return; // Only if modal exists (index.html)

        modalTitle.textContent = title;
        modalMessage.textContent = message;
        modalOverlay.classList.add('active');

        setTimeout(() => {
            modalOverlay.classList.remove('active');
            if (redirectUrl) {
                window.location.href = redirectUrl;
            }
        }, 2000);
    };

    // Formatter
    const currencyFormatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

    // --- Logic for Index Page (Login/Signup) ---
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    // Check if we are on the Auth Page
    if (loginForm) {
        const loginSection = document.getElementById('loginSection');
        const signupSection = document.getElementById('signupSection');
        const forgotSection = document.getElementById('forgotSection');

        const showSignupBtn = document.getElementById('showSignup');
        const showLoginBtn = document.getElementById('showLogin');
        const showForgotBtn = document.getElementById('showForgot');
        const backToLoginBtn = document.getElementById('backToLogin');
        const forgotForm = document.getElementById('forgotForm');

        console.log("Auth page loaded. Forms found.");

        const showSection = (sectionToShow) => {
            [loginSection, signupSection, forgotSection].forEach(sec => {
                if (sec) sec.classList.add('hidden');
            });
            sectionToShow.classList.remove('hidden');
        };

        if (showSignupBtn) {
            showSignupBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(signupSection);
            });
        }

        if (showLoginBtn) {
            showLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(loginSection);
            });
        }

        if (showForgotBtn) {
            showForgotBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(forgotSection);
            });
        }

        if (backToLoginBtn) {
            backToLoginBtn.addEventListener('click', (e) => {
                e.preventDefault();
                showSection(loginSection);
            });
        }

        if (signupForm) {
            signupForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('newUsername').value.trim();
                const password = document.getElementById('newPassword').value;
                const confirmPassword = document.getElementById('confirmPassword').value;

                if (password !== confirmPassword) {
                    alert("Passwords do not match!");
                    return;
                }

                if (localStorage.getItem(`user_${username}`)) {
                    alert("Username already exists!");
                    return;
                }

                // Save user
                localStorage.setItem(`user_${username}`, JSON.stringify({ password: password }));

                // Auto login
                localStorage.setItem('currentUser', username);
                showModal('Success!', 'You signed up successfully', 'home.html');
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('username').value.trim();
                const password = document.getElementById('password').value;
                const storedUser = localStorage.getItem(`user_${username}`);

                if (storedUser) {
                    const userData = JSON.parse(storedUser);
                    if (userData.password === password) {
                        localStorage.setItem('currentUser', username);
                        showModal('Success!', 'Login successful', 'home.html');
                    } else {
                        alert("Invalid password.");
                    }
                } else {
                    alert("User not found. Please sign up.");
                }
            });
        }

        if (forgotForm) {
            forgotForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const username = document.getElementById('resetUsername').value.trim();
                const newPassword = document.getElementById('resetNewPassword').value;

                const storedUser = localStorage.getItem(`user_${username}`);

                if (storedUser) {
                    // Update password
                    localStorage.setItem(`user_${username}`, JSON.stringify({ password: newPassword }));
                    showModal('Success!', 'Password reset successfully', null);

                    // Go back to login after short delay
                    setTimeout(() => {
                        showSection(loginSection);
                    }, 1500);
                } else {
                    alert("User not found. Please check username.");
                }
            });
        }
    }

    // --- Logic for Home Page (Dashboard) ---
    const welcomeMessage = document.getElementById('welcomeMessage');

    if (welcomeMessage) {
        console.log("Dashboard loaded");
        const currentUser = localStorage.getItem('currentUser');
        if (!currentUser) {
            console.log("No user, redirecting...");
            window.location.href = 'index.html';
            return;
        }

        welcomeMessage.textContent = `Hello, ${currentUser}`;

        // Data Storage
        const DATA_KEY = `data_${currentUser}`;
        let userFinancials = JSON.parse(localStorage.getItem(DATA_KEY)) || {
            income: 0,
            incomes: [],
            expenses: []
        };

        // Migration logic
        if (typeof userFinancials.income === 'number' && userFinancials.income > 0 && (!userFinancials.incomes || userFinancials.incomes.length === 0)) {
            const today = new Date().toISOString().split('T')[0];
            userFinancials.incomes = [{
                source: "Monthly Income (Legacy)",
                amount: userFinancials.income,
                date: today
            }];
            userFinancials.income = null;
        }
        if (!userFinancials.incomes) userFinancials.incomes = [];
        if (!userFinancials.expenses) userFinancials.expenses = [];

        // Elements
        const filterMonth = document.getElementById('filterMonth');
        const filterYear = document.getElementById('filterYear');
        const monthlyIncomeDisplay = document.getElementById('monthlyIncomeDisplay');
        const totalIncomeDisplay = document.getElementById('totalIncomeDisplay');
        const monthlyExpenseDisplay = document.getElementById('monthlyExpenseDisplay');
        const totalExpenseDisplay = document.getElementById('totalExpenseDisplay');
        const monthlySavingsDisplay = document.getElementById('monthlySavingsDisplay');
        const totalSavingsDisplay = document.getElementById('totalSavingsDisplay');
        const transactionList = document.getElementById('transactionList');
        const alertModal = document.getElementById('alertModal');

        // Income Form
        const incomeForm = document.getElementById('incomeForm');
        const incomeSourceInput = document.getElementById('incomeSource');
        const incomeAmountInput = document.getElementById('incomeAmount');
        const incomeDateInput = document.getElementById('incomeDate');
        const incomeEditIndexInput = document.getElementById('incomeEditIndex');
        const incomeSubmitBtn = document.getElementById('incomeSubmitBtn');
        const incomeCancelEditBtn = document.getElementById('incomeCancelEditBtn');

        // Expense Form
        const expenseForm = document.getElementById('expenseForm');
        const expenseNameInput = document.getElementById('expenseName');
        const expenseAmountInput = document.getElementById('expenseAmount');
        const expenseDateInput = document.getElementById('expenseDate');
        const expenseEditIndexInput = document.getElementById('expenseEditIndex');
        const expenseSubmitBtn = document.getElementById('expenseSubmitBtn');
        const expenseCancelEditBtn = document.getElementById('expenseCancelEditBtn');

        // Init Filters
        const initFilters = () => {
            const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
            const date = new Date();

            if (filterMonth) {
                filterMonth.innerHTML = months.map((m, i) => `<option value="${i}" ${i === date.getMonth() ? 'selected' : ''}>${m}</option>`).join('');
                filterMonth.addEventListener('change', updateDashboard);
            }

            if (filterYear) {
                const currentYear = date.getFullYear();
                let yearOptions = '';
                for (let i = currentYear - 5; i <= currentYear + 1; i++) {
                    yearOptions += `<option value="${i}" ${i === currentYear ? 'selected' : ''}>${i}</option>`;
                }
                filterYear.innerHTML = yearOptions;
                filterYear.addEventListener('change', updateDashboard);
            }
        };

        const updateDashboard = () => {
            if (!filterMonth || !filterYear) return;

            const selectedMonth = parseInt(filterMonth.value);
            const selectedYear = parseInt(filterYear.value);

            // Filter Incomes
            const filteredIncomes = userFinancials.incomes.filter(item => {
                const d = new Date(item.date);
                return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
            });

            // Filter Expenses
            const filteredExpenses = userFinancials.expenses.filter(item => {
                const d = new Date(item.date);
                return d.getMonth() === selectedMonth && d.getFullYear() === selectedYear;
            });

            // Calculate Totals
            // Calculate Monthly Totals
            const monthlyIncome = filteredIncomes.reduce((sum, item) => sum + Number(item.amount), 0);
            const monthlyExpense = filteredExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
            const monthlySavings = monthlyIncome - monthlyExpense;

            // Calculate Global Totals
            const globalIncome = userFinancials.incomes.reduce((sum, item) => sum + Number(item.amount), 0);
            const globalExpense = userFinancials.expenses.reduce((sum, item) => sum + Number(item.amount), 0);
            const globalSavings = globalIncome - globalExpense;

            // Display Monthly
            if (monthlyIncomeDisplay) monthlyIncomeDisplay.textContent = currencyFormatter.format(monthlyIncome);
            if (monthlyExpenseDisplay) monthlyExpenseDisplay.textContent = currencyFormatter.format(monthlyExpense);
            if (monthlySavingsDisplay) {
                monthlySavingsDisplay.textContent = currencyFormatter.format(monthlySavings);
                monthlySavingsDisplay.style.color = monthlySavings >= 0 ? 'var(--primary-color)' : 'var(--danger-color)';
            }

            // Display Total
            if (totalIncomeDisplay) totalIncomeDisplay.textContent = currencyFormatter.format(globalIncome);
            if (totalExpenseDisplay) totalExpenseDisplay.textContent = currencyFormatter.format(globalExpense);
            if (totalSavingsDisplay) {
                totalSavingsDisplay.textContent = currencyFormatter.format(globalSavings);
                totalSavingsDisplay.style.color = globalSavings >= 0 ? 'var(--primary-color)' : 'var(--danger-color)';
            }

            // Transaction List
            renderTransactions(filteredIncomes, filteredExpenses);

            // Budget Alert
            if (monthlyIncome > 0 && monthlyExpense > monthlyIncome) {
                if (alertModal && !alertModal.dataset.shown) {
                    alertModal.classList.add('active');
                    alertModal.dataset.shown = "true";
                }
            } else if (alertModal) {
                alertModal.dataset.shown = "";
            }

            // --- Expense Comparison Logic ---
            const expenseTrendBtn = document.getElementById('expenseTrendBtn');
            const comparisonModal = document.getElementById('comparisonModal');

            // Calculate Previous Month Expenses
            let prevYear = selectedYear;
            let prevMonth = selectedMonth - 1;
            if (prevMonth < 0) {
                prevMonth = 11;
                prevYear = selectedYear - 1;
            }

            const prevExpenses = userFinancials.expenses.filter(item => {
                const d = new Date(item.date);
                return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
            });
            const prevMonthExpense = prevExpenses.reduce((sum, item) => sum + Number(item.amount), 0);

            if (expenseTrendBtn) {
                expenseTrendBtn.style.display = 'block'; // Always show if we have data or not, maybe just 0

                let trendIcon = "➖"; // Equal
                if (monthlyExpense > prevMonthExpense) trendIcon = "📈";
                if (monthlyExpense < prevMonthExpense) trendIcon = "📉";

                expenseTrendBtn.innerHTML = `<span>${trendIcon}</span>`;
                if (monthlyExpense > prevMonthExpense) {
                    expenseTrendBtn.style.color = "var(--danger-color)";
                    expenseTrendBtn.style.borderColor = "var(--danger-color)";
                } else if (monthlyExpense < prevMonthExpense) {
                    expenseTrendBtn.style.color = "var(--success-color)";
                    expenseTrendBtn.style.borderColor = "var(--success-color)";
                } else {
                    expenseTrendBtn.style.color = "var(--text-light)";
                    expenseTrendBtn.style.borderColor = "var(--glass-border)";
                }

                // Click Handler
                expenseTrendBtn.onclick = () => {
                    if (!comparisonModal) return;

                    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                    document.getElementById('compCurrentMonthName').textContent = `${months[selectedMonth]} ${selectedYear}`;
                    document.getElementById('compPrevMonthName').textContent = `${months[prevMonth]} ${prevYear}`;
                    document.getElementById('compCurrentAmount').textContent = currencyFormatter.format(monthlyExpense);
                    document.getElementById('compPrevAmount').textContent = currencyFormatter.format(prevMonthExpense);

                    const diff = monthlyExpense - prevMonthExpense;
                    const diffDisplay = document.getElementById('compDiffAmount');
                    diffDisplay.textContent = currencyFormatter.format(Math.abs(diff));
                    diffDisplay.style.color = diff > 0 ? "var(--danger-color)" : (diff < 0 ? "var(--success-color)" : "var(--text-light)");

                    const msgBox = document.getElementById('compMessage');
                    if (monthlyExpense > prevMonthExpense) {
                        msgBox.textContent = "Please spend carefully. Expenses are increasing.";
                        msgBox.style.backgroundColor = "rgba(239, 68, 68, 0.1)";
                        msgBox.style.color = "var(--danger-color)";
                    } else if (monthlyExpense < prevMonthExpense) {
                        msgBox.textContent = "Great! This month’s expenses are lower.";
                        msgBox.style.backgroundColor = "rgba(16, 185, 129, 0.1)";
                        msgBox.style.color = "var(--success-color)";
                    } else {
                        msgBox.textContent = "Your expenses are the same as last month.";
                        msgBox.style.backgroundColor = "rgba(0, 0, 0, 0.05)";
                        msgBox.style.color = "var(--text-color)";
                    }

                    comparisonModal.classList.add('active');
                };
            }

            // Save
            localStorage.setItem(DATA_KEY, JSON.stringify(userFinancials));
        };

        const renderTransactions = (incomes, expenses) => {
            if (!transactionList) return;
            transactionList.innerHTML = '';

            const allTransactions = [
                ...incomes.map(i => ({ ...i, type: 'income', originalIndex: userFinancials.incomes.indexOf(i) })),
                ...expenses.map(e => ({ ...e, type: 'expense', originalIndex: userFinancials.expenses.indexOf(e) }))
            ];

            allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

            if (allTransactions.length === 0) {
                transactionList.innerHTML = '<div style="text-align: center; color: var(--text-light); margin-top: 2rem;">No transactions for this month.</div>';
                return;
            }

            allTransactions.forEach(item => {
                const el = document.createElement('div');
                el.className = `transaction-item ${item.type}`;
                const isIncome = item.type === 'income';

                el.innerHTML = `
                    <div class="transaction-info">
                        <span class="transaction-title">${isIncome ? item.source : item.name}</span>
                        <span class="transaction-date">${new Date(item.date).toLocaleDateString()}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 1rem;">
                        <span class="transaction-amount ${item.type}">${isIncome ? '+' : '-'}${currencyFormatter.format(item.amount)}</span>
                        <div>
                            <button class="action-btn" onclick="editTransaction('${item.type}', ${item.originalIndex})">✏️</button>
                            <button class="action-btn delete" onclick="deleteTransaction('${item.type}', ${item.originalIndex})">🗑️</button>
                        </div>
                    </div>
                `;
                transactionList.appendChild(el);
            });
        };

        // --- Income Handlers ---
        if (incomeForm) {
            incomeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const source = incomeSourceInput.value;
                const amount = Number(incomeAmountInput.value);
                const date = incomeDateInput.value;
                const idx = incomeEditIndexInput.value;

                if (idx === "-1") {
                    userFinancials.incomes.push({ source, amount, date });
                } else {
                    userFinancials.incomes[idx] = { source, amount, date };
                }
                resetIncomeForm();
                updateDashboard();
            });
        }

        // --- Expense Handlers ---
        if (expenseForm) {
            expenseForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = expenseNameInput.value;
                const amount = Number(expenseAmountInput.value);
                const date = expenseDateInput.value;
                const idx = expenseEditIndexInput.value;

                if (idx === "-1") {
                    userFinancials.expenses.push({ name, amount, date });
                } else {
                    userFinancials.expenses[idx] = { name, amount, date };
                }
                resetExpenseForm();
                updateDashboard();
            });
        }

        // --- Reset Functions ---
        const resetIncomeForm = () => {
            if (!incomeForm) return;
            incomeForm.reset();
            incomeEditIndexInput.value = "-1";
            document.getElementById('incomeFormTitle').textContent = "Add Income";
            incomeSubmitBtn.textContent = "Add Income";
            incomeCancelEditBtn.classList.add('hidden');
            incomeDateInput.valueAsDate = new Date();
        };

        const resetExpenseForm = () => {
            if (!expenseForm) return;
            expenseForm.reset();
            expenseEditIndexInput.value = "-1";
            document.getElementById('expenseFormTitle').textContent = "Add Expense";
            expenseSubmitBtn.textContent = "Add Expense";
            expenseCancelEditBtn.classList.add('hidden');
            expenseDateInput.valueAsDate = new Date();
        };

        // --- Global Actions (Window Scope) ---
        window.editTransaction = (type, index) => {
            if (type === 'income') {
                const item = userFinancials.incomes[index];
                incomeSourceInput.value = item.source;
                incomeAmountInput.value = item.amount;
                incomeDateInput.value = item.date;
                incomeEditIndexInput.value = index;

                document.getElementById('incomeFormTitle').textContent = "Edit Income";
                incomeSubmitBtn.textContent = "Update";
                incomeCancelEditBtn.classList.remove('hidden');
                incomeSourceInput.focus();
            } else {
                const item = userFinancials.expenses[index];
                expenseNameInput.value = item.name;
                expenseAmountInput.value = item.amount;
                expenseDateInput.value = item.date;
                expenseEditIndexInput.value = index;

                document.getElementById('expenseFormTitle').textContent = "Edit Expense";
                expenseSubmitBtn.textContent = "Update";
                expenseCancelEditBtn.classList.remove('hidden');
                expenseNameInput.focus();
            }
        };

        window.deleteTransaction = (type, index) => {
            if (confirm('Delete this transaction?')) {
                if (type === 'income') {
                    userFinancials.incomes.splice(index, 1);
                } else {
                    userFinancials.expenses.splice(index, 1);
                }
                updateDashboard();
            }
        };

        if (incomeCancelEditBtn) incomeCancelEditBtn.addEventListener('click', resetIncomeForm);
        if (expenseCancelEditBtn) expenseCancelEditBtn.addEventListener('click', resetExpenseForm);

        // Logout
        // --- Menu Interactions ---
        const menuBtn = document.getElementById('menuBtn');
        const dropdownMenu = document.getElementById('dropdownMenu');

        if (menuBtn && dropdownMenu) {
            menuBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                dropdownMenu.classList.toggle('hidden');
            });

            document.addEventListener('click', () => {
                if (!dropdownMenu.classList.contains('hidden')) {
                    dropdownMenu.classList.add('hidden');
                }
            });
            dropdownMenu.addEventListener('click', (e) => e.stopPropagation());
        }

        // --- History Modal Logic ---
        const historyModal = document.getElementById('historyModal');
        const closeHistoryModalBtn = document.getElementById('closeHistoryModal');
        const historyListBody = document.getElementById('historyListBody');
        const historyModalTitle = document.getElementById('historyModalTitle');

        const historyModalTotal = document.getElementById('historyModalTotal');

        const openHistoryModal = (type) => {
            if (!historyModal) return;
            historyModal.classList.add('active');
            if (dropdownMenu) dropdownMenu.classList.add('hidden');

            let items = [];
            let title = "";
            let totalAmount = 0;
            let totalColor = "var(--text-light)";

            if (type === 'income') {
                title = "Income History";
                items = userFinancials.incomes.map((item, index) => ({ ...item, originalIndex: index })).sort((a, b) => new Date(b.date) - new Date(a.date));
                totalAmount = userFinancials.incomes.reduce((s, i) => s + Number(i.amount), 0);
                totalColor = "var(--success-color)";
            } else if (type === 'expense') {
                title = "Expense History";
                items = userFinancials.expenses.map((item, index) => ({ ...item, originalIndex: index })).sort((a, b) => new Date(b.date) - new Date(a.date));
                totalAmount = userFinancials.expenses.reduce((s, i) => s + Number(i.amount), 0);
                totalColor = "var(--danger-color)";
            } else if (type === 'savings') {
                title = "Savings History (Monthly)";
                // Global Totals for Savings
                const globalIncome = userFinancials.incomes.reduce((s, i) => s + Number(i.amount), 0);
                const globalExpense = userFinancials.expenses.reduce((s, i) => s + Number(i.amount), 0);
                totalAmount = globalIncome - globalExpense;
                totalColor = totalAmount >= 0 ? "var(--primary-color)" : "var(--danger-color)";

                // Aggregate by month for unique savings entries
                const allDates = [...userFinancials.incomes, ...userFinancials.expenses]
                    .map(i => i.date.substring(0, 7)) // YYYY-MM
                    .filter((v, i, a) => a.indexOf(v) === i); // Unique

                items = allDates.map(ym => {
                    const [y, m] = ym.split('-');
                    const inc = userFinancials.incomes.filter(i => i.date.startsWith(ym)).reduce((s, i) => s + Number(i.amount), 0);
                    const exp = userFinancials.expenses.filter(i => i.date.startsWith(ym)).reduce((s, i) => s + Number(i.amount), 0);
                    const net = inc - exp;
                    return {
                        date: `${ym}-01`, // for sorting
                        displayDate: new Date(y, m - 1).toLocaleString('default', { month: 'long', year: 'numeric' }),
                        amount: net,
                        description: net >= 0 ? "Net Savings" : "Net Deficit", // Description for savings
                        isSavings: true
                    };
                }).sort((a, b) => new Date(b.date) - new Date(a.date));
            }

            historyModalTitle.textContent = title;
            if (historyModalTotal) {
                historyModalTotal.textContent = `Total: ${currencyFormatter.format(totalAmount)}`;
                historyModalTotal.style.color = totalColor;
            }

            historyListBody.innerHTML = '';

            if (items.length === 0) {
                historyListBody.innerHTML = '<div style="text-align:center; color:var(--text-light); padding:2rem;">No records found.</div>';
                return;
            }

            items.forEach(item => {
                const row = document.createElement('div');
                row.className = 'history-row';

                let dateStr = "";
                if (item.isSavings) {
                    dateStr = item.displayDate;
                } else {
                    const d = new Date(item.date);
                    // Using full date: Day Month Year
                    dateStr = d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
                }

                let color = 'var(--text-color)';
                if (type === 'income') color = 'var(--success-color)';
                if (type === 'expense') color = 'var(--danger-color)';
                if (type === 'savings') color = item.amount >= 0 ? 'var(--primary-color)' : 'var(--danger-color)';

                const desc = item.source || item.name || item.description;

                let actionHtml = "";
                if (!item.isSavings) {
                    actionHtml = `
                    <button class="action-btn" onclick="historyEditTransaction('${type}', ${item.originalIndex})" title="Edit">
                        ✏️
                    </button>
                    <button class="action-btn delete" onclick="historyDeleteTransaction('${type}', ${item.originalIndex})" title="Delete" style="margin-left: 0.5rem;">
                        🗑️
                    </button>`;
                }

                row.innerHTML = `
                    <div class="history-date">${dateStr}</div>
                    <div class="history-desc">${desc}</div>
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span class="history-amount" style="color: ${color}">${currencyFormatter.format(item.amount)}</span>
                        ${actionHtml}
                    </div>
                 `;
                historyListBody.appendChild(row);
            });
        };

        window.historyEditTransaction = (type, index) => {
            historyModal.classList.remove('active');
            window.editTransaction(type, index);

            // Scroll to forms
            const formColumn = document.querySelector('.forms-column'); // Note: class might have changed in previous step, checking...
            // In Step 33, class 'forms-column' was removed. We have direct divs now inside main-content.
            // But 'editTransaction' sets focus to inputs, so scroll might not be strictly necessary if focus works,
            // but let's try to find the form.
            const form = type === 'income' ? document.getElementById('incomeForm') : document.getElementById('expenseForm');
            if (form) form.scrollIntoView({ behavior: 'smooth' });
        };

        window.historyDeleteTransaction = (type, index) => {
            if (confirm('Delete this transaction?')) {
                if (type === 'income') {
                    userFinancials.incomes.splice(index, 1);
                } else {
                    userFinancials.expenses.splice(index, 1);
                }
                updateDashboard(); // Saves to local storage and updates totals
                openHistoryModal(type); // Refresh the modal list
            }
        };

        if (closeHistoryModalBtn) {
            closeHistoryModalBtn.addEventListener('click', () => {
                historyModal.classList.remove('active');
            });
        }

        // Close modal on click outside
        if (historyModal) {
            historyModal.addEventListener('click', (e) => {
                if (e.target === historyModal) {
                    historyModal.classList.remove('active');
                }
            });
        }

        // Menu Listeners
        document.getElementById('menuIncomeHistory')?.addEventListener('click', () => openHistoryModal('income'));
        document.getElementById('menuExpenseHistory')?.addEventListener('click', () => openHistoryModal('expense'));
        document.getElementById('menuSavingsHistory')?.addEventListener('click', () => openHistoryModal('savings'));



        document.getElementById('menuLogout')?.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });

        // Initialize
        initFilters();
        resetIncomeForm();
        resetExpenseForm();
        updateDashboard();
    }
});

