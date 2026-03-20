import { MOCK_QUESTIONS } from './db.js';

export class AppStore {
    constructor() {
        this.STORAGE_KEY = 'neuromind_attempts';
        this.CUSTOM_DATA_KEY = 'neuromind_custom_data';
        this.cache = null;
        this.customData = null;
    }

    async init() {
        // Load data from localStorage
        const stored = localStorage.getItem(this.STORAGE_KEY);
        if (stored) {
            try {
                this.cache = JSON.parse(stored);
            } catch (e) {
                console.error('Failed to parse attempts from local storage', e);
                this.cache = [];
            }
        } else {
            this.cache = [];
        }

        const storedCustom = localStorage.getItem(this.CUSTOM_DATA_KEY);
        if (storedCustom) {
            try {
                this.customData = JSON.parse(storedCustom);
            } catch (e) {
                this.customData = [];
            }
        } else {
            this.customData = [];
        }
    }

    save() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.cache));
    }

    saveCustomData() {
        localStorage.setItem(this.CUSTOM_DATA_KEY, JSON.stringify(this.customData));
    }

    getCustomSubjects() {
        return this.customData;
    }

    addCustomSubject(name) {
        if (!this.customData.find(s => s.name === name)) {
            this.customData.push({ name, topics: [] });
            this.saveCustomData();
        }
    }

    addCustomTopic(subjectName, topicName) {
        const sub = this.customData.find(s => s.name === subjectName);
        if (sub && !sub.topics.find(t => t.name === topicName)) {
            sub.topics.push({ name: topicName, notes: "" });
            this.saveCustomData();
        }
    }

    saveCustomNote(subjectName, topicName, notes) {
        const sub = this.customData.find(s => s.name === subjectName);
        if (sub) {
            const top = sub.topics.find(t => t.name === topicName);
            if (top) {
                top.notes = notes;
                this.saveCustomData();
            }
        }
    }

    getSubjectsList() {
        const subjectsMap = {};
        MOCK_QUESTIONS.forEach(q => {
            if (!subjectsMap[q.subject]) subjectsMap[q.subject] = new Set();
            subjectsMap[q.subject].add(q.topic);
        });

        const merged = Object.keys(subjectsMap).map(sub => ({
            name: sub,
            topics: Array.from(subjectsMap[sub]).map(t => ({ name: t, isCustom: false, notes: "" }))
        }));

        this.customData.forEach(cSub => {
            const existing = merged.find(s => s.name === cSub.name);
            if (existing) {
                cSub.topics.forEach(cTop => {
                    if (!existing.topics.find(t => t.name === cTop.name)) {
                        existing.topics.push({ name: cTop.name, isCustom: true, notes: cTop.notes });
                    }
                });
            } else {
                merged.push({
                    name: cSub.name,
                    topics: cSub.topics.map(t => ({ name: t.name, isCustom: true, notes: t.notes }))
                });
            }
        });

        return merged;
    }

    // Attempt Model: { id, subject, topic, question, userAnswer, correctAnswer, correctness, mistakeType, confidence, timestamp }
    recordAttempt(attemptData) {
        const attempt = {
            id: Date.now().toString(36) + Math.random().toString(36).substr(2),
            timestamp: new Date().toISOString(),
            ...attemptData
        };
        this.cache.push(attempt);
        this.save();
        return attempt;
    }

    getHistory() {
        // Return sorted by newest first
        return [...this.cache].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    getStats() {
        const total = this.cache.length;
        if (total === 0) return { total: 0, accuracy: 0, subjects: {} };

        const correct = this.cache.filter(a => a.correctness).length;
        const accuracy = Math.round((correct / total) * 100);

        // Calculate stats per topic
        const topics = {};
        this.cache.forEach(attempt => {
            if (!topics[attempt.topic]) {
                topics[attempt.topic] = { total: 0, correct: 0, subject: attempt.subject };
            }
            topics[attempt.topic].total++;
            if (attempt.correctness) topics[attempt.topic].correct++;
        });

        // Compute accuracy per topic
        Object.keys(topics).forEach(topic => {
            const temp = topics[topic];
            temp.accuracy = Math.round((temp.correct / temp.total) * 100);
        });

        return { total, accuracy, topics };
    }

    getWeakTopics() {
        const stats = this.getStats();
        if (!stats.topics) return [];

        const topicsArr = Object.entries(stats.topics).map(([name, data]) => ({
            name,
            ...data
        }));

        // Sort by lowest accuracy
        return topicsArr.sort((a, b) => a.accuracy - b.accuracy);
    }

    getTopicAnalytics(topicName) {
        const topicAttempts = this.cache.filter(a => a.topic === topicName).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
        if (topicAttempts.length === 0) return { accuracy: null, attempts: 0, repeatedMistakes: false, suggestedDifficulty: 'Medium' };

        const correctCount = topicAttempts.filter(a => a.correctness).length;
        const accuracy = Math.round((correctCount / topicAttempts.length) * 100);

        // Detect repeated mistakes: If the last 2 attempts were incorrect
        let repeatedMistakes = false;
        if (topicAttempts.length >= 2) {
            const lastTwo = topicAttempts.slice(-2);
            if (!lastTwo[0].correctness && !lastTwo[1].correctness) {
                repeatedMistakes = true;
            }
        }

        let suggestedDifficulty = 'Medium';
        if (accuracy < 50) suggestedDifficulty = 'Easy';
        else if (accuracy >= 80) suggestedDifficulty = 'Hard';

        return { accuracy, attempts: topicAttempts.length, repeatedMistakes, suggestedDifficulty };
    }

    getQuestionsForPractice(filterTopic = null) {
        let pool = MOCK_QUESTIONS;
        if (filterTopic) {
            pool = pool.filter(q => q.topic === filterTopic);
        } else {
            // Adaptive algorithm: give higher weight to weak topics
            const weakTopics = this.getWeakTopics().filter(t => t.accuracy < 70).map(t => t.name);
            if (weakTopics.length > 0) {
                // 70% chance to pick from weak topics if any exist
                if (Math.random() < 0.7) {
                    const randomWeakTopic = weakTopics[Math.floor(Math.random() * weakTopics.length)];
                    const weakQuestions = pool.filter(q => q.topic === randomWeakTopic);
                    if (weakQuestions.length > 0) {
                        return weakQuestions;
                    }
                }
            }
        }
        return pool; // fallback return all
    }
}
