# 🧠 The Burden of Brilliance

An absurdist single-page web application featuring a ridiculous Indian Gen Z anxiety quiz. The app calculates your "Indian Gen Z Anxiety Score," provides a clinical-style comedic diagnosis, and generates a downloadable meme report using the Canvas API and Chart.js.

## Features

- **12-Question Assessment:** Progress through a series of absurd but relatable questions with dynamic gradient backgrounds.
- **AI Analysis Mock:** A simulated AI analyzes your answers and calculates a personalized anxiety score, percentile, and funny prescriptions.
- **Official Report:** Your results are presented as an "official government-issued anxiety certificate" with a meme caption.
- **Data Visualization:** See your anxiety breakdown via interactive Bar and Doughnut charts built with Chart.js.
- **Downloadable Certificate:** Save your full report as an image using html2canvas.
- **Procedural Audio:** Upbeat chaotic synth loops and dramatic orchestral swells using the Web Audio API.

## Tech Stack

- HTML5 / CSS3 (CSS Variables, Flexbox/Grid, Animations)
- Vanilla JavaScript (ES Modules)
- [Chart.js](https://www.chartjs.org/) for data visualization
- [html2canvas](https://html2canvas.hertzen.com/) for exporting the report
- [Vite](https://vitejs.dev/) for the development server and bundling

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or higher)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the provided local URL in your browser.

## How to Play

1. Click **"BEGIN THE ASSESSMENT"** to start the quiz.
2. Toggle the **Audio** button in the top right to enhance the chaos.
3. Answer the 12 questions honestly (or delusionally).
4. Wait for the AI to calculate your anxiety score.
5. Review your official report, check your charts, and click **"Download My Report"** to save your diagnosis.
6. Share your score with the world!

## License

MIT
