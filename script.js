class StudyPlannerAI {
    constructor() {
        this.form = document.getElementById('studyForm');
        this.chatContainer = document.getElementById('chatContainer');
        this.resultContainer = document.getElementById('studyPlanResult');
        this.inputForm = document.getElementById('inputForm');
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Add some interactive features
        this.addFormInteractions();
    }

    addFormInteractions() {
        // Add real-time validation feedback
        const inputs = this.form.querySelectorAll('input, textarea, select');
        inputs.forEach(input => {
            input.addEventListener('focus', (e) => {
                e.target.style.borderColor = '#4facfe';
            });
            
            input.addEventListener('blur', (e) => {
                if (e.target.value.trim() === '' && e.target.hasAttribute('required')) {
                    e.target.style.borderColor = '#dc3545';
                } else {
                    e.target.style.borderColor = '#e9ecef';
                }
            });
        });
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showError('Please fill in all required fields correctly.');
            return;
        }
        
        const formData = this.getFormData();
        this.showUserMessage(formData);
        this.showLoading();
        
        // Simulate AI processing time
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const studyPlan = this.generateStudyPlan(formData);
        this.showAIResponse(studyPlan);
        
        this.inputForm.style.display = 'none';
    }

    validateForm() {
        const requiredFields = ['subjects', 'weekdayHours', 'weekendHours', 'deadlines', 'studyStyle', 'timePreference'];
        return requiredFields.every(fieldId => {
            const field = document.getElementById(fieldId);
            return field.value.trim() !== '';
        });
    }

    getFormData() {
        return {
            subjects: document.getElementById('subjects').value.split(',').map(s => s.trim()).filter(s => s),
            weekdayHours: parseInt(document.getElementById('weekdayHours').value),
            weekendHours: parseInt(document.getElementById('weekendHours').value),
            deadlines: document.getElementById('deadlines').value.trim(),
            studyStyle: document.getElementById('studyStyle').value,
            timePreference: document.getElementById('timePreference').value,
            commitments: document.getElementById('commitments').value.trim()
        };
    }

    showUserMessage(formData) {
        const message = document.createElement('div');
        message.className = 'message';
        message.innerHTML = `
            <div class="user-message">
                <p><strong>Here are my study details:</strong></p>
                <p>📖 <strong>Subjects:</strong> ${formData.subjects.join(', ')}</p>
                <p>⏰ <strong>Study Hours:</strong> ${formData.weekdayHours}h weekdays, ${formData.weekendHours}h weekends</p>
                <p>📅 <strong>Deadlines:</strong> ${formData.deadlines}</p>
                <p>🎯 <strong>Study Style:</strong> ${this.getStyleLabel(formData.studyStyle)}</p>
                <p>🌅 <strong>Time Preference:</strong> ${this.getTimeLabel(formData.timePreference)}</p>
                ${formData.commitments ? `<p>📋 <strong>Commitments:</strong> ${formData.commitments}</p>` : ''}
            </div>
        `;
        this.chatContainer.appendChild(message);
        this.scrollToBottom();
    }

    getStyleLabel(style) {
        const labels = {
            'short': 'Short sessions (25-45 mins)',
            'long': 'Long deep-focus blocks (1-3 hours)',
            'mixed': 'Mixed approach'
        };
        return labels[style] || style;
    }

    getTimeLabel(time) {
        const labels = {
            'morning': 'Morning person',
            'evening': 'Night owl',
            'afternoon': 'Afternoon focused'
        };
        return labels[time] || time;
    }

    showLoading() {
        const loading = document.createElement('div');
        loading.className = 'message loading';
        loading.innerHTML = 'Creating your personalized study plan...';
        loading.id = 'loadingMessage';
        this.chatContainer.appendChild(loading);
        this.scrollToBottom();
    }

    showError(message) {
        const error = document.createElement('div');
        error.className = 'message';
        error.innerHTML = `
            <div class="ai-message" style="background: linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%);">
                <p><strong>Oops!</strong> ${message}</p>
            </div>
        `;
        this.chatContainer.appendChild(error);
        this.scrollToBottom();
        
        // Remove error after 5 seconds
        setTimeout(() => error.remove(), 5000);
    }

    generateStudyPlan(data) {
        const totalWeeklyHours = (data.weekdayHours * 5) + (data.weekendHours * 2);
        const hoursPerSubject = Math.floor(totalWeeklyHours / data.subjects.length);
        
        return {
            summary: {
                totalHours: totalWeeklyHours,
                subjects: data.subjects.length,
                style: data.studyStyle,
                timePreference: data.timePreference,
                hoursPerSubject: hoursPerSubject
            },
            schedule: this.generateWeeklySchedule(data),
            tips: this.generateTips(data),
            breakdownBySubject: this.generateSubjectBreakdown(data)
        };
    }

    generateWeeklySchedule(data) {
        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
        const schedule = {};
        
        days.forEach((day, index) => {
            const isWeekend = index >= 5;
            const dailyHours = isWeekend ? data.weekendHours : data.weekdayHours;
            const sessionsPerDay = this.calculateSessionsPerDay(data.studyStyle, dailyHours);
            
            schedule[day] = {
                totalHours: dailyHours,
                sessions: this.generateDailySessions(data, sessionsPerDay, isWeekend, day)
            };
        });
        
        return schedule;
    }

    calculateSessionsPerDay(studyStyle, dailyHours) {
        switch(studyStyle) {
            case 'short':
                return Math.ceil(dailyHours * 60 / 45); // 45-minute sessions
            case 'long':
                return Math.ceil(dailyHours / 2); // 2-hour sessions
            case 'mixed':
                return Math.ceil(dailyHours); // 1-hour sessions
            default:
                return Math.ceil(dailyHours);
        }
    }

    generateDailySessions(data, sessionCount, isWeekend, day) {
        const sessions = [];
        const subjects = [...data.subjects];
        
        // Ensure we don't exceed the number of subjects
        const actualSessions = Math.min(sessionCount, subjects.length * 2);
        
        for (let i = 0; i < actualSessions; i++) {
            const subject = subjects[i % subjects.length];
            const timeSlot = this.getTimeSlot(data.timePreference, i, isWeekend);
            const duration = this.getSessionDuration(data.studyStyle);
            
            sessions.push({
                subject,
                time: timeSlot,
                duration,
                priority: this.getPriority(subject, data.deadlines),
                type: this.getSessionType(i, actualSessions)
            });
        }
        
        return sessions;
    }

    getSessionDuration(studyStyle) {
        const durations = {
            'short': ['30 min', '45 min'],
            'long': ['1.5 hours', '2 hours', '2.5 hours'],
            'mixed': ['45 min', '1 hour', '1.5 hours']
        };
        
        const options = durations[studyStyle] || durations['mixed'];
        return options[Math.floor(Math.random() * options.length)];
    }

    getSessionType(index, total) {
        if (index === 0) return 'review';
        if (index === total - 1) return 'summary';
        return 'new content';
    }

    getTimeSlot(preference, sessionIndex, isWeekend) {
        const timeSlots = {
            morning: {
                weekday: ['7:00 AM', '8:30 AM', '10:00 AM', '11:30 AM'],
                weekend: ['8:00 AM', '9:30 AM', '11:00 AM', '12:30 PM']
            },
            afternoon: {
                weekday: ['1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM'],
                weekend: ['1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM']
            },
            evening: {
                weekday: ['6:00 PM', '7:30 PM', '9:00 PM'],
                weekend: ['6:30 PM', '8:00 PM', '9:30 PM']
            }
        };
        
        const dayType = isWeekend ? 'weekend' : 'weekday';
        const slots = timeSlots[preference][dayType];
        
        return slots[sessionIndex % slots.length];
    }

    getPriority(subject, deadlines) {
        const deadlineText = deadlines.toLowerCase();
        const subjectLower = subject.toLowerCase();
        
        // Check if subject is mentioned in deadlines
        if (deadlineText.includes(subjectLower)) {
            return 'high';
        }
        
        // Check for urgency keywords
        const urgentKeywords = ['exam', 'test', 'quiz', 'final', 'midterm'];
        const hasUrgentKeyword = urgentKeywords.some(keyword => 
            deadlineText.includes(keyword) && deadlineText.includes(subjectLower)
        );
        
        if (hasUrgentKeyword) {
            return 'high';
        }
        
        // Randomly assign medium or low priority
        return Math.random() > 0.6 ? 'medium' : 'low';
    }

    generateSubjectBreakdown(data) {
        const totalWeeklyHours = (data.weekdayHours * 5) + (data.weekendHours * 2);
        const baseHoursPerSubject = Math.floor(totalWeeklyHours / data.subjects.length);
        
        return data.subjects.map((subject, index) => {
            const priority = this.getPriority(subject, data.deadlines);
            const adjustedHours = priority === 'high' ? baseHoursPerSubject + 2 : 
                                 priority === 'low' ? Math.max(1, baseHoursPerSubject - 1) : 
                                 baseHoursPerSubject;
            
            return {
                name: subject,
                weeklyHours: adjustedHours,
                focusAreas: this.generateFocusAreas(subject),
                priority: priority,
                progressTracking: this.generateProgressTracker(subject)
            };
        });
    }

    generateFocusAreas(subject) {
        const commonAreas = {
            'mathematics': ['Problem solving', 'Formula review', 'Practice tests', 'Concept application'],
            'math': ['Problem solving', 'Formula review', 'Practice tests', 'Concept application'],
            'biology': ['Concept review', 'Diagram practice', 'Lab reports', 'Classification'],
            'spanish': ['Vocabulary', 'Grammar', 'Conversation practice', 'Reading comprehension'],
            'history': ['Timeline review', 'Essay writing', 'Document analysis', 'Key figures'],
            'chemistry': ['Equations', 'Lab work', 'Periodic table', 'Molecular structures'],
            'physics': ['Problem sets', 'Concept review', 'Formula application', 'Lab experiments'],
            'english': ['Reading comprehension', 'Essay writing', 'Grammar', 'Literature analysis'],
            'computer science': ['Coding practice', 'Algorithm study', 'Project work', 'Theory review'],
            'programming': ['Code practice', 'Debugging', 'Project development', 'Concept review']
        };
        
        const subjectLower = subject.toLowerCase();
        const matchedAreas = Object.keys(commonAreas).find(key => 
            subjectLower.includes(key) || key.includes(subjectLower)
        );
        
        return matchedAreas ? commonAreas[matchedAreas] : ['Reading', 'Practice', 'Review', 'Application'];
    }

    generateProgressTracker(subject) {
        return {
            method: 'Weekly checklist',
            target: 'Complete 80% of scheduled sessions',
            review: 'Sunday evening reflection'
        };
    }

    generateTips(data) {
        const baseTips = [
            'Use the Pomodoro Technique: 25 min focus + 5 min break',
            'Start with your most challenging subject when energy is high',
            'Review previous day\'s material for 10 minutes before new topics',
            'Create a dedicated study space free from distractions',
            'Use active recall: test yourself instead of just re-reading',
            'Take notes by hand when possible - it improves retention',
            'Set specific goals for each study session',
            'Use the Feynman Technique: explain concepts in simple terms'
        ];

        const styleTips = {
            'short': [
                'Take a 15-minute break between sessions to maintain focus',
                'Use timers to keep sessions focused and productive',
                'Switch subjects every few sessions to maintain interest'
            ],
            'long': [
                'Include a 10-minute break every hour during long sessions',
                'Stay hydrated and have healthy snacks nearby',
                'Do light stretching or movement during breaks'
            ],
            'mixed': [
                'Alternate between short and long sessions based on subject difficulty',
                'Use shorter sessions for review and longer ones for new material',
                'Match session length to your energy levels throughout the day'
            ]
        };

        const timeTips = {
            'morning': [
                'Review challenging concepts in the morning when your mind is fresh',
                'Have a consistent morning routine to get into study mode',
                'Tackle problem-solving subjects early in the day'
            ],
            'evening': [
                'Use evening sessions for review and lighter material',
                'Avoid screens 1 hour before bedtime for better sleep',
                'End with relaxing subjects like reading or review'
            ],
            'afternoon': [
                'Take advantage of post-lunch energy with active learning methods',
                'Use afternoon time for collaborative study or discussion',
                'Have a light, healthy lunch to maintain energy levels'
            ]
        };

        const combinedTips = [
            ...baseTips.slice(0, 5), // First 5 base tips
            ...styleTips[data.studyStyle] || [],
            ...timeTips[data.timePreference] || [],
            ...baseTips.slice(5) // Remaining base tips
        ];

        return combinedTips.filter(Boolean).slice(0, 8); // Limit to 8 tips
    }

    showAIResponse(studyPlan) {
        // Remove loading message
        const loadingMsg = document.getElementById('loadingMessage');
        if (loadingMsg) loadingMsg.remove();

        const message = document.createElement('div');
        message.className = 'message';
        message.innerHTML = `
            <div class="ai-message">
                <p><strong>Perfect! I've created your personalized study plan! 🎉</strong></p>
                <p>Based on your ${studyPlan.summary.totalHours} weekly study hours across ${studyPlan.summary.subjects} subjects (averaging ${studyPlan.summary.hoursPerSubject}h per subject), here's your optimized schedule:</p>
            </div>
        `;

        const studyPlanDiv = document.createElement('div');
        studyPlanDiv.className = 'study-plan';
        studyPlanDiv.innerHTML = this.renderStudyPlan(studyPlan);

        this.chatContainer.appendChild(message);
        this.chatContainer.appendChild(studyPlanDiv);
        
        // Add interactive elements
        this.addInteractiveElements();
        
        this.scrollToBottom();
    }

    renderStudyPlan(plan) {
        const scheduleHTML = Object.entries(plan.schedule).map(([day, info]) => `
            <div class="plan-section">
                <h3>${day} - ${info.totalHours} hours</h3>
                ${info.sessions.map((session, index) => `
                    <div class="schedule-item priority-${session.priority}" data-session="${day}-${index}">
                        <strong>${session.time}</strong> - ${session.subject} (${session.duration})
                        <div style="font-size: 0.9em; opacity: 0.7; margin-top: 5px;">
                            <span style="float: left;">Type: ${session.type}</span>
                            <span style="float: right;">${session.priority} priority</span>
                        </div>
                        <div style="clear: both;"></div>
                    </div>
                `).join('')}
            </div>
        `).join('');

        const subjectBreakdown = plan.breakdownBySubject.map((subject, index) => `
            <div class="schedule-item priority-${subject.priority}" data-subject="${index}">
                <div style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>${subject.name}</strong> - ${subject.weeklyHours}h/week
                        <br><small>Focus: ${subject.focusAreas.slice(0, 3).join(', ')}</small>
                    </div>
                    <div style="text-align: right; font-size: 0.8em;">
                        <div>${subject.priority} priority</div>
                        <div>Track: ${subject.progressTracking.method}</div>
                    </div>
                </div>
            </div>
        `).join('');

        const motivationalQuotes = [
            "Success is the sum of small efforts, repeated day in and day out. 💪",
            "The expert in anything was once a beginner. 🌟",
            "Education is the most powerful weapon which you can use to change the world. 📚",
            "Learning never exhausts the mind. 🧠",
            "The beautiful thing about learning is that no one can take it away from you. ✨"
        ];
        
        const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];

        return `
            <h2>📅 Your Weekly Study Schedule</h2>
            <div style="margin-bottom: 20px; padding: 15px; background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); border-radius: 10px; text-align: center;">
                <p style="margin: 0; font-style: italic; color: #1976d2;">"${randomQuote}"</p>
            </div>
            
            ${scheduleHTML}
            
            <div class="plan-section">
                <h3>📊 Subject Breakdown & Focus Areas</h3>
                ${subjectBreakdown}
            </div>
            
            <div class="plan-section">
                <h3>📈 Progress Tracking System</h3>
                <div class="schedule-item">
                    <strong>Daily Check-ins:</strong> Mark completed sessions with ✅
                    <br><strong>Weekly Review:</strong> Assess progress and adjust if needed
                    <br><strong>Goal:</strong> Complete 80% of scheduled sessions per week
                    <br><strong>Reward System:</strong> Treat yourself after achieving weekly goals! 🎉
                </div>
            </div>
            
            <div class="tips">
                <h4>💡 Personalized Success Tips</h4>
                <ul>
                    ${plan.tips.map(tip => `<li>${tip}</li>`).join('')}
                </ul>
            </div>
            
            <div class="plan-section">
                <h3>🛠️ Emergency Study Strategies</h3>
                <div class="schedule-item">
                    <strong>If you fall behind:</strong>
                    <br>• Prioritize high-priority subjects first
                    <br>• Use 15-minute micro-sessions for quick reviews
                    <br>• Focus on key concepts rather than details
                    <br>• Don't skip breaks - they prevent burnout
                    <br>• Adjust next week's schedule based on what you learned
                </div>
            </div>
            
            <div style="margin-top: 30px; padding: 25px; background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%); border-radius: 15px; text-align: center;">
                <h4 style="color: #2e7d32; margin-bottom: 15px;">🎯 Ready to Transform Your Study Game?</h4>
                <p style="margin-bottom: 15px; color: #388e3c;">Your personalized plan is ready! Remember, consistency beats perfection.</p>
                <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap;">
                    <button class="btn motivation-btn" style="width: auto; padding: 10px 20px; font-size: 14px;" onclick="showDailyMotivation()">
                        📱 Get Daily Reminders
                    </button>
                    <button class="btn study-timer-btn" style="width: auto; padding: 10px 20px; font-size: 14px;" onclick="startStudyTimer()">
                        ⏱️ Start Study Timer
                    </button>
                    <button class="btn progress-btn" style="width: auto; padding: 10px 20px; font-size: 14px;" onclick="showProgressTracker()">
                        📊 Track Progress
                    </button>
                </div>
            </div>
        `;
    }

    addInteractiveElements() {
        // Make schedule items clickable for more details
        const scheduleItems = document.querySelectorAll('.schedule-item[data-session]');
        scheduleItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.target.style.background = e.target.style.background === 'rgb(200, 230, 201)' ? '' : '#c8e6c9';
                const isCompleted = e.target.style.background === 'rgb(200, 230, 201)';
                const icon = isCompleted ? ' ✅' : '';
                if (!e.target.textContent.includes('✅')) {
                    e.target.innerHTML += icon;
                }
            });
        });

        // Add hover effects to subject breakdown
        const subjectItems = document.querySelectorAll('.schedule-item[data-subject]');
        subjectItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'translateX(10px)';
                item.style.transition = 'transform 0.3s ease';
            });
            
            item.addEventListener('mouseleave', () => {
                item.style.transform = 'translateX(0)';
            });
        });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
        }, 100);
    }
}

// Global functions for interactive buttons
function showDailyMotivation() {
    const motivations = [
        "🌟 Today is a new opportunity to grow! Start with your first study session.",
        "💪 Remember: Every expert was once a beginner. You've got this!",
        "📚 Small progress daily leads to big results yearly. Keep going!",
        "✨ Your future self will thank you for the effort you put in today.",
        "🎯 Focus on progress, not perfection. One session at a time!",
        "🚀 Consistency is your superpower. Show up for yourself today!",
        "🌈 Learning is a journey, not a destination. Enjoy the process!",
        "💎 Every minute you study is an investment in your future self."
    ];
    
    const randomMotivation = motivations[Math.floor(Math.random() * motivations.length)];
    
    alert(`Daily Motivation 💫\n\n${randomMotivation}\n\nSet a daily reminder on your phone to get motivated messages like this every day!`);
}

function startStudyTimer() {
    const sessionTypes = ['25 minutes (Pomodoro)', '45 minutes (Short session)', '90 minutes (Deep focus)'];
    const choice = prompt(`Choose your study session:\n\n1. ${sessionTypes[0]}\n2. ${sessionTypes[1]}\n3. ${sessionTypes[2]}\n\nEnter 1, 2, or 3:`);
    
    const durations = [25, 45, 90];
    const selectedDuration = durations[parseInt(choice) - 1];
    
    if (selectedDuration) {
        alert(`⏰ Study Timer Started!\n\nDuration: ${selectedDuration} minutes\n\nTip: Set a timer on your device and focus completely on your study material. Take a 5-10 minute break when the timer goes off!`);
    } else {
        alert('Invalid choice. Please try again and enter 1, 2, or 3.');
    }
}

function showProgressTracker() {
    const today = new Date().toLocaleDateString();
    const trackingTemplate = `📊 WEEKLY PROGRESS TRACKER\n\n` +
        `Week of: ${today}\n\n` +
        `📅 DAILY CHECKLIST:\n` +
        `□ Monday - __ sessions completed\n` +
        `□ Tuesday - __ sessions completed\n` +
        `□ Wednesday - __ sessions completed\n` +
        `□ Thursday - __ sessions completed\n` +
        `□ Friday - __ sessions completed\n` +
        `□ Saturday - __ sessions completed\n` +
        `□ Sunday - __ sessions completed\n\n` +
        `🎯 WEEKLY GOALS:\n` +
        `□ Complete 80% of scheduled sessions\n` +
        `□ Review all subjects at least once\n` +
        `□ Stay consistent with break times\n\n` +
        `💭 WEEKLY REFLECTION:\n` +
        `What worked well: ___________\n` +
        `What to improve: ___________\n` +
        `Next week's focus: _________\n\n` +
        `Copy this template to track your progress!`;
    
    alert(trackingTemplate);
}

// Initialize the Study Planner AI when page loads
document.addEventListener('DOMContentLoaded', () => {
    new StudyPlannerAI();
    
    // Add some additional UI enhancements
    setTimeout(() => {
        console.log('🤖 AI Study Planner loaded successfully!');
        console.log('💡 Tip: Fill out the form to get your personalized study plan!');
    }, 1000);
});