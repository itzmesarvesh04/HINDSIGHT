export default function renderPractice(container, store) {
    let currentDifficulty = 'Easy';
    let currentQuestion = null;
    let selectedSubject = null;
    let selectedTopic = null;

    // Purge predefined - only use Custom Subjects
    const subjectsData = store.getCustomSubjects();
    const subjectsMap = {};
    if (subjectsData && subjectsData.length > 0) {
        subjectsData.forEach(s => {
            if (s.topics.length > 0) {
                subjectsMap[s.name] = s.topics;
            }
        });
    }

    const subjects = Object.keys(subjectsMap);

    function renderInitialView() {
        if (subjects.length === 0) {
            container.innerHTML = `
                <div style="max-width: 600px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px;">
                    <div style="text-align: center; margin-bottom: 24px;">
                        <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px;">Practice</h1>
                        <p style="color: var(--text-secondary);">Solve questions and improve based on your past performance.</p>
                    </div>

                    <div class="card" style="text-align: center; padding: 60px 20px;">
                        <i class="ph-fill ph-books" style="font-size: 64px; color: var(--text-tertiary); margin-bottom: 16px;"></i>
                        <h2 style="font-size: 20px; margin-bottom: 8px;">No Subjects Found</h2>
                        <p style="color: var(--text-secondary); max-width: 400px; margin: 0 auto;">Please add a subject and topic first before starting a practice session.</p>
                        <a href="#/manage" class="btn btn-primary" style="margin-top: 32px; padding: 12px 24px; display: inline-flex;"><i class="ph-bold ph-plus"></i> Go to Manage Subjects</a>
                    </div>
                </div>
            `;
            return;
        }

        if (!selectedSubject || !subjectsMap[selectedSubject]) {
            selectedSubject = subjects[0];
            selectedTopic = subjectsMap[selectedSubject][0].name;
        }

        const memoryAnalysis = store.getTopicAnalytics(selectedTopic);
        currentDifficulty = memoryAnalysis.suggestedDifficulty; // Auto-scale difficulty

        let topicOptions = '';
        if (subjectsMap[selectedSubject]) {
            topicOptions = subjectsMap[selectedSubject].map(t =>
                `<option value="${t.name}" ${t.name === selectedTopic ? 'selected' : ''}>${t.name}</option>`
            ).join('');
        }

        container.innerHTML = `
            <div style="max-width: 600px; margin: 0 auto; display: flex; flex-direction: column; gap: 24px;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px;">Practice</h1>
                    <p style="color: var(--text-secondary);">Solve questions and improve based on your past performance.</p>
                </div>

                <div class="card" style="display: flex; flex-direction: column; gap: 16px;">
                    <div>
                        <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-secondary); margin-bottom: 8px;">Subject</label>
                        <select id="subject-select" style="width: 100%; padding: 12px 16px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); font-size: 16px; outline: none; transition: border-color var(--transition-fast);">
                            ${subjects.map(s => `<option value="${s}" ${s === selectedSubject ? 'selected' : ''}>${s}</option>`).join('')}
                        </select>
                    </div>
                    
                    <div>
                        <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-secondary); margin-bottom: 8px;">Topic</label>
                        <select id="topic-select" style="width: 100%; padding: 12px 16px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); font-size: 16px; outline: none; transition: border-color var(--transition-fast);">
                            ${topicOptions}
                        </select>
                    </div>

                    <div style="font-size: 13px; color: var(--text-tertiary); display: flex; justify-content: space-between; padding: 0 4px;">
                        <span>Historical Accuracy: <strong>${memoryAnalysis.accuracy !== null ? memoryAnalysis.accuracy + '%' : 'N/A'}</strong></span>
                        <span>Auto-Difficulty: <strong>${currentDifficulty}</strong></span>
                    </div>

                    ${(memoryAnalysis.accuracy !== null && memoryAnalysis.accuracy < 50) ? `
                        <div style="margin-top: 8px; padding: 12px 16px; background: rgba(245, 158, 11, 0.1); border-left: 3px solid var(--accent-warning); border-radius: 0 var(--border-radius-sm) var(--border-radius-sm) 0; display: flex; align-items: flex-start; gap: 12px;">
                            <i class="ph-fill ph-brain" style="color: var(--accent-warning); font-size: 20px; flex-shrink: 0; margin-top: 2px;"></i>
                            <div>
                                <h4 style="color: var(--accent-warning); font-size: 14px; margin-bottom: 4px;">Memory Recall</h4>
                                <p style="font-size: 13px; color: var(--text-primary); line-height: 1.4;">"You often make mistakes in this topic. Review your notes carefully."</p>
                            </div>
                        </div>
                    ` : ''}

                    <button id="generate-btn" class="btn btn-primary" style="margin-top: 8px; font-size: 16px; padding: 14px; justify-content: center;">
                        <i class="ph ph-magic-wand"></i> Generate Question
                    </button>
                </div>
            </div>
        `;

        document.getElementById('subject-select').addEventListener('change', (e) => {
            selectedSubject = e.target.value;
            selectedTopic = subjectsMap[selectedSubject][0].name;
            renderInitialView();
        });

        document.getElementById('topic-select').addEventListener('change', (e) => {
            selectedTopic = e.target.value;
            renderInitialView();
        });

        document.getElementById('generate-btn').addEventListener('click', () => {
            generateQuestion(selectedSubject, selectedTopic, currentDifficulty);
        });
    }

    function generateQuestion(subject, topic, targetDifficulty) {
        // Enforce STRICT custom generation only
        const subjectObj = subjectsData.find(s => s.name === subject);
        const topicObj = subjectObj ? subjectObj.topics.find(t => t.name === topic) : null;

        const hasNotes = topicObj && topicObj.notes && topicObj.notes.trim().length > 5;
        let generatedQuestion = '';
        let generatedExplanation = '';
        let generatedHint = null;

        if (hasNotes) {
            // Simulate AI parsing notes: Extract a key concept (first word > 5 chars)
            const words = topicObj.notes.split(/\\s+/).filter(w => w.length > 5 && !w.includes('.') && !w.includes(','));
            const keyword = words.length > 0 ? words[0] : 'the core principles';

            generatedQuestion = `Based on your notes, explain the concept of "${keyword}" and its significance in ${topic}.`;
            generatedHint = `Based on your notes, remember to apply the principles of ${keyword} here.`;
            generatedExplanation = `<strong>Your Saved Notes:</strong> <br><br>${topicObj.notes.replace(/\\n/g, '<br>')}`;
        } else {
            generatedQuestion = `What are the fundamental concepts of ${topic} in ${subject}?`;
            generatedHint = `Try recalling standard definitions since you haven't added custom notes yet.`;
            generatedExplanation = `You haven't added any notes for this topic yet! Go to Manage Subjects to enhance your AI learning.`;
        }

        currentQuestion = {
            subject: subject,
            topic: topic,
            question: generatedQuestion,
            correctAnswer: hasNotes ? "You successfully reviewed your notes!" : "Refer to standard concepts.",
            explanation: generatedExplanation,
            personalizedHint: generatedHint,
            difficulty: targetDifficulty,
            isCustomGen: true
        };

        renderQuestionView();
    }

    function renderQuestionView() {
        const difficultyColor = currentQuestion.difficulty === 'Easy' ? 'var(--accent-success)' :
            currentQuestion.difficulty === 'Medium' ? 'var(--accent-warning)' : 'var(--accent-danger)';

        const memoryAnalysis = store.getTopicAnalytics(currentQuestion.topic);
        const showHint = memoryAnalysis.repeatedMistakes;

        container.innerHTML = `
            <div style="max-width: 600px; margin: 0 auto; animation: fadeIn 0.4s ease-out both;">
                <div style="text-align: center; margin-bottom: 24px;">
                    <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px;">Practice</h1>
                    <p style="color: var(--text-secondary);">Solve questions and improve based on your past performance.</p>
                </div>

                <div class="card" style="display: flex; flex-direction: column; gap: 24px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 16px;">
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <span style="font-weight: 500; font-size: 14px;">${currentQuestion.topic}</span>
                        </div>
                        <div style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; color: ${difficultyColor}; background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 100px;">
                            <div style="width: 8px; height: 8px; border-radius: 50%; background: ${difficultyColor};"></div>
                            ${currentQuestion.difficulty}
                        </div>
                    </div>

                    ${showHint ? `
                        <div style="padding: 12px 16px; background: rgba(99, 102, 241, 0.1); border: 1px dashed var(--accent-primary); border-radius: var(--border-radius-md); display: flex; align-items: flex-start; gap: 12px;">
                            <i class="ph-fill ph-warning" style="color: var(--accent-primary); font-size: 20px; flex-shrink: 0; margin-top: 2px;"></i>
                            <div>
                                <h4 style="color: var(--accent-primary); font-size: 14px; margin-bottom: 4px;">Memory Alert</h4>
                                <p style="font-size: 13px; color: var(--text-primary); line-height: 1.4;">"You previously made similar mistakes here. Try visualizing your notes."</p>
                            </div>
                        </div>
                    ` : ''}

                    ${currentQuestion.personalizedHint ? `
                        <div style="padding: 12px 16px; background: rgba(16, 185, 129, 0.1); border: 1px dashed var(--accent-success); border-radius: var(--border-radius-md); display: flex; align-items: flex-start; gap: 12px;">
                            <i class="ph-fill ph-lightbulb" style="color: var(--accent-success); font-size: 20px; flex-shrink: 0; margin-top: 2px;"></i>
                            <div>
                                <h4 style="color: var(--accent-success); font-size: 14px; margin-bottom: 4px;">Adaptive Content Hint</h4>
                                <p style="font-size: 13px; color: var(--text-primary); line-height: 1.4;">"${currentQuestion.personalizedHint}"</p>
                            </div>
                        </div>
                    ` : ''}

                    <h2 style="font-size: 20px; line-height: 1.5;">${currentQuestion.question}</h2>

                    <div id="answer-section" style="display: flex; flex-direction: column; gap: 16px;">
                        <div>
                            <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-secondary); margin-bottom: 8px;">Your Understanding:</label>
                            <textarea id="user-answer" rows="4" placeholder="Type your full understanding based on your custom notes here..." style="width: 100%; padding: 14px 16px; background: var(--bg-base); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); font-size: 16px; outline: none; transition: border-color 0.2s; font-family: inherit; resize: vertical;"></textarea>
                        </div>

                        <div>
                            <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-secondary); margin-bottom: 8px;">Confidence Level:</label>
                            <div style="display: flex; gap: 8px;">
                                <label class="confidence-radio" style="flex: 1; text-align: center; padding: 12px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); cursor: pointer; transition: all 0.2s;">
                                    <input type="radio" name="confidence" value="high" style="display: none;" />
                                    <span style="font-size: 14px; font-weight: 500;">High</span>
                                </label>
                                <label class="confidence-radio" style="flex: 1; text-align: center; padding: 12px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); cursor: pointer; transition: all 0.2s;">
                                    <input type="radio" name="confidence" value="medium" style="display: none;" checked />
                                    <span style="font-size: 14px; font-weight: 500;">Medium</span>
                                </label>
                                <label class="confidence-radio" style="flex: 1; text-align: center; padding: 12px; background: var(--bg-surface-hover); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); cursor: pointer; transition: all 0.2s;">
                                    <input type="radio" name="confidence" value="low" style="display: none;" />
                                    <span style="font-size: 14px; font-weight: 500;">Low</span>
                                </label>
                            </div>
                        </div>

                        <button id="submit-btn" class="btn btn-primary" style="margin-top: 8px; justify-content: center; padding: 14px; font-size: 16px;">
                            Submit Answer
                        </button>
                    </div>

                    <div id="result-section" style="display: none; flex-direction: column; gap: 16px; animation: fadeIn 0.3s ease-out;"></div>
                </div>
            </div>
        `;

        // Style the custom radio buttons
        const radios = container.querySelectorAll('input[name="confidence"]');
        radios.forEach(r => {
            r.addEventListener('change', () => {
                container.querySelectorAll('.confidence-radio').forEach(lbl => {
                    lbl.style.borderColor = 'var(--border-color)';
                    lbl.style.background = 'var(--bg-surface-hover)';
                    lbl.style.color = 'var(--text-primary)';
                });
                if (r.checked) {
                    r.parentElement.style.borderColor = 'var(--accent-primary)';
                    r.parentElement.style.background = 'rgba(99, 102, 241, 0.1)';
                    r.parentElement.style.color = 'var(--accent-primary)';
                }
            });
            // trigger change for initial checked state
            if (r.checked) r.dispatchEvent(new Event('change'));
        });

        // Answer Submission
        document.getElementById('submit-btn').addEventListener('click', () => {
            const userAnswer = document.getElementById('user-answer').value.trim();
            if (!userAnswer) {
                alert('Please enter your reasoning.');
                return;
            }

            const confidence = document.querySelector('input[name="confidence"]:checked').value;

            // Auto-grade Custom generated notes based on sufficient length indicating effort
            let isCorrect = userAnswer.length >= 10;

            // Randomly determine mistake type if incorrect
            const mistakeTypes = ['Formula', 'Logic', 'Concept'];
            let mistakeType = 'None';
            if (!isCorrect) {
                mistakeType = mistakeTypes[Math.floor(Math.random() * mistakeTypes.length)];
            }

            // Record into memory system
            store.recordAttempt({
                subject: currentQuestion.subject,
                topic: currentQuestion.topic,
                question: currentQuestion.question,
                userAnswer: userAnswer,
                correctAnswer: currentQuestion.correctAnswer,
                correctness: isCorrect,
                mistakeType: mistakeType,
                confidence: confidence
            });

            // Adjust difficulty for next question based on immediate response
            const oldDifficulty = currentDifficulty;
            if (isCorrect) {
                if (currentDifficulty === 'Easy') currentDifficulty = 'Medium';
                else if (currentDifficulty === 'Medium') currentDifficulty = 'Hard';
            } else {
                if (currentDifficulty === 'Hard') currentDifficulty = 'Medium';
                else if (currentDifficulty === 'Medium') currentDifficulty = 'Easy';
            }

            // Hide answer section
            document.getElementById('answer-section').style.display = 'none';

            // Show result section
            const resultSection = document.getElementById('result-section');
            resultSection.style.display = 'flex';

            const resultColor = isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)';
            const resultIcon = isCorrect ? 'ph-check-circle' : 'ph-x-circle';
            const resultText = isCorrect ? 'Correct Recall!' : 'Incorrect / Insufficient Input';

            resultSection.innerHTML = `
                <div style="padding: 24px; border-radius: var(--border-radius-md); border: 1px solid ${resultColor}; background: ${isCorrect ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)'};">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
                        <i class="ph-fill ${resultIcon}" style="font-size: 32px; color: ${resultColor};"></i>
                        <h3 style="font-size: 24px; color: ${resultColor}; margin: 0;">${resultText}</h3>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr; gap: 12px; font-size: 15px; margin-bottom: 20px;">
                        <div>
                            <span style="color: var(--text-secondary); display: block; margin-bottom: 8px; font-size: 13px;">Review</span>
                            <div style="line-height: 1.5; padding: 12px; background: rgba(0,0,0,0.2); border-radius: var(--border-radius-sm); border-left: 3px solid var(--accent-primary);">${currentQuestion.explanation}</div>
                        </div>
                    </div>
                </div>
                
                <div style="background: var(--bg-surface-hover); padding: 16px; border-radius: var(--border-radius-md); display: flex; align-items: center; justify-content: space-between; border: 1px solid var(--border-color);">
                    <div>
                        <div style="font-size: 12px; color: var(--text-secondary); text-transform: uppercase; margin-bottom: 4px;">Adaptive Engine</div>
                        <div style="font-size: 14px;">Next question difficulty adjusted to <strong style="color: ${currentDifficulty === 'Easy' ? 'var(--accent-success)' : currentDifficulty === 'Medium' ? 'var(--accent-warning)' : 'var(--accent-danger)'}">${currentDifficulty}</strong></div>
                    </div>
                    <i class="ph ph-chart-line-up" style="font-size: 24px; color: var(--accent-primary);"></i>
                </div>

                <div style="display: flex; gap: 12px; margin-top: 8px;">
                    <button id="next-q-btn" class="btn btn-primary" style="flex: 1; justify-content: center; padding: 14px; font-size: 16px;">
                        Continue Practicing
                    </button>
                    <button id="back-q-btn" class="btn btn-secondary" style="justify-content: center; padding: 14px;">
                        Change Topic
                    </button>
                </div>
            `;

            document.getElementById('next-q-btn').addEventListener('click', () => {
                generateQuestion(currentQuestion.subject, currentQuestion.topic, currentDifficulty);
            });

            document.getElementById('back-q-btn').addEventListener('click', () => {
                renderInitialView();
            });
        });
    }

    renderInitialView();
}
