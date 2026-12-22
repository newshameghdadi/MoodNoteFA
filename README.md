# MoodNoteFA – Persian Mood Diary

MoodNoteFA is a Persian, right-to-left (RTL) mood diary web application developed using HTML, CSS, and JavaScript. It provides a simple and user-friendly way to track daily emotions by allowing users to select their mood and choose from predefined sentences instead of writing lengthy journal entries.

The application helps users keep track of their emotional experiences, review their mood history, and explore mood patterns through visual charts.

## Features

- **Daily Mood Tracking:** Choose from six different moods: Happy, Calm, Neutral, Sad, Nervous, and Angry.
- **Predefined Mood Sentences:** Select a sentence that best describes your current feelings.
- **Persian Date Support:** Navigate and select dates using the Jalali calendar.
- **Daily Entries:** Save or update one mood entry per day.
- **Local Data Storage:** Store mood entries directly in the browser using Local Storage.
- **Mood Calendar:** Review previously recorded moods through an interactive calendar.
- **Weekly Summary:** Get an overview of mood records for the week.
- **Mood Statistics:** Explore emotional patterns using doughnut and timeline charts.
- **Custom Date Filtering:** Analyze mood statistics within a selected date range.
- **Persian UI:** A fully Persian interface with right-to-left layout support.

## Technologies & Libraries

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Browser Local Storage
- [Chart.js](https://www.chartjs.org/) – Data visualization and charts
- [Jalali Datepicker](https://github.com/majidh1/JalaliDatepicker) – Persian date selection
- [Vazirmatn](https://github.com/rastikerdar/vazirmatn) – Persian typography

## Project Structure

```text
MoodNoteFA/
├── css/          # Application stylesheets
├── fonts/        # Local font files
├── html/         # HTML pages
├── icons/        # Mood and interface icons
├── js/           # JavaScript modules and application logic
└── README.md     # Project documentation
```

## Run Locally

To run the application on your local machine:

1. Clone or download this repository.
2. Open the project folder in Visual Studio Code.
3. Install the **Live Server** extension.
4. Open `html/index.html`.
5. Right-click and select **Open with Live Server**.

## Data Storage & Privacy

Mood entries are stored locally in the browser using Local Storage. No backend server or external database is used to store user entries.

**Important:** Clearing the browser's Local Storage may permanently delete saved mood entries.

## Development Status

The account page is currently under development. Other application sections are available for local use.
