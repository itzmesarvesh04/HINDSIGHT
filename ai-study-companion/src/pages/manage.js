export default function renderManage(container, store) {
    let subjects = store.getSubjectsList();
    let selectedSubject = null;
    let selectedTopic = null;

    function renderView() {
        subjects = store.getSubjectsList(); // Refresh

        container.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">Manage Subjects & Notes</h1>
                <p style="color: var(--text-secondary);">Customize your learning by adding your own subjects, topics, and personal notes.</p>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 2fr; gap: 24px;">
                <!-- Left Column: Subjects & Topics -->
                <div style="display: flex; flex-direction: column; gap: 16px;">
                    <div class="card" style="padding: 20px;">
                        <h2 style="font-size: 16px; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">Subjects</h2>
                        
                        <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                            <input type="text" id="new-subject-input" placeholder="New Subject..." autocomplete="off" style="flex: 1; padding: 10px 14px; background: var(--bg-base); border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); color: var(--text-primary); outline: none;">
                            <button id="add-subject-btn" class="btn btn-primary" style="padding: 10px 16px;"><i class="ph-bold ph-plus"></i></button>
                        </div>

                        <ul style="list-style: none; display: flex; flex-direction: column; gap: 8px;">
                            ${subjects.map(sub => `
                                <li>
                                    <div class="subject-row" data-name="${sub.name}" style="padding: 12px; border-radius: var(--border-radius-sm); cursor: pointer; display: flex; justify-content: space-between; align-items: center; border: 1px solid ${selectedSubject === sub.name ? 'var(--accent-primary)' : 'var(--border-color)'}; background: ${selectedSubject === sub.name ? 'rgba(99,102,241,0.1)' : 'var(--bg-surface-hover)'}; transition: all 0.2s;">
                                        <span style="font-weight: 500;">${sub.name}</span>
                                        <i class="ph ph-caret-right" style="color: ${selectedSubject === sub.name ? 'var(--accent-primary)' : 'var(--text-tertiary)'};"></i>
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>

                <!-- Right Column: Topics & Notes -->
                <div style="display: flex; flex-direction: column; gap: 16px;">
                    ${selectedSubject ? `
                        <div class="card" style="padding: 20px; animation: fadeIn 0.3s ease-out;">
                            <h2 style="font-size: 16px; margin-bottom: 16px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">Topics for ${selectedSubject}</h2>
                            
                            <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                                <input type="text" id="new-topic-input" placeholder="New Topic..." autocomplete="off" style="flex: 1; padding: 10px 14px; background: var(--bg-base); border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); color: var(--text-primary); outline: none;">
                                <button id="add-topic-btn" class="btn btn-primary" style="padding: 10px 16px;"><i class="ph-bold ph-plus"></i> Add Topic</button>
                            </div>

                            <div style="display: flex; flex-direction: column; gap: 12px;">
                                ${subjects.find(s => s.name === selectedSubject).topics.map(top => `
                                    <div style="border: 1px solid ${selectedTopic === top.name ? 'var(--accent-primary)' : 'var(--border-color)'}; border-radius: var(--border-radius-md); overflow: hidden; transition: border-color 0.2s;">
                                        <div class="topic-header" data-name="${top.name}" style="padding: 14px; background: ${selectedTopic === top.name ? 'rgba(99,102,241,0.05)' : 'var(--bg-base)'}; display: flex; justify-content: space-between; align-items: center; cursor: pointer;">
                                            <span style="font-weight: 600;">${top.name}</span>
                                            <div style="display: flex; gap: 8px; align-items: center;">
                                                <span style="font-size: 11px; background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: 100px; color: var(--text-tertiary);">${top.isCustom ? 'Custom' : 'System'}</span>
                                                <i class="ph ph-caret-${selectedTopic === top.name ? 'down' : 'left'}" style="color: var(--text-tertiary);"></i>
                                            </div>
                                        </div>
                                        
                                        ${selectedTopic === top.name ? `
                                            <div style="padding: 16px; background: var(--bg-surface-hover); border-top: 1px solid var(--border-color); animation: fadeIn 0.2s ease-out;">
                                                <label style="display: block; font-size: 12px; text-transform: uppercase; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px;">Study Notes</label>
                                                <textarea id="note-textarea" rows="5" placeholder="Write your personal study notes here... Provide definitions, formulas, or key concepts to recall later." style="width: 100%; padding: 12px; background: var(--bg-base); border: 1px solid var(--border-color); border-radius: var(--border-radius-sm); color: var(--text-primary); resize: vertical; outline: none; margin-bottom: 12px; font-family: inherit; line-height: 1.5;">${top.notes || ''}</textarea>
                                                <div style="display: flex; justify-content: flex-end;">
                                                    <button id="save-note-btn" class="btn btn-primary" style="padding: 8px 16px; font-size: 14px;"><i class="ph-bold ph-floppy-disk"></i> Save Notes</button>
                                                </div>
                                            </div>
                                        ` : ''}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    ` : `
                        <div class="card" style="text-align: center; padding: 60px 20px; opacity: 0.5;">
                            <i class="ph-fill ph-cursor-click" style="font-size: 48px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
                            <h2 style="font-size: 18px;">Select a Subject</h2>
                            <p style="font-size: 14px; margin-top: 8px;">Choose a subject from the left panel to manage its topics and notes.</p>
                        </div>
                    `}
                </div>
            </div>
        `;

        // Bind Events
        const addSubBtn = document.getElementById('add-subject-btn');
        if (addSubBtn) {
            addSubBtn.addEventListener('click', () => {
                const val = document.getElementById('new-subject-input').value.trim();
                if (val) {
                    store.addCustomSubject(val);
                    selectedSubject = val;
                    selectedTopic = null;
                    renderView();
                }
            });
        }

        const subjectRows = container.querySelectorAll('.subject-row');
        subjectRows.forEach(row => {
            row.addEventListener('click', (e) => {
                selectedSubject = e.currentTarget.getAttribute('data-name');
                selectedTopic = null;
                renderView();
            });
        });

        const addTopBtn = document.getElementById('add-topic-btn');
        if (addTopBtn) {
            addTopBtn.addEventListener('click', () => {
                const val = document.getElementById('new-topic-input').value.trim();
                if (val && selectedSubject) {
                    store.addCustomTopic(selectedSubject, val);
                    selectedTopic = val;
                    renderView();
                }
            });
        }

        const topicHeaders = container.querySelectorAll('.topic-header');
        topicHeaders.forEach(th => {
            th.addEventListener('click', (e) => {
                const tName = e.currentTarget.getAttribute('data-name');
                if (selectedTopic === tName) selectedTopic = null;
                else selectedTopic = tName;
                renderView();
            });
        });

        const saveBtn = document.getElementById('save-note-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const text = document.getElementById('note-textarea').value;
                store.saveCustomNote(selectedSubject, selectedTopic, text);

                // Visual feedback
                const orig = saveBtn.innerHTML;
                saveBtn.innerHTML = '<i class="ph-bold ph-check"></i> Saved!';
                saveBtn.style.background = 'var(--accent-success)';
                saveBtn.style.borderColor = 'var(--accent-success)';
                setTimeout(() => {
                    saveBtn.innerHTML = orig;
                    saveBtn.style.background = '';
                    saveBtn.style.borderColor = '';
                }, 2000);
            });
        }
    }

    renderView();
}
