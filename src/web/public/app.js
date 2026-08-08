// AI Visibility Optimizer - Dashboard App

let currentAnalysis = null;

async function analyzeUrl() {
    const url = document.getElementById('urlInput').value.trim();
    if (!url) {
        alert('لطفا آدرس وبسایت را وارد کنید');
        return;
    }

    showLoading();
    hideResults();

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        if (!response.ok) {
            throw new Error('خطا در تحلیل');
        }

        const analysis = await response.json();
        currentAnalysis = analysis;
        displayResults(analysis);
    } catch (error) {
        alert('خطا: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function quickCheck() {
    const url = document.getElementById('urlInput').value.trim();
    if (!url) {
        alert('لطفا آدرس وبسایت را وارد کنید');
        return;
    }

    showLoading();
    hideResults();

    try {
        const response = await fetch('/api/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url })
        });

        if (!response.ok) {
            throw new Error('خطا در تحلیل');
        }

        const analysis = await response.json();
        currentAnalysis = analysis;
        displayResults(analysis);
    } catch (error) {
        alert('خطا: ' + error.message);
    } finally {
        hideLoading();
    }
}

function displayResults(analysis) {
    showResults();

    // Update main score
    const score = analysis.score.total;
    document.getElementById('scoreValue').textContent = score;
    document.querySelector('.score-circle').style.setProperty('--score', score + '%');
    
    // Color based on score
    const scoreColor = score >= 70 ? '#96c93d' : score >= 40 ? '#ffd93d' : '#ff6b6b';
    document.querySelector('.score-circle').style.background = 
        `conic-gradient(${scoreColor} 0%, ${scoreColor} ${score}%, rgba(255,255,255,0.1) ${score}%)`;

    // Update category scores
    updateCategory('crawler', analysis.score.crawlerAccess);
    updateCategory('data', analysis.score.structuredData);
    updateCategory('content', analysis.score.contentQuality);
    updateCategory('tech', analysis.score.technical);

    // Update crawlers list
    updateCrawlersList(analysis.robots.aiCrawlers);

    // Update files list
    updateFilesList(analysis);

    // Update schema list
    updateSchemaList(analysis);

    // Update issues list
    updateIssuesList(analysis.issues);
}

function updateCategory(type, score) {
    const iconEl = document.getElementById(type + 'Icon');
    const scoreEl = document.getElementById(type + 'Score');
    
    scoreEl.textContent = score + '/100';
    iconEl.textContent = score >= 70 ? '✅' : score >= 40 ? '⚠️' : '❌';
}

function updateCrawlersList(crawlers) {
    const container = document.getElementById('crawlersList');
    container.innerHTML = '';

    const importantCrawlers = ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Meta-ExternalAgent'];
    
    const filtered = crawlers.filter(c => importantCrawlers.includes(c.crawler));
    
    for (const crawler of filtered) {
        const div = document.createElement('div');
        div.className = 'crawler-item';
        div.innerHTML = `
            <span>${crawler.crawler}</span>
            <span class="${crawler.allowed ? 'status-ok' : 'status-fail'}">
                ${crawler.allowed ? '✅ مجاز' : '❌ مسدود'}
            </span>
        `;
        container.appendChild(div);
    }
}

function updateFilesList(analysis) {
    const container = document.getElementById('filesList');
    container.innerHTML = '';

    const files = [
        { name: 'robots.txt', exists: analysis.robots.exists },
        { name: 'llms.txt', exists: analysis.llmsTxt.exists },
        { name: 'agents.json', exists: analysis.agentsJson.exists }
    ];

    for (const file of files) {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.innerHTML = `
            <span>${file.name}</span>
            <span class="${file.exists ? 'status-ok' : 'status-fail'}">
                ${file.exists ? '✅ موجود' : '❌ ناموجود'}
            </span>
        `;
        container.appendChild(div);
    }
}

function updateSchemaList(analysis) {
    const container = document.getElementById('schemaList');
    container.innerHTML = '';

    const schemas = [
        { name: 'Schema.org JSON-LD', exists: analysis.schema.exists },
        { name: 'Open Graph', exists: analysis.openGraph.exists },
        { name: 'Twitter Cards', exists: analysis.twitterCards.exists }
    ];

    for (const schema of schemas) {
        const div = document.createElement('div');
        div.className = 'schema-item';
        div.innerHTML = `
            <span>${schema.name}</span>
            <span class="${schema.exists ? 'status-ok' : 'status-fail'}">
                ${schema.exists ? '✅ موجود' : '❌ ناموجود'}
            </span>
        `;
        container.appendChild(div);
    }
}

function updateIssuesList(issues) {
    const container = document.getElementById('issuesList');
    container.innerHTML = '';

    if (issues.length === 0) {
        container.innerHTML = '<p class="status-ok">✅ مشکلی یافت نشد</p>';
        return;
    }

    for (const issue of issues.slice(0, 5)) {
        const div = document.createElement('div');
        div.className = 'issue-item';
        const icon = issue.severity === 'critical' ? '🔴' : 
                     issue.severity === 'high' ? '🟠' : 
                     issue.severity === 'medium' ? '🟡' : '🔵';
        div.innerHTML = `
            <span>${icon} ${issue.title}</span>
        `;
        container.appendChild(div);
    }

    if (issues.length > 5) {
        const div = document.createElement('div');
        div.className = 'issue-item';
        div.innerHTML = `<span style="color: #8892b0;">و ${issues.length - 5} مشکل دیگر...</span>`;
        container.appendChild(div);
    }
}

async function generateFiles() {
    if (!currentAnalysis) {
        alert('ابتدا یک URL تحلیل کنید');
        return;
    }

    const url = document.getElementById('urlInput').value.trim();

    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, options: { all: true } })
        });

        if (!response.ok) {
            throw new Error('خطا در تولید فایل‌ها');
        }

        const result = await response.json();
        displayGeneratedFiles(result.files);
    } catch (error) {
        alert('خطا: ' + error.message);
    }
}

function displayGeneratedFiles(files) {
    const container = document.getElementById('generated');
    const filesList = document.getElementById('generatedFiles');
    
    container.classList.remove('hidden');
    filesList.innerHTML = '';

    for (const [filename, content] of Object.entries(files)) {
        if (content) {
            const div = document.createElement('div');
            div.className = 'generated-file';
            div.innerHTML = `
                <span>📄 ${filename}</span>
                <small style="color: #8892b0; margin-right: auto;">${content.length} کاراکتر</small>
            `;
            filesList.appendChild(div);
        }
    }
}

async function startMonitor() {
    const url = document.getElementById('urlInput').value.trim();
    if (!url) {
        alert('ابتدا یک URL وارد کنید');
        return;
    }

    try {
        const response = await fetch('/api/monitor/start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url, interval: 3600 })
        });

        if (!response.ok) {
            throw new Error('خطا در شروع مانیتورینگ');
        }

        const result = await response.json();
        alert('مانیتورینگ شروع شد! هر ساعت بررسی می‌شود.');
    } catch (error) {
        alert('خطا: ' + error.message);
    }
}

function showLoading() {
    document.getElementById('loading').classList.remove('hidden');
}

function hideLoading() {
    document.getElementById('loading').classList.add('hidden');
}

function showResults() {
    document.getElementById('results').classList.remove('hidden');
}

function hideResults() {
    document.getElementById('results').classList.add('hidden');
}

// Handle Enter key
document.getElementById('urlInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        analyzeUrl();
    }
});
