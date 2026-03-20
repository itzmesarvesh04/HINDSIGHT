import { MOCK_QUESTIONS } from '../store/db.js';

export default function renderReplay(container, store) {
    function renderListView() {
        const history = store.getHistory();

        // Only keep questions where the LATEST attempt is incorrect
        const latestAttemptByQuestion = new Map();
        [...history].reverse().forEach(attempt => {
            latestAttemptByQuestion.set(attempt.question, attempt);
        });

        const failedAttempts = Array.from(latestAttemptByQuestion.values())
            .filter(a => !a.correctness) // Keep only those whose LATEST attempt is failed
            .reverse(); // Newest failures first

        container.innerHTML = `
            <div style="margin-bottom: 24px;">
                <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">Failure Replay</h1>
                <p style="color: var(--text-secondary);">Review and retry questions you previously got wrong. Learn from your mistakes!</p>
            </div>

            <div style="display: flex; flex-direction: column; gap: 16px;">
                ${failedAttempts.length > 0 ? failedAttempts.map((item, index) => `
                    <div class="card" style="display: flex; justify-content: space-between; align-items: center; border-left: 4px solid var(--accent-warning); animation: fadeIn 0.3s ${index * 0.05}s ease-out both; padding: 20px;">
                        <div style="flex: 1; padding-right: 20px;">
                            <div style="display: flex; gap: 8px; margin-bottom: 8px;">
                                <span style="background: var(--bg-surface-hover); padding: 4px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; color: var(--text-secondary); text-transform: uppercase;">${item.subject}</span>
                                <span style="background: rgba(245, 158, 11, 0.1); color: var(--accent-warning); padding: 4px 10px; border-radius: 100px; font-size: 11px; font-weight: 600; text-transform: uppercase;">${item.topic}</span>
                            </div>
                            <h3 style="font-size: 16px; font-weight: 500; color: var(--text-primary); line-height: 1.4;">${item.question}</h3>
                        </div>
                        <div>
                            <button class="btn btn-primary retry-btn" data-question="${encodeURIComponent(item.question)}" style="white-space: nowrap;">
                                <i class="ph ph-arrow-counter-clockwise"></i> Try Again
                            </button>
                        </div>
                    </div>
                `).join('') : `
                    <div class="card" style="text-align: center; padding: 60px 20px;">
                        <i class="ph-fill ph-check-circle" style="font-size: 64px; color: var(--accent-success); margin-bottom: 16px; opacity: 0.5;"></i>
                        <h2 style="font-size: 20px; margin-bottom: 8px;">All Caught Up!</h2>
                        <p style="color: var(--text-secondary);">You don't have any recorded failed questions to replay. Great job!</p>
                    </div>
                `}
            </div>
        `;

        // Bind Retry Buttons
        const retryBtns = container.querySelectorAll('.retry-btn');
        retryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const rawQ = decodeURIComponent(e.currentTarget.getAttribute('data-question'));
                const originalAttempt = failedAttempts.find(a => a.question === rawQ);
                renderRetryView(originalAttempt);
            });
        });
    }

    function renderRetryView(attemptData) {
        // Try to find the original question object for explanations
        const originalQuestionObj = MOCK_QUESTIONS.find(q => q.question === attemptData.question) || {
            subject: attemptData.subject,
            topic: attemptData.topic,
            question: attemptData.question,
            correctAnswer: attemptData.correctAnswer,
            explanation: "No detailed explanation available for this question.",
            difficulty: "Medium"
        };

        container.innerHTML = `
            <div style="max-width: 600px; margin: 0 auto; animation: fadeIn 0.3s ease-out both;">
                <button id="back-to-list-btn" class="btn btn-secondary" style="margin-bottom: 24px; padding: 8px 16px; font-size: 13px;">
                    <i class="ph ph-arrow-left"></i> Back to List
                </button>

                <div class="card" style="display: flex; flex-direction: column; gap: 24px;">
                    
                    <div style="padding: 12px 16px; background: rgba(245, 158, 11, 0.1); border: 1px dashed var(--accent-warning); border-radius: var(--border-radius-md); display: flex; align-items: flex-start; gap: 12px;">
                        <i class="ph-fill ph-warning" style="color: var(--accent-warning); font-size: 20px; flex-shrink: 0; margin-top: 2px;"></i>
                        <div>
                            <h4 style="color: var(--accent-warning); font-size: 14px; margin-bottom: 4px;">Memory System Alert</h4>
                            <p style="font-size: 13px; color: var(--text-primary); line-height: 1.4;">"You got this wrong before. Try again to improve."</p>
                        </div>
                    </div>

                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--border-color); padding-bottom: 16px;">
                        <div style="display: flex; gap: 8px; align-items: center;">
                            <span style="font-weight: 500; font-size: 14px; color: var(--text-secondary);">${originalQuestionObj.subject} &bull; ${originalQuestionObj.topic}</span>
                        </div>
                    </div>

                    <h2 style="font-size: 22px; line-height: 1.5;">${originalQuestionObj.question}</h2>

                    <div id="answer-section" style="display: flex; flex-direction: column; gap: 16px;">
                        <div>
                            <label style="display: block; font-size: 14px; font-weight: 500; color: var(--text-secondary); margin-bottom: 8px;">Your Answer:</label>
                            <input type="text" id="user-answer" placeholder="Type your answer here..." style="width: 100%; padding: 14px 16px; background: var(--bg-base); border: 1px solid var(--border-color); border-radius: var(--border-radius-md); color: var(--text-primary); font-size: 16px; outline: none; transition: border-color 0.2s;" autocomplete="off" />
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
                            Submit Retry
                        </button>
                    </div>

                    <div id="result-section" style="display: none; flex-direction: column; gap: 16px; animation: fadeIn 0.3s ease-out;"></div>
                </div>
            </div>
        `;

        document.getElementById('back-to-list-btn').addEventListener('click', () => {
            renderListView();
        });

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
            if (r.checked) r.dispatchEvent(new Event('change'));
        });

        // Submit logic
        document.getElementById('submit-btn').addEventListener('click', () => {
            const userAnswer = document.getElementById('user-answer').value.trim();
            if (!userAnswer) {
                alert('Please enter an answer.');
                return;
            }

            const confidence = document.querySelector('input[name="confidence"]:checked').value;
            const isCorrect = userAnswer.toLowerCase().replace(/\\s/g, '') === originalQuestionObj.correctAnswer.toLowerCase().replace(/\\s/g, '');

            // Randomly determine mistake type if incorrect
            const mistakeTypes = ['Formula', 'Logic', 'Concept'];
            let mistakeType = 'None';
            if (!isCorrect) {
                mistakeType = mistakeTypes[Math.floor(Math.random() * mistakeTypes.length)];
            }

            // Record into memory system
            store.recordAttempt({
                subject: originalQuestionObj.subject,
                topic: originalQuestionObj.topic,
                question: originalQuestionObj.question,
                userAnswer: userAnswer,
                correctAnswer: originalQuestionObj.correctAnswer,
                correctness: isCorrect,
                mistakeType: mistakeType,
                confidence: confidence
            });

            // Hide answer section
            document.getElementById('answer-section').style.display = 'none';

            // Show result section
            const resultSection = document.getElementById('result-section');
            resultSection.style.display = 'flex';

            const resultColor = isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)';
            const resultIcon = isCorrect ? 'ph-check-circle' : 'ph-x-circle';
            const resultText = isCorrect ? 'Replay Successful!' : 'Replay Failed';

            resultSection.innerHTML = `
                <div style="padding: 24px; border-radius: var(--border-radius-md); border: 1px solid ${resultColor}; background: ${isCorrect ? 'rgba(16, 185, 129, 0.05)' : 'rgba(239, 68, 68, 0.05)'};">
                    <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
                        <i class="ph-fill ${resultIcon}" style="font-size: 32px; color: ${resultColor};"></i>
                        <h3 style="font-size: 24px; color: ${resultColor}; margin: 0;">${resultText}</h3>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr; gap: 12px; font-size: 15px; margin-bottom: 20px;">
                        <div style="padding-bottom: 12px; border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <span style="color: var(--text-secondary); display: block; margin-bottom: 4px; font-size: 13px;">Correct Answer</span>
                            <span style="font-weight: 600; font-size: 18px;">${originalQuestionObj.correctAnswer}</span>
                        </div>
                        <div>
                            <span style="color: var(--text-secondary); display: block; margin-bottom: 4px; font-size: 13px;">Explanation</span>
                            <p style="line-height: 1.5;">${originalQuestionObj.explanation}</p>
                        </div>
                    </div>
                </div>

                <div style="display: flex; gap: 12px; margin-top: 8px;">
                    <button id="return-list-btn" class="btn ${isCorrect ? 'btn-primary' : 'btn-secondary'}" style="flex: 1; justify-content: center; padding: 14px; font-size: 16px;">
                        Back to Replays
                    </button>
                </div>
            `;

            document.getElementById('return-list-btn').addEventListener('click', () => {
                renderListView();
            });
        });

        document.getElementById('user-answer').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('submit-btn').click();
            }
        });
    }

    renderListView();
}
