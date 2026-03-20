export default function renderProgress(container, store) {
    const stats = store.getStats();

    // Group attempts by date
    const history = store.getHistory();
    const attemptsByDate = {};
    history.forEach(attempt => {
        const dateStr = new Date(attempt.timestamp).toLocaleDateString();
        if (!attemptsByDate[dateStr]) {
            attemptsByDate[dateStr] = { total: 0, correct: 0 };
        }
        attemptsByDate[dateStr].total++;
        if (attempt.correctness) {
            attemptsByDate[dateStr].correct++;
        }
    });

    // Create a simple visual text chart for daily trend
    const dailyTrendHTML = Object.entries(attemptsByDate).slice(0, 10).map(([date, data]) => {
        const acc = Math.round((data.correct / data.total) * 100);
        return `
            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 12px;">
                <div style="width: 100px; font-size: 14px; color: var(--text-secondary);">${date}</div>
                <div style="flex: 1; height: 24px; background: var(--bg-surface-hover); border-radius: var(--border-radius-sm); position: relative; overflow: hidden;">
                    <div style="position: absolute; left: 0; top: 0; height: 100%; width: ${acc}%; background: linear-gradient(90deg, var(--accent-primary-hover), var(--accent-primary)); border-radius: var(--border-radius-sm);"></div>
                </div>
                <div style="width: 40px; text-align: right; font-weight: 600;">${acc}%</div>
                <div style="width: 60px; text-align: right; font-size: 12px; color: var(--text-secondary);">${data.total} atmp</div>
            </div>
        `;
    }).reverse().join('');

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 24px;">
            <div class="card">
                <h3 style="font-size: 16px; margin-bottom: 24px; color: var(--text-secondary);"><i class="ph ph-chart-bar"></i> Overall Mastery</h3>
                
                <div style="position: relative; width: 200px; height: 200px; margin: 0 auto; display: flex; align-items: center; justify-content: center; border-radius: 50%; border: 16px solid var(--bg-surface-hover);">
                    <div style="
                        position: absolute;
                        top: -16px; left: -16px; right: -16px; bottom: -16px;
                        border-radius: 50%;
                        border: 16px solid transparent;
                        border-top-color: var(--accent-primary);
                        border-right-color: ${stats.accuracy > 25 ? 'var(--accent-primary)' : 'transparent'};
                        border-bottom-color: ${stats.accuracy > 50 ? 'var(--accent-primary)' : 'transparent'};
                        border-left-color: ${stats.accuracy > 75 ? 'var(--accent-primary)' : 'transparent'};
                        transform: rotate(45deg);
                    "></div>
                    <div style="text-align: center;">
                        <div style="font-size: 48px; font-weight: 800; color: var(--text-primary); line-height: 1;">${stats.accuracy || 0}%</div>
                        <div style="font-size: 14px; color: var(--text-secondary); margin-top: 4px;">Accuracy</div>
                    </div>
                </div>
                <p style="text-align: center; margin-top: 24px; color: var(--text-secondary);">
                    Based on <strong>${stats.total}</strong> total questions answered.
                </p>
            </div>
            
            <div class="card">
                <h3 style="font-size: 16px; margin-bottom: 24px; color: var(--text-secondary);"><i class="ph ph-trend-up"></i> Daily Trend (Last 10 Days)</h3>
                ${dailyTrendHTML || '<div style="text-align: center; color: var(--text-tertiary); padding: 40px 0;">No practice data yet.</div>'}
            </div>
        </div>

        <div class="card">
            <h3 style="font-size: 16px; margin-bottom: 24px; color: var(--text-secondary);"><i class="ph ph-folders"></i> Subject Breakdown</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
                ${Object.keys(stats.topics || {}).length > 0 ? Object.entries(stats.topics).map(([topic, data]) => `
                    <div style="background: var(--bg-surface-hover); padding: 16px; border-radius: var(--border-radius-md); border: 1px solid var(--border-color);">
                        <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 4px;">${data.subject}</div>
                        <div style="font-weight: 600; margin-bottom: 12px;">${topic}</div>
                        <div style="display: flex; justify-content: space-between; align-items: center;">
                            <span style="font-size: 24px; font-weight: 700; color: ${data.accuracy >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)'};">${data.accuracy}%</span>
                            <span style="font-size: 14px; color: var(--text-secondary);">${data.total} attempts</span>
                        </div>
                    </div>
                `).join('') : '<p style="color: var(--text-tertiary);">No data.</p>'}
            </div>
        </div>
    `;
}
