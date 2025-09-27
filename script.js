let transactions = [];
let categories = [
    {name: 'Food', icon: '🍔'},
    {name: 'Transport', icon: '🚗'},
    {name: 'Bills', icon: '💡'},
    {name: 'Entertainment', icon: '🎬'}
];
let balance = 5000;

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(nav => nav.classList.remove('active'));
        document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
        
        item.classList.add('active');
        document.getElementById(item.dataset.section).classList.add('active');
    });
});

function addTransaction() {
    const date = document.getElementById('transactionDate').value;
    const category = document.getElementById('transactionCategory').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const type = document.getElementById('transactionType').value;
    
    if (!date || !amount) return alert('Please fill all fields');
    
    const transaction = {id: Date.now(), date, category, amount, type};
    transactions.push(transaction);
    
    if (type === 'Income') balance += amount;
    else balance -= amount;
    
    updateDashboard();
    document.getElementById('transactionDate').value = '';
    document.getElementById('transactionAmount').value = '';
}

function deleteTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (transaction.type === 'Income') balance -= transaction.amount;
    else balance += transaction.amount;
    
    transactions = transactions.filter(t => t.id !== id);
    updateDashboard();
}

function addCategory() {
    const name = document.getElementById('newCategoryName').value;
    const icon = document.getElementById('newCategoryIcon').value;
    
    if (!name || !icon) return alert('Please fill all fields');
    
    categories.push({name, icon});
    updateCategories();
    document.getElementById('newCategoryName').value = '';
    document.getElementById('newCategoryIcon').value = '';
}

function updateDashboard() {
    const income = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;
    
    const categorySpending = {};
    transactions.filter(t => t.type === 'Expense').forEach(t => {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
    });
    
    const topCategory = Object.keys(categorySpending).reduce((a, b) => 
        categorySpending[a] > categorySpending[b] ? a : b, 'None');
    
    document.querySelector('.balance').textContent = `Balance: $${balance}`;
    document.querySelector('.income').innerHTML = `📈 Total Income: $${income}`;
    document.querySelector('.expenses').innerHTML = `💸 Total Spent: $${expenses}`;
    document.querySelector('.savings').innerHTML = `💰 Savings %: ${savingsRate}%`;
    document.querySelector('.top-category').innerHTML = `🍔 Top Spending: ${topCategory}`;
    
    updateTransactionList();
    updateSpendingChart(categorySpending, expenses);
    updateReports();
    updateCategories();
}

function updateTransactionList() {
    const tbody = document.getElementById('transactionList');
    tbody.innerHTML = transactions.map(t => `
        <tr>
            <td>${t.date}</td>
            <td>${categories.find(c => c.name === t.category)?.icon || ''} ${t.category}</td>
            <td>$${t.amount}</td>
            <td>${t.type === 'Income' ? '📈' : '💸'} ${t.type}</td>
            <td><button onclick="deleteTransaction(${t.id})">❌</button></td>
        </tr>
    `).join('');
}

function updateSpendingChart(categorySpending, totalExpenses) {
    const chart = document.getElementById('spendingChart');
    chart.innerHTML = Object.entries(categorySpending).map(([category, amount]) => {
        const percentage = Math.round((amount / totalExpenses) * 100) || 0;
        const icon = categories.find(c => c.name === category)?.icon || '';
        return `
            <div class="progress-item">
                <span>${icon} ${category} ${percentage}%</span>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${percentage}%; background-color: #${Math.floor(Math.random()*16777215).toString(16)}"></div>
                </div>
            </div>
        `;
    }).join('');
}

function updateCategories() {
    const categorySpending = {};
    transactions.filter(t => t.type === 'Expense').forEach(t => {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
    });
    
    const grid = document.getElementById('categoryGrid');
    grid.innerHTML = categories.map(cat => `
        <div class="category-card">${cat.icon} ${cat.name} - $${categorySpending[cat.name] || 0}</div>
    `).join('');
    
    const select = document.getElementById('transactionCategory');
    select.innerHTML = categories.map(cat => `
        <option value="${cat.name}">${cat.icon} ${cat.name}</option>
    `).join('');
}

function updateReports() {
    const totalTransactions = transactions.length;
    const expenses = transactions.filter(t => t.type === 'Expense').reduce((sum, t) => sum + t.amount, 0);
    const income = transactions.filter(t => t.type === 'Income').reduce((sum, t) => sum + t.amount, 0);
    const avgDaily = totalTransactions > 0 ? Math.round(expenses / 30) : 0;
    const savingsRate = income > 0 ? Math.round(((income - expenses) / income) * 100) : 0;
    
    document.getElementById('reportSummary').innerHTML = `
        <h3>Monthly Summary</h3>
        <p>📊 Total Transactions: ${totalTransactions}</p>
        <p>💰 Average Daily Spending: $${avgDaily}</p>
        <p>📈 Savings Rate: ${savingsRate}%</p>
    `;
}

function saveSettings() {
    const profileName = document.getElementById('profileName').value;
    const monthlyBudget = document.getElementById('monthlyBudget').value;
    balance = parseFloat(document.getElementById('initialBalance').value);
    
    document.querySelector('.profile').textContent = profileName;
    updateDashboard();
    alert('✅ Settings saved successfully!');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
    updateDashboard();
});