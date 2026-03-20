export default function renderDashboard(container, store) {
    const stats = store.getStats();
    const history = store.getHistory();
    const recentMistakes = history.filter(a => !a.correctness).slice(0, 3);
    const weakTopics = store.getWeakTopics();
    const suggestedTopic = weakTopics.length > 0 ? weakTopics[0] : null;

    // Smart Study Plan Generation
    let studyPlanText = "You're all caught up! Practice any topic to keep your skills sharp.";
    let planColor = "var(--text-secondary)";

    if (suggestedTopic) {
        let studyPlanDifficulty = "Medium";
        if (suggestedTopic.accuracy < 50) studyPlanDifficulty = "Easy";
        else if (suggestedTopic.accuracy >= 75) studyPlanDifficulty = "Hard";

        let studyPlanMistakeType = "core concepts";
        const topicMistakes = history.filter(a => !a.correctness && a.topic === suggestedTopic.name);

        if (topicMistakes.length > 0) {
            const counts = {};
            topicMistakes.forEach(m => {
                const type = typeof m.mistakeType === 'string' && m.mistakeType !== 'None' ? m.mistakeType : 'Logic';
                counts[type] = (counts[type] || 0) + 1;
            });
            const topMistake = Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
            studyPlanMistakeType = topMistake.toLowerCase() + "s";
        }

        studyPlanText = `Focus on <strong style="color: var(--text-primary);">${suggestedTopic.name}</strong> today. Solve 3 <span style="background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; color: var(--accent-primary); font-size: 14px;">${studyPlanDifficulty.toLowerCase()}</span> questions and revise <strong>${studyPlanMistakeType}</strong>.`;
        planColor = "var(--accent-primary)";
    }

    container.innerHTML = `
        <!-- Smart Study Plan Section -->
        <div class="card" style="margin-bottom: 24px; padding: 32px; background: linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(0, 0, 0, 0.4)); border: 1px solid rgba(99, 102, 241, 0.3); position: relative; overflow: hidden;">
            <div style="position: absolute; top: -50px; right: -50px; width: 150px; height: 150px; background: var(--accent-primary); filter: blur(100px); opacity: 0.3; border-radius: 50%;"></div>
            
            <div style="display: flex; align-items: flex-start; gap: 20px;">
                <div style="background: rgba(99, 102, 241, 0.2); width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid rgba(99, 102, 241, 0.4);">
                    <i class="ph-fill ph-target" style="font-size: 32px; color: var(--accent-primary);"></i>
                </div>
                <div>
                    <h2 style="font-size: 24px; font-weight: 700; color: var(--text-primary); margin-bottom: 8px;">Smart Study Plan</h2>
                    <p style="font-size: 17px; color: var(--text-secondary); line-height: 1.5; max-width: 800px; margin-bottom: 24px;">
                        ${studyPlanText}
                    </p>
                    <a href="#/practice" class="btn btn-primary" style="padding: 12px 24px; font-size: 15px; font-weight: 600; box-shadow: 0 4px 14px rgba(99, 102, 241, 0.4);">
                        <i class="ph-bold ph-play"></i> Execute Study Plan
                    </a>
                </div>
            </div>
        </div>

        <!-- Metrics Grid -->
        <div class="dashboard-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-bottom: 24px;">
            <div class="card stat-card" style="padding: 24px; display: flex; flex-direction: column; justify-content: center;">
                <h3 style="color: var(--text-secondary); font-size: 14px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph-fill ph-stack"></i> Total Questions
                </h3>
                <div style="font-size: 40px; font-weight: 800; margin-top: 12px; color: var(--text-primary);">${stats.total}</div>
            </div>
            <div class="card stat-card" style="padding: 24px; display: flex; flex-direction: column; justify-content: center;">
                <h3 style="color: var(--text-secondary); font-size: 14px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph-fill ph-crosshair"></i> Overall Accuracy
                </h3>
                <div style="font-size: 40px; font-weight: 800; margin-top: 12px; color: ${stats.accuracy >= 70 ? 'var(--accent-success)' : stats.accuracy >= 40 ? 'var(--accent-warning)' : 'var(--accent-danger)'}; display: flex; align-items: baseline; gap: 4px;">
                    ${stats.accuracy || 0}<span style="font-size: 24px;">%</span>
                </div>
            </div>
        </div>

        <!-- Recent Mistakes -->
        <div class="card" style="margin-bottom: 24px;">
            <h2 style="font-size: 18px; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;"><i class="ph-fill ph-brain"></i> Memory Recall: Recent Mistakes</h2>
            ${recentMistakes.length > 0 ? `
                <div style="display: flex; flex-direction: column; gap: 12px;">
                    ${recentMistakes.map(m => `
                        <div style="padding: 16px; background: rgba(239, 68, 68, 0.05); border-left: 4px solid var(--accent-danger); border-radius: 0 8px 8px 0;">
                            <div style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px;">${m.topic} • ${new Date(m.timestamp).toLocaleDateString()}</div>
                            <div style="font-weight: 500; margin-bottom: 8px;">${m.question}</div>
                            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; font-size: 14px;">
                                <div><span style="color: var(--text-secondary);">You answered:</span> <span style="color: var(--text-primary); text-decoration: line-through;">${m.userAnswer}</span></div>
                                <div><span style="color: var(--text-secondary);">Correct:</span> <span style="color: var(--accent-success);">${m.correctAnswer}</span></div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : `
                <div style="padding: 32px; text-align: center; color: var(--text-secondary); background: var(--bg-surface-hover); border-radius: var(--border-radius-md);">
                    <i class="ph-fill ph-check-circle" style="font-size: 48px; color: var(--accent-success); opacity: 0.5; margin-bottom: 12px;"></i>
                    <p>No recent mistakes recorded. Keep up the good work!</p>
                </div>
            `}
        </div>
    `;
}
