# Student Expense Tracker

A small application for recording expenses and showing totals by category. Data is stored in the browser, so it remains after a refresh.

**Live demo:** add your link after deployment
**Stack:** HTML, CSS, JavaScript, browser localStorage

## Features
- Add an expense with description, amount (PHP), category, and date
- Validation messages for empty descriptions and invalid amounts
- Grand total and a bar for each category
- Expenses listed newest first; delete one or clear all
- Keyboard accessible with labelled fields

## Run locally
Extract the folder, then open `index.html` in your browser. No installation needed.

## Structure
```
index.html       page markup
css/styles.css   styling and responsive layout
js/app.js        add / delete / totals logic and localStorage saving
```

## How it works
`app.js` keeps an `expenses` array. Every change calls `saveExpenses()` (writes JSON to localStorage) and `render()`, which recalculates the total, groups amounts by category, and rebuilds the list.

## Deploy
Push to a public GitHub repo, then Settings > Pages > `main` branch, `/ (root)`.

## Notes
Starter code was AI-assisted. Study `js/app.js` until you can explain every function, and add your own improvements (for example, a monthly filter) before submitting.
