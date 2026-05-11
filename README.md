# Validation Flight Deck

Validation Flight Deck is a React learning project focused on form validation feedback and state visibility. It combines a flight deck page, a form lifecycle studio component, and signal metrics to show how validation status can be presented in a dashboard-style UI.

## Tech Stack

- React
- React DOM
- Create React App / react-scripts
- React Testing Library
- Jest DOM

## Folder Structure

```text
validation-flight-deck/
|-- public/
|   `-- index.html
|-- src/
|   |-- App.js
|   |-- index.css
|   |-- index.js
|   |-- setupTests.js
|   |-- components/
|   |   |-- FormLifecycleStudio.jsx
|   |   `-- SignalMetric.jsx
|   |-- pages/
|   |   `-- ValidationFlightDeck.jsx
|   `-- tests/
|-- package.json
`-- README.md
```

## Setup

1. Install Node.js 18 or later.
2. Open a terminal in this project folder.
3. Install dependencies:

```bash
npm install
```

## Run Locally

Start the development server:

```bash
npm start
```

Create a production build:

```bash
npm run build
```

Run tests:

```bash
npm test
```