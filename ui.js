// UIモジュール Final Ver. (レイアウト崩れ修正)
const UI = {
    appContainer: document.getElementById('app-container'),
    _monthlyPieChart: null,
    _yearlyBarChart: null,
    _yearlyPieChart: null,

    createLayout: () => `
        <div class="month-selector">
            <button id="prev-month-btn">＜ 前の月</button>
            <h1 id="current-month-display"></h1>
            <button id="next-month-btn">次の月 ＞</button>
        </div>
        <div class="main-layout">
            <div class="left-column">
                <div class="card">
                    <h2 id="form-title">支出を記録</h2>
                    <form id="kakeibo-form">
                        <label for="date">日付:</label>
                        <input type="date" id="date" required>
                        <label for="category">カテゴリ:</label>
                        <select id="category" required>
                            <option value="食費">食費</option>
                            <option value="日用品">日用品</option>
                            <option value="交通費">交通費</option>
                            <option value="趣味">趣味</option>
                            <option value="その他">その他</option>
                        </select>
                        <label for="amount">金額:</label>
                        <input type="number" id="amount" placeholder="例: 1000" required>
                        <label for="memo">内容:</label>
                        <input type="text" id="memo" placeholder="例: スーパーで買い物">
                        <button type="submit" class="submit-button" id="form-submit-btn">記録する</button>
                    </form>
                </div>
            </div>
            <div class="right-column">
                <div class="dashboard-tabs">
                    <button class="tab-button active" data-tab="monthly">月間</button>
                    <button class="tab-button" data-tab="yearly">年間</button>
                </div>
                <!-- 月間ダッシュボード -->
                <div id="monthly-dashboard" class="tab-content active">
                    <div class="card dashboard-card">
                        <h2>今月の状況</h2>
                        <div class="budget-display">
                            <h3>予算額</h3>
                            <span id="budget-amount"></span>
                            <form id="budget-form" class="budget-input-form">
                                <input type="number" id="budget-input" placeholder="新しい予算額">
                                <button type="submit" class="submit-button">設定</button>
                            </form>
                        </div>
                        <div class="progress-bar-container">
                            <div class="progress-bar" id="progress-bar"></div>
                        </div>
                        <p id="budget-status"></p>
                    </div>
                    <div class="card dashboard-card">
                        <h2>カテゴリ別支出（月間）</h2>
                        <canvas id="monthly-category-pie-chart"></canvas>
                        <a href="#" id="csv-export-monthly" class="csv-export-button">この月のデータをCSV出力</a>
                    </div>
                </div>
                <!-- 年間ダッシュボード -->
                <div id="yearly-dashboard" class="tab-content">
                    <div class="card dashboard-card">
                        <h2>月別支出（年間）</h2>
                        <canvas id="yearly-monthly-bar-chart"></canvas>
                    </div>
                    <div class="card dashboard-card">
                        <h2>カテゴリ別支出（年間）</h2>
                        <canvas id="yearly-category-pie-chart"></canvas>
                        <a href="#" id="csv-export-yearly" class="csv-export-button">この年のデータをCSV出力</a>
                    </div>
                </div>
                <div class="card">
                    <h2>支出リスト（月間）</h2>
                    <ul id="kakeibo-list"></ul>
                    <button id="reset-all-data-btn">全データリセット</button>
                </div>
            </div>
        </div>
    `,

    render: (appState) => {
        // ... (このrender関数の中身は前回のコードと全く同じです)
        document.getElementById('current-month-display').textContent = `${appState.currentDate.getFullYear()}年 ${appState.currentDate.getMonth() + 1}月`;
        const monthData = appState.getCurrentMonthData();
        const budgetAmountDisplay = document.getElementById('budget-amount'); if (monthData.budget > 0) { budgetAmountDisplay.textContent = `${monthData.budget.toLocaleString()}円`; const totalSpending = monthData.transactions.reduce((sum, t) => sum + t.amount, 0); const remaining = monthData.budget - totalSpending; const percentage = Math.min((totalSpending / monthData.budget) * 100, 100) || 0; document.getElementById('progress-bar').style.width = percentage + '%'; document.getElementById('budget-status').textContent = remaining >= 0 ? `あと ${remaining.toLocaleString()} 円` : `${Math.abs(remaining).toLocaleString()} 円オーバー`; } else { budgetAmountDisplay.textContent = '予算未設定'; document.getElementById('progress-bar').style.width = '0%'; document.getElementById('budget-status').textContent = '予算を設定してください'; }
        const listElement = document.getElementById('kakeibo-list');
        listElement.innerHTML = monthData.transactions.map(t => `<li data-id="${t.id}"><div class="list-item-main"><strong>${t.category}</strong><span>${t.date} - ${t.memo}</span></div><div class="list-item-actions"><span>${t.amount.toLocaleString()}円</span><button class="action-button edit-btn" data-id="${t.id}">修正</button><button class="action-button delete-btn" data-id="${t.id}">削除</button></div></li>`).join('');
        const formTitle = document.getElementById('form-title'); const formSubmitBtn = document.getElementById('form-submit-btn'); if (appState.editingTransactionId) { formTitle.textContent = '支出を修正'; formSubmitBtn.textContent = '更新する'; } else { formTitle.textContent = '支出を記録'; formSubmitBtn.textContent = '記録する'; }
        const monthlyCategoryTotals = appState.getCategoryTotalsForMonth(); if (UI._monthlyPieChart) UI._monthlyPieChart.destroy(); UI._monthlyPieChart = new Chart(document.getElementById('monthly-category-pie-chart'), { type: 'pie', data: { labels: Object.keys(monthlyCategoryTotals), datasets: [{ data: Object.values(monthlyCategoryTotals), backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'] }] }, options: { responsive: true } });
        const yearlyMonthlyTotals = appState.getMonthlyTotalsForYear(); if (UI._yearlyBarChart) UI._yearlyBarChart.destroy(); UI._yearlyBarChart = new Chart(document.getElementById('yearly-monthly-bar-chart'), { type: 'bar', data: { labels: Object.keys(yearlyMonthlyTotals), datasets: [{ label: '月別支出', data: Object.values(yearlyMonthlyTotals), backgroundColor: '#36A2EB' }] }, options: { responsive: true, scales: { y: { beginAtZero: true } } } });
        const yearlyCategoryTotals = appState.getCategoryTotalsForYear(); if (UI._yearlyPieChart) UI._yearlyPieChart.destroy(); UI._yearlyPieChart = new Chart(document.getElementById('yearly-category-pie-chart'), { type: 'pie', data: { labels: Object.keys(yearlyCategoryTotals), datasets: [{ data: Object.values(yearlyCategoryTotals), backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'] }] }, options: { responsive: true } });
    },
    
    initialize: () => {
        // ▼▼▼ ここが修正点です ▼▼▼
        // 以前はヘルパー関数を呼び出していましたが、単純にcreateLayoutのHTMLを直接挿入する方法に戻します。
        // これにより、HTML構造の欠落を防ぎ、確実にすべての要素が描画されます。
        UI.appContainer.innerHTML = UI.createLayout();
    }
};