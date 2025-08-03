# Target Tracker

A beautiful, modern web application to track your daily and monthly GA (Goal Achievement) targets.

## Features

### Daily Tracking
- Set daily GA target: **6**
- Input your daily progress with decimal precision
- Visual progress bar with real-time updates
- Status indicators: Not Started, In Progress, Completed, Exceeded Target
- Automatic date display

### Monthly Overview
- Automatic monthly target calculation (6 × days in month)
- Monthly progress tracking with percentage
- Key statistics:
  - Daily average performance
  - Days completed vs total days
  - Current streak counter

### Data Management
- **Persistent Storage**: All data is saved locally in your browser
- **History Tracking**: View your last 10 entries with completion status
- **Clear History**: Option to reset all data

## How to Use

1. **Start the Web Server**:
   ```bash
   python3 -m http.server 8000
   ```

2. **Open in Browser**:
   - Navigate to `http://localhost:8000`
   - The page will load with today's date and current month

3. **Track Your Progress**:
   - Enter your GA progress in the input field (0-20 range)
   - Click "Update" or press Enter
   - Watch the progress bars and statistics update automatically

4. **Monitor Your Performance**:
   - Check daily completion status
   - View monthly progress and statistics
   - Review recent history for trends

## Technical Details

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Modern UI**: Clean, professional interface with smooth animations
- **Local Storage**: Data persists between browser sessions
- **Real-time Updates**: Instant feedback and calculations
- **Accessibility**: Keyboard navigation and screen reader friendly

## Files Structure

- `index.html` - Main application structure
- `styles.css` - Modern CSS styling with animations
- `script.js` - JavaScript functionality and data management
- `README.md` - This documentation

## Browser Compatibility

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Data Privacy

All data is stored locally in your browser's localStorage. No data is sent to external servers, ensuring complete privacy of your tracking information.