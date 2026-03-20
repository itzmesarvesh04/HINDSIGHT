export default function renderHistory(container, store) {
    let history = store.getHistory(); // Sorted by newest first

    // Extract unique subjects and topics for filters
    const subjects = [...new Set(history.map(h => h.subject))];
    const topicsMap = {};
    history.forEach(h => {
        if (!topicsMap[h.subject]) topicsMap[h.subject] = new Set();
        topicsMap[h.subject].add(h.topic);
    });

    let currentSubjectFilter = 'All';
    let currentTopicFilter = 'All';
    let currentResultFilter = 'All';

    function renderView() {
        // Apply filters
        let filteredHistory = history;
        if (currentSubjectFilter !== 'All') {
            filteredHistory = filteredHistory.filter(h => h.subject === currentSubjectFilter);
        }
        if (currentTopicFilter !== 'All') {
            filteredHistory = filteredHistory.filter(h => h.topic === currentTopicFilter);
        }
        if (currentResultFilter !== 'All') {
            const isCorrect = currentResultFilter === 'Correct';
            filteredHistory = filteredHistory.filter(h => h.correctness === isCorrect);
        }

        // Generate Topic Options based on selected subject
        let availableTopics = [];
        if (currentSubjectFilter === 'All') {
            Object.values(topicsMap).forEach(topicSet => {
                availableTopics = availableTopics.concat(Array.from(topicSet));
            });
            availableTopics = [...new Set(availableTopics)];
        } else {
            availableTopics = Array.from(topicsMap[currentSubjectFilter] || []);
        }

        container.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">History Log</h1>
                <p style="color: var(--text-secondary);">Review your past performance and analyze your study patterns.</p>
            </div>

            <!-- Filters Section -->
            <div class="card" style="margin-bottom: 24px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; background: rgba(0,0,0,0.1);">
                <div style="flex: 1; min-width: 150px;">
                    <label style="display: block; font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px;">Subject Filter</label>
                    <select id="filter-subject" style="width: 100%; padding: 10px 14px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); outline: none;">
                        <option value="All">All Subjects</option>
                        ${subjects.map(s => `<option value="${s}" ${s === currentSubjectFilter ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                </div>
                
                <div style="flex: 1; min-width: 150px;">
                    <label style="display: block; font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px;">Topic Filter</label>
                    <select id="filter-topic" style="width: 100%; padding: 10px 14px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); outline: none;">
                        <option value="All">All Topics</option>
                        ${availableTopics.map(t => `<option value="${t}" ${t === currentTopicFilter ? 'selected' : ''}>${t}</option>`).join('')}
                    </select>
                </div>

                <div style="flex: 1; min-width: 150px;">
                    <label style="display: block; font-size: 13px; font-weight: 500; color: var(--text-secondary); margin-bottom: 6px;">Result Filter</label>
                    <select id="filter-result" style="width: 100%; padding: 10px 14px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); outline: none;">
                        <option value="All" ${currentResultFilter === 'All' ? 'selected' : ''}>All Results</option>
                        <option value="Correct" ${currentResultFilter === 'Correct' ? 'selected' : ''}>Correct</option>
                        <option value="Incorrect" ${currentResultFilter === 'Incorrect' ? 'selected' : ''}>Incorrect</option>
                    </select>
                </div>
                
                <div style="display: flex; align-items: flex-end; padding-top: 24px;">
                    <span style="font-size: 14px; color: var(--text-secondary); font-weight: 500;">Showing ${filteredHistory.length} results</span>
                </div>
            </div>

            <!-- Scrollable List -->
            <div style="display: flex; flex-direction: column; gap: 16px;">
                ${filteredHistory.length > 0 ? filteredHistory.map((item, index) => {
            const date = new Date(item.timestamp);
            const isCorrect = item.correctness;
            const statusColor = isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)';
            const statusIcon = isCorrect ? 'ph-check-circle' : 'ph-x-circle';

            return `
                        <div class="card" style="position: relative; overflow: hidden; animation: fadeIn 0.3s ${Math.min(index * 0.03, 0.5)}s ease-out both;">
                            <div style="position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: ${statusColor};"></div>
                            
                            <div style="display: flex; flex-direction: column; gap: 16px; padding-left: 12px;">
                                <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                                    <div>
                                        <div style="display: flex; gap: 8px; margin-bottom: 8px;">
                                            <span style="background: var(--bg-surface-hover); padding: 4px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">${item.subject}</span>
                                            <span style="background: rgba(99, 102, 241, 0.1); color: var(--accent-primary); padding: 4px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; text-transform: uppercase;">${item.topic}</span>
                                        </div>
                                        <h3 style="font-size: 16px; font-weight: 500; color: var(--text-primary); line-height: 1.4; max-width: 700px;">${item.question}</h3>
                                    </div>
                                    <div style="text-align: right; min-width: 120px;">
                                        <div style="display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 100px; background: ${isCorrect ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; color: ${statusColor}; font-size: 13px; font-weight: 600;">
                                            <i class="ph-fill ${statusIcon}"></i> ${isCorrect ? 'Correct' : 'Incorrect'}
                                        </div>
                                        <div style="font-size: 12px; color: var(--text-tertiary); margin-top: 8px;">
                                            ${date.toLocaleDateString()} at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </div>
                                </div>

                                <div style="display: flex; gap: 24px; padding-top: 12px; border-top: 1px solid var(--border-color); font-size: 14px;">
                                    <div style="flex: 1;">
                                        <span style="color: var(--text-secondary); display: block; margin-bottom: 4px; font-size: 12px;">Your Answer</span>
                                        <span style="color: ${isCorrect ? statusColor : 'var(--text-primary)'}; ${!isCorrect ? 'text-decoration: line-through;' : ''}">${item.userAnswer}</span>
                                    </div>
                                    ${!isCorrect ? `
                                    <div style="flex: 1;">
                                        <span style="color: var(--text-secondary); display: block; margin-bottom: 4px; font-size: 12px;">Correct Answer</span>
                                        <span style="color: var(--accent-success); font-weight: 500;">${item.correctAnswer}</span>
                                    </div>
                                    ` : ''}
                                    <div style="flex: 1;">
                                        <span style="color: var(--text-secondary); display: block; margin-bottom: 4px; font-size: 12px;">Confidence</span>
                                        <span>${item.confidence || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
        }).join('') : `
                    <div class="card" style="text-align: center; padding: 60px 20px;">
                        <i class="ph-fill ph-clock" style="font-size: 48px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
                        <h2 style="font-size: 20px; margin-bottom: 8px;">No matching attempts found</h2>
                        <p style="color: var(--text-secondary);">Try adjusting your filters or completing more practice sessions.</p>
                        <button id="clear-filters-btn" class="btn btn-secondary" style="margin-top: 24px;">Clear Filters</button>
                    </div>
                `}
            </div>
        `;

        // Event Listeners
        document.getElementById('filter-subject').addEventListener('change', (e) => {
            currentSubjectFilter = e.target.value;
            // Reset topic filter if current topic isn't in new subject
            if (currentSubjectFilter !== 'All' && topicsMap[currentSubjectFilter]) {
                if (!topicsMap[currentSubjectFilter].has(currentTopicFilter)) {
                    currentTopicFilter = 'All';
                }
            }
            renderView();
        });

        document.getElementById('filter-topic').addEventListener('change', (e) => {
            currentTopicFilter = e.target.value;
            renderView();
        });

        document.getElementById('filter-result').addEventListener('change', (e) => {
            currentResultFilter = e.target.value;
            renderView();
        });

        const clearBtn = document.getElementById('clear-filters-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                currentSubjectFilter = 'All';
                currentTopicFilter = 'All';
                currentResultFilter = 'All';
                renderView();
            });
        }
    }

    if (history.length === 0) {
        container.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">History Log</h1>
            </div>
            <div class="card" style="text-align: center; padding: 80px 20px;">
                <i class="ph-fill ph-clock-counter-clockwise" style="font-size: 64px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
                <h2 style="font-size: 24px; margin-bottom: 8px;">History is Empty</h2>
                <p style="color: var(--text-secondary); max-width: 400px; margin: 0 auto;">Your memory system hasn't recorded any attempts yet. Start practicing to build your study history!</p>
                <a href="#/practice" class="btn btn-primary" style="margin-top: 32px; padding: 12px 24px;">Start Practicing</a>
            </div>
        `;
        return;
    }

    renderView();
}
