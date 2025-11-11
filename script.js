// --- DOM Elements ---
const balanceDisplay = document.getElementById('balanceDisplay');
const amountInput = document.getElementById('amountInput');
const depositBtn = document.getElementById('depositBtn');
const withdrawBtn = document.getElementById('withdrawBtn');
const transactionHistoryBody = document.getElementById('transactionHistoryBody');

// --- "Database" ---
let balance;
let transactions = [];

// --- Functions ---

// Update the entire UI with the current state
function updateUI() {
    // Format balance to always have two decimal places
    balanceDisplay.textContent = `$${balance.toFixed(2)}`;
    
    // Clear the transaction history table
    transactionHistoryBody.innerHTML = '';
    
    // If no transactions, show a message
    if (transactions.length === 0) {
        transactionHistoryBody.innerHTML = '<tr><td colspan="3" style="text-align:center;">No transactions yet.</td></tr>';
        return;
    }
    
    // Populate the table with transactions, showing the newest first
    transactions.slice().reverse().forEach(tx => {
        const row = document.createElement('tr');
        const typeClass = tx.type === 'Deposit' ? 'deposit-row' : 'withdrawal-row';
        row.className = typeClass;
        
        row.innerHTML = `
            <td>${tx.type}</td>
            <td>$${tx.amount.toFixed(2)}</td>
            <td>${new Date(tx.date).toLocaleString()}</td>
        `;
        transactionHistoryBody.appendChild(row);
    });
}

// Handle a deposit transaction
function handleDeposit() {
    const amount = parseFloat(amountInput.value);
    
    // Validate the input
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive amount.');
        return;
    }
    
    balance += amount;
    
    const transaction = {
        type: 'Deposit',
        amount: amount,
        date: new Date()
    };
    transactions.push(transaction);
    
    saveToLocalStorage();
    updateUI();
    amountInput.value = ''; // Clear input field
}

// Handle a withdrawal transaction
function handleWithdraw() {
    const amount = parseFloat(amountInput.value);
    
    // Validate the input
    if (isNaN(amount) || amount <= 0) {
        alert('Please enter a valid positive amount.');
        return;
    }
    
    // Check for sufficient funds
    if (amount > balance) {
        alert('Insufficient funds for this withdrawal.');
        return;
    }
    
    balance -= amount;
    
    const transaction = {
        type: 'Withdrawal',
        amount: amount,
        date: new Date()
    };
    transactions.push(transaction);
    
    saveToLocalStorage();
    updateUI();
    amountInput.value = ''; // Clear input field
}

// --- Local Storage Persistence ---
function saveToLocalStorage() {
    localStorage.setItem('accountBalance', balance);
    localStorage.setItem('accountTransactions', JSON.stringify(transactions));
}

function loadFromLocalStorage() {
    const storedBalance = localStorage.getItem('accountBalance');
    const storedTransactions = localStorage.getItem('accountTransactions');
    
    // If no data exists (first-time user), set a default state
    if (storedBalance === null) {
        balance = 100.00; // Start with a default balance
    } else {
        balance = parseFloat(storedBalance);
    }
    
    if (storedTransactions) {
        transactions = JSON.parse(storedTransactions);
    } else {
        transactions = [];
    }
    
    updateUI();
}

// --- Event Listeners ---
depositBtn.addEventListener('click', handleDeposit);
withdrawBtn.addEventListener('click', handleWithdraw);
// Optional: Allow pressing Enter to deposit
amountInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        handleDeposit();
    }
});

// --- Initial Load ---
// Load data from storage as soon as the page loads
loadFromLocalStorage();