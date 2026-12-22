# MoodNoteFA - Persian Mood Diary

A simple Persian mood diary web application built with HTML, CSS, and JavaScript. Users can record their daily moods, view previous entries in a calendar, and explore mood statistics through charts.

## Project structure

- `html/` — HTML pages (home, calendar, charts, account)
- `css/` — stylesheets for application pages
- `js/` — JavaScript logic, mood data, storage, calendar, and charts
- `fonts/` — local font files
- `icons/` — mood icons and application icons
- `README.md` — project documentation

## Features

- Select one of six moods: happy, calm, neutral, sad, nervous, or angry.
- Choose a predefined sentence for the selected mood.
- Select dates using the Persian (Jalali) date picker.
- Save and update daily mood entries.
- Store entries in browser Local Storage.
- View mood history in a calendar.
- Display a weekly mood summary.
- Visualize mood statistics using doughnut and timeline charts.
- Filter chart data by a custom date range.

## Technologies and libraries

- HTML5
- CSS3
- JavaScript
- Browser Local Storage
- [Chart.js](https://www.chartjs.org/) — charts
- [Jalali Datepicker](https://github.com/majidh1/JalaliDatepicker) — Persian date picker

## Run locally

1. Open the project folder in Visual Studio Code.
2. Install the Live Server extension.
3. Open `html/index.html`.
4. Right-click and select **Open with Live Server**.

## Data storage

Mood entries are stored in the browser's Local Storage. Data is not sent to a backend server.

Clearing browser storage may permanently remove saved entries.

## Development status

The account page is currently under development.