export default function renderWeakTopics(container, store) {
    const weakTopics = store.getWeakTopics(); // Already sorted by lowest accuracy first
    const history = store.getHistory(); // Sorted by newest first

    // Generate Insights
    let insightsHtml = '';
    const insights = [];

    if (weakTopics.length > 0) {
        // 1. Struggle most
        const worstTopic = weakTopics[0];
        if (worstTopic.accuracy < 50) {
            insights.push({
                icon: 'ph-warning',
                color: 'var(--accent-danger)',
                title: 'Primary Struggle',
                text: `You struggle the most with <strong>${worstTopic.name}</strong> (${worstTopic.accuracy}%). Prioritize this topic.`
            });
        }

        // 2. Strongest
        const bestTopic = [...weakTopics].sort((a, b) => b.accuracy - a.accuracy)[0];
        if (bestTopic.accuracy > 75) {
            insights.push({
                icon: 'ph-star',
                color: 'var(--accent-success)',
                title: 'Great Mastery',
                text: `Incredible work on <strong>${bestTopic.name}</strong>! Your accuracy is ${bestTopic.accuracy}%.`
            });
        }

        // 3. Improving Trend
        // Find a topic where the second half of attempts is better than the first half
        let improvingTopic = null;
        for (const topic of weakTopics) {
            if (topic.total < 4) continue; // Need enough data

            // Get chronological attempts (oldest first)
            const topicAttempts = history.filter(a => a.topic === topic.name).reverse();
            const half = Math.floor(topicAttempts.length / 2);
            const firstHalf = topicAttempts.slice(0, half);
            const secondHalf = topicAttempts.slice(half);

            const firstAcc = firstHalf.filter(a => a.correctness).length / firstHalf.length;
            const secondAcc = secondHalf.filter(a => a.correctness).length / secondHalf.length;

            if (secondAcc > firstAcc && (secondAcc - firstAcc) >= 0.2) {
                improvingTopic = topic.name;
                break;
            }
        }

        if (improvingTopic) {
            insights.push({
                icon: 'ph-trend-up',
                color: 'var(--accent-primary)',
                title: 'Improving Trend',
                text: `Your accuracy in <strong>${improvingTopic}</strong> is steadily improving. Keep it up!`
            });
        }
    }

    if (insights.length > 0) {
        insightsHtml = `
            <div class="card" style="margin-bottom: 32px; background: linear-gradient(135deg, rgba(36, 41, 51, 0.4), rgba(24, 27, 33, 0.8));">
                <h2 style="font-size: 18px; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph-fill ph-lightbulb" style="color: var(--accent-primary);"></i> AI Insights
                </h2>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
                    ${insights.map(i => `
                        <div style="display: flex; gap: 12px; align-items: flex-start; padding: 16px; background: rgba(0,0,0,0.2); border-radius: var(--border-radius-md); border-left: 3px solid ${i.color};">
                            <i class="ph-fill ${i.icon}" style="font-size: 24px; color: ${i.color}; margin-top: 2px;"></i>
                            <div>
                                <h4 style="font-size: 14px; font-weight: 600; margin-bottom: 4px; color: ${i.color};">${i.title}</h4>
                                <p style="font-size: 14px; color: var(--text-primary); line-height: 1.4;">${i.text}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    container.innerHTML = `
        <div style="margin-bottom: 32px;">
            <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">Analytics & Weak Topics</h1>
            <p style="color: var(--text-secondary);">Visualize your mastery across subjects. Topics are sorted from weakest to strongest.</p>
        </div>

        ${insightsHtml}
        
        <div style="display: flex; flex-direction: column; gap: 20px;">
            ${weakTopics.length > 0 ? weakTopics.map((topic, index) => {
        const isWeak = topic.accuracy < 50;
        const isModerate = topic.accuracy >= 50 && topic.accuracy <= 75;
        const isStrong = topic.accuracy > 75;

        let statusColor = isWeak ? 'var(--accent-danger)' : (isModerate ? 'var(--accent-warning)' : 'var(--accent-success)');
        let statusLabel = isWeak ? 'Weak' : (isModerate ? 'Moderate' : 'Strong');
        let statusIcon = isWeak ? 'ph-warning-circle' : (isModerate ? 'ph-minus-circle' : 'ph-check-circle');

        return `
                <div class="card" style="padding: 24px; animation: fadeIn 0.4s ${index * 0.05}s ease-out both; position: relative; overflow: hidden;">
                    <!-- Subtle background glow for very weak topics -->
                    ${isWeak ? `<div style="position: absolute; top:0; left:0; bottom:0; width: 4px; background: ${statusColor};"></div>` : ''}

                    <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 20px;">
                        
                        <div style="flex: 1; min-width: 200px;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 12px;">
                                <div>
                                    <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px; letter-spacing: 0.5px; text-transform: uppercase;">${topic.subject}</div>
                                    <h3 style="font-size: 20px; font-weight: 600;">${topic.name}</h3>
                                </div>
                                <div style="text-align: right;">
                                    <div style="font-size: 28px; font-weight: 800; color: ${statusColor}; line-height: 1;">${topic.accuracy}%</div>
                                    <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px; display: flex; align-items: center; justify-content: flex-end; gap: 4px;">
                                        <i class="ph-fill ${statusIcon}" style="color: ${statusColor};"></i> ${statusLabel}
                                    </div>
                                </div>
                            </div>

                            <!-- Progress Bar -->
                            <div style="width: 100%; height: 10px; background: rgba(255,255,255,0.05); border-radius: 100px; overflow: hidden; margin-bottom: 12px;">
                                <div style="width: ${topic.accuracy}%; height: 100%; background: ${statusColor}; border-radius: 100px; box-shadow: 0 0 10px ${statusColor}; transition: width 1s ease-out;"></div>
                            </div>

                            <div style="font-size: 13px; color: var(--text-secondary);">
                                Based on <strong>${topic.total}</strong> practice attempt${topic.total === 1 ? '' : 's'}. 
                                ${topic.correct} correct, ${topic.total - topic.correct} incorrect.
                            </div>
                        </div>

                        <div style="display: flex; flex-direction: column; gap: 12px; min-width: 160px;">
                            <a href="#/practice" class="btn ${isWeak ? 'btn-primary' : 'btn-secondary'}" style="width: 100%;">
                                Practice <i class="ph ph-arrow-right"></i>
                            </a>
                        </div>
                    </div>
                </div>
                `;
    }).join('') : `
                <div class="card" style="text-align: center; padding: 80px 20px;">
                    <i class="ph-fill ph-chart-bar" style="font-size: 64px; color: var(--text-tertiary); margin-bottom: 24px;"></i>
                    <h2 style="font-size: 24px; margin-bottom: 8px;">No Data Available</h2>
                    <p style="color: var(--text-secondary); max-width: 400px; margin: 0 auto;">Memory system is empty. Complete practice sessions to unlock AI insights and weak topic analytics.</p>
                    <a href="#/practice" class="btn btn-primary" style="margin-top: 32px; padding: 12px 24px;">Go to Practice</a>
                </div>
            `}
        </div>
    `;
}
