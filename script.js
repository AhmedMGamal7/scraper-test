// Target Tracker JavaScript
class TargetTracker {
    constructor() {
        this.dailyTarget = 6;
        this.currentDate = new Date();
        this.data = this.loadData();
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
        this.updateDateDisplays();
    }

    initializeElements() {
        // Input elements
        this.gaInput = document.getElementById('gaInput');
        this.updateButton = document.getElementById('updateDaily');
        this.clearHistoryButton = document.getElementById('clearHistory');
        
        // Display elements
        this.currentDateEl = document.getElementById('currentDate');
        this.currentMonthEl = document.getElementById('currentMonth');
        this.dailyProgressEl = document.getElementById('dailyProgress');
        this.dailyPercentageEl = document.getElementById('dailyPercentage');
        this.dailyProgressFillEl = document.getElementById('dailyProgressFill');
        this.dailyStatusEl = document.getElementById('dailyStatus');
        
        // Monthly elements
        this.monthlyTargetEl = document.getElementById('monthlyTarget');
        this.monthlyTargetDisplayEl = document.getElementById('monthlyTargetDisplay');
        this.monthlyProgressEl = document.getElementById('monthlyProgress');
        this.monthlyPercentageEl = document.getElementById('monthlyPercentage');
        this.monthlyProgressFillEl = document.getElementById('monthlyProgressFill');
        
        // Stats elements
        this.dailyAverageEl = document.getElementById('dailyAverage');
        this.daysCompletedEl = document.getElementById('daysCompleted');
        this.currentStreakEl = document.getElementById('currentStreak');
        
        // History elements
        this.historyListEl = document.getElementById('historyList');
    }

    bindEvents() {
        this.updateButton.addEventListener('click', () => this.updateDailyProgress());
        this.clearHistoryButton.addEventListener('click', () => this.clearHistory());
        
        // Allow Enter key to update
        this.gaInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.updateDailyProgress();
            }
        });
        
        // Real-time input validation
        this.gaInput.addEventListener('input', (e) => {
            const value = parseFloat(e.target.value);
            if (value < 0) e.target.value = 0;
            if (value > 20) e.target.value = 20;
        });
    }

    loadData() {
        try {
            const savedData = localStorage.getItem('targetTrackerData');
            return savedData ? JSON.parse(savedData) : {};
        } catch (error) {
            console.error('Error loading data:', error);
            return {};
        }
    }

    saveData() {
        try {
            localStorage.setItem('targetTrackerData', JSON.stringify(this.data));
        } catch (error) {
            console.error('Error saving data:', error);
        }
    }

    getDateKey(date = this.currentDate) {
        return date.toISOString().split('T')[0];
    }

    getMonthKey(date = this.currentDate) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    updateDailyProgress() {
        const gaValue = parseFloat(this.gaInput.value) || 0;
        const dateKey = this.getDateKey();
        
        // Update data
        this.data[dateKey] = {
            ga: gaValue,
            timestamp: new Date().toISOString()
        };
        
        this.saveData();
        this.updateDisplay();
        
        // Show success feedback
        this.showFeedback('Progress updated successfully!', 'success');
        
        // Reset input
        this.gaInput.value = '';
    }

    updateDisplay() {
        this.updateDailyDisplay();
        this.updateMonthlyDisplay();
        this.updateHistory();
    }

    updateDailyDisplay() {
        const dateKey = this.getDateKey();
        const todayData = this.data[dateKey];
        const currentGA = todayData ? todayData.ga : 0;
        
        // Update progress
        this.dailyProgressEl.textContent = currentGA.toFixed(1);
        const percentage = Math.min((currentGA / this.dailyTarget) * 100, 100);
        this.dailyPercentageEl.textContent = `${percentage.toFixed(1)}%`;
        this.dailyProgressFillEl.style.width = `${percentage}%`;
        
        // Update status
        this.updateDailyStatus(currentGA);
    }

    updateDailyStatus(currentGA) {
        let statusClass, statusText, statusIcon;
        
        if (currentGA === 0) {
            statusClass = 'status-not-started';
            statusText = 'Not Started';
            statusIcon = 'fas fa-clock';
        } else if (currentGA < this.dailyTarget) {
            statusClass = 'status-in-progress';
            statusText = 'In Progress';
            statusIcon = 'fas fa-play';
        } else if (currentGA === this.dailyTarget) {
            statusClass = 'status-completed';
            statusText = 'Completed';
            statusIcon = 'fas fa-check';
        } else {
            statusClass = 'status-exceeded';
            statusText = 'Exceeded Target!';
            statusIcon = 'fas fa-star';
        }
        
        this.dailyStatusEl.className = `status-indicator ${statusClass}`;
        this.dailyStatusEl.innerHTML = `<i class="${statusIcon}"></i> ${statusText}`;
    }

    updateMonthlyDisplay() {
        const monthKey = this.getMonthKey();
        const monthData = this.getMonthData();
        
        // Calculate monthly target (days in month * daily target)
        const daysInMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0).getDate();
        const monthlyTarget = daysInMonth * this.dailyTarget;
        
        // Update monthly target display
        this.monthlyTargetEl.textContent = monthlyTarget;
        this.monthlyTargetDisplayEl.textContent = monthlyTarget;
        
        // Calculate monthly progress
        const monthlyProgress = monthData.totalGA;
        this.monthlyProgressEl.textContent = monthlyProgress.toFixed(1);
        
        const monthlyPercentage = Math.min((monthlyProgress / monthlyTarget) * 100, 100);
        this.monthlyPercentageEl.textContent = `${monthlyPercentage.toFixed(1)}%`;
        this.monthlyProgressFillEl.style.width = `${monthlyPercentage}%`;
        
        // Update stats
        this.updateMonthlyStats(monthData, daysInMonth);
    }

    getMonthData() {
        const monthKey = this.getMonthKey();
        const daysInMonth = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0).getDate();
        
        let totalGA = 0;
        let daysWithData = 0;
        let daysCompleted = 0;
        
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), day);
            const dateKey = this.getDateKey(date);
            const dayData = this.data[dateKey];
            
            if (dayData && dayData.ga > 0) {
                totalGA += dayData.ga;
                daysWithData++;
                if (dayData.ga >= this.dailyTarget) {
                    daysCompleted++;
                }
            }
        }
        
        return {
            totalGA,
            daysWithData,
            daysCompleted,
            dailyAverage: daysWithData > 0 ? totalGA / daysWithData : 0
        };
    }

    updateMonthlyStats(monthData, daysInMonth) {
        // Daily average
        this.dailyAverageEl.textContent = monthData.dailyAverage.toFixed(1);
        
        // Days completed
        this.daysCompletedEl.textContent = `${monthData.daysCompleted}/${daysInMonth}`;
        
        // Current streak
        const streak = this.calculateCurrentStreak();
        this.currentStreakEl.textContent = streak;
    }

    calculateCurrentStreak() {
        let streak = 0;
        const today = new Date(this.currentDate);
        
        for (let i = 0; i < 30; i++) { // Check last 30 days
            const checkDate = new Date(today);
            checkDate.setDate(today.getDate() - i);
            const dateKey = this.getDateKey(checkDate);
            const dayData = this.data[dateKey];
            
            if (dayData && dayData.ga >= this.dailyTarget) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }

    updateHistory() {
        const sortedEntries = Object.entries(this.data)
            .sort((a, b) => new Date(b[0]) - new Date(a[0]))
            .slice(0, 10); // Show last 10 entries
        
        if (sortedEntries.length === 0) {
            this.historyListEl.innerHTML = '<p class="no-data">No data yet. Start tracking your progress!</p>';
            return;
        }
        
        const historyHTML = sortedEntries.map(([dateKey, data]) => {
            const date = new Date(dateKey);
            const formattedDate = date.toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric'
            });
            
            const statusIcon = data.ga >= this.dailyTarget ? 
                '<i class="fas fa-check" style="color: #28a745;"></i>' : 
                '<i class="fas fa-clock" style="color: #ffc107;"></i>';
            
            return `
                <div class="history-item">
                    <div class="history-date">
                        ${statusIcon} ${formattedDate}
                    </div>
                    <div class="history-value">
                        GA: ${data.ga.toFixed(1)}
                    </div>
                </div>
            `;
        }).join('');
        
        this.historyListEl.innerHTML = historyHTML;
    }

    updateDateDisplays() {
        // Current date
        const dateOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        this.currentDateEl.textContent = this.currentDate.toLocaleDateString('en-US', dateOptions);
        
        // Current month
        const monthOptions = {
            year: 'numeric',
            month: 'long'
        };
        this.currentMonthEl.textContent = this.currentDate.toLocaleDateString('en-US', monthOptions);
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all history? This action cannot be undone.')) {
            this.data = {};
            this.saveData();
            this.updateDisplay();
            this.showFeedback('History cleared successfully!', 'info');
        }
    }

    showFeedback(message, type = 'success') {
        // Create feedback element
        const feedback = document.createElement('div');
        feedback.className = `feedback feedback-${type}`;
        feedback.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'times' : 'info'}"></i>
            ${message}
        `;
        
        // Add styles
        feedback.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#cce5ff'};
            color: ${type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#004085'};
            padding: 1rem 1.5rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            animation: slideIn 0.3s ease;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-weight: 500;
        `;
        
        // Add animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(feedback);
        
        // Remove after 3 seconds
        setTimeout(() => {
            feedback.style.animation = 'slideIn 0.3s ease reverse';
            setTimeout(() => {
                if (feedback.parentNode) {
                    feedback.parentNode.removeChild(feedback);
                }
                if (style.parentNode) {
                    style.parentNode.removeChild(style);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new TargetTracker();
});

// Handle page visibility change to update date if needed
document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        // Refresh the app if the date has changed
        const app = window.targetTracker;
        if (app) {
            const newDate = new Date();
            if (app.getDateKey(newDate) !== app.getDateKey(app.currentDate)) {
                location.reload();
            }
        }
    }
});