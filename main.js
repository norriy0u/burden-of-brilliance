import Chart from 'chart.js/auto';
import html2canvas from 'html2canvas';

// =========================================
// DATA
// =========================================
const QUESTIONS = [
  {
    q: "How many rotis is too many?",
    options: [
      { text: "2", score: 1 },
      { text: "The concept of 'too many' is a myth", score: 2 },
      { text: "Depends on the sabzi", score: 3 },
      { text: "I don't count, I just eat", score: 4 }
    ]
  },
  {
    q: "Your LinkedIn says 'Open to Work.' How long has it said that?",
    options: [
      { text: "A week", score: 1 },
      { text: "3 months", score: 2 },
      { text: "What is time", score: 3 },
      { text: "It's been there so long it's load-bearing", score: 4 }
    ]
  },
  {
    q: "Your mom sends a voice note at 6am. Your response?",
    options: [
      { text: "Listen immediately", score: 1 },
      { text: "Put it on 2x speed", score: 2 },
      { text: "Screenshot the waveform and reply '😊'", score: 3 },
      { text: "Silently combust", score: 4 }
    ]
  },
  {
    q: "How often do you catastrophize a 'We need to talk' text?",
    options: [
      { text: "Never", score: 1 },
      { text: "Sometimes", score: 2 },
      { text: "I simply transcend", score: 3 },
      { text: "I've already written my will", score: 4 }
    ]
  },
  {
    q: "Your college WhatsApp group sends 200 messages. How many do you read?",
    options: [
      { text: "All", score: 1 },
      { text: "Only tagged ones", score: 2 },
      { text: "I muted it in 2019", score: 3 },
      { text: "The group is now my screensaver", score: 4 }
    ]
  },
  {
    q: "You have a 9am class/meeting. Your alarm is set for?",
    options: [
      { text: "8:45", score: 1 },
      { text: "Exactly 8:59:59", score: 2 },
      { text: "7am (snooze 7 times)", score: 3 },
      { text: "I do not acknowledge morning", score: 4 }
    ]
  },
  {
    q: "Rate your situationship status.",
    options: [
      { text: "Crystal clear", score: 1 },
      { text: "Complicated", score: 2 },
      { text: "We're undefined in 4 languages", score: 3 },
      { text: "The anxiety graph goes vertical here", score: 4 }
    ]
  },
  {
    q: "Instagram Reels consumed today?",
    options: [
      { text: "A healthy 10", score: 1 },
      { text: "30-50", score: 2 },
      { text: "87", score: 3 },
      { text: "I AM the reel at this point", score: 4 }
    ]
  },
  {
    q: "Last time you drank water without being reminded?",
    options: [
      { text: "Today", score: 1 },
      { text: "Yesterday", score: 2 },
      { text: "My body runs on chai", score: 3 },
      { text: "Define 'water'", score: 4 }
    ]
  },
  {
    q: "Your anxiety is best described as:",
    options: [
      { text: "A gentle hum", score: 1 },
      { text: "A medium buzz", score: 2 },
      { text: "A philosophical state of being", score: 3 },
      { text: "A constant background scream", score: 4 }
    ]
  },
  {
    q: "CGPA: Your relationship with it?",
    options: [
      { text: "It does not define me (it defines me)", score: 1 },
      { text: "We don't talk", score: 2 },
      { text: "I check it like crypto prices", score: 3 },
      { text: "Sent it to therapy", score: 4 }
    ]
  },
  {
    q: "Final question. You are reading this at:",
    options: [
      { text: "11am (productive)", score: 1 },
      { text: "3pm (procrastination)", score: 2 },
      { text: "11pm (chaos)", score: 3 },
      { text: "4am (we don't discuss this)", score: 4 }
    ]
  }
];

let currentQ = 0;
let totalScore = 0;
let userAnswers = [];
let chart1Instance = null;
let chart2Instance = null;

// Burnout counter
let burnouts = parseInt(localStorage.getItem('brilliance_burnouts') || '0');
document.getElementById('burnout-count').textContent = burnouts.toLocaleString();

// =========================================
// AUDIO SYSTEM (Web Audio API)
// =========================================
let audioCtx = null;
let isAudioOn = false;
let quizLoopNode = null;
let masterGain = null;

function initAudio() {
  if (audioCtx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContext();
  masterGain = audioCtx.createGain();
  masterGain.connect(audioCtx.destination);
  masterGain.gain.value = 0.2;
}

function playQuizLoop() {
  if (!isAudioOn || !audioCtx) return;
  stopQuizLoop(); // Stop previous
  
  // Chaotic arpeggiated square wave (E4, G4, B4, D5)
  // Freqs: 329.63, 392.00, 493.88, 587.33
  const freqs = [329.63, 392.00, 493.88, 587.33];
  let step = 0;
  
  quizLoopNode = audioCtx.createOscillator();
  quizLoopNode.type = 'square';
  const gain = audioCtx.createGain();
  
  quizLoopNode.connect(gain);
  gain.connect(masterGain);
  
  // Create an interval to change frequency based on 140 BPM
  // 140 BPM = 2.33 beats per sec = 428ms per beat. Let's do 16th notes -> ~107ms
  let nextNoteTime = audioCtx.currentTime;
  
  // We'll use a hacky setInterval for the loop to keep it simple, 
  // though precise scheduling is better
  const interval = setInterval(() => {
    if (!quizLoopNode) {
      clearInterval(interval);
      return;
    }
    const t = audioCtx.currentTime;
    quizLoopNode.frequency.setValueAtTime(freqs[step % 4], t);
    
    // envelope
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    
    step++;
  }, 107);
  
  quizLoopNode.intervalId = interval;
  quizLoopNode.start();
}

function stopQuizLoop() {
  if (quizLoopNode) {
    clearInterval(quizLoopNode.intervalId);
    quizLoopNode.stop();
    quizLoopNode.disconnect();
    quizLoopNode = null;
  }
}

function playReportSwell() {
  if (!isAudioOn || !audioCtx) return;
  stopQuizLoop();
  
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  
  osc1.type = 'sine';
  osc2.type = 'sine';
  
  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(masterGain);
  
  const t = audioCtx.currentTime;
  
  // Ascending chord
  osc1.frequency.setValueAtTime(220, t);
  osc1.frequency.linearRampToValueAtTime(440, t + 2);
  
  osc2.frequency.setValueAtTime(277.18, t); // C#4
  osc2.frequency.linearRampToValueAtTime(554.37, t + 2); // C#5
  
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(0.5, t + 1);
  gain.gain.linearRampToValueAtTime(0, t + 3);
  
  osc1.start(t);
  osc2.start(t);
  osc1.stop(t + 3);
  osc2.stop(t + 3);
}

document.getElementById('btn-audio').addEventListener('click', (e) => {
  if (!audioCtx) initAudio();
  isAudioOn = !isAudioOn;
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  e.target.textContent = isAudioOn ? '🧠 Audio: ON' : '🧠 Audio: OFF';
  e.target.style.background = isAudioOn ? '#fff' : 'rgba(0,0,0,0.5)';
  e.target.style.color = isAudioOn ? '#000' : '#fff';
  
  if (isAudioOn && document.getElementById('screen-quiz').classList.contains('active')) {
    playQuizLoop();
  } else {
    stopQuizLoop();
  }
});

// =========================================
// UI LOGIC
// =========================================
function switchScreen(from, to) {
  document.getElementById(from).classList.remove('active');
  document.getElementById(from).classList.add('hidden');
  
  setTimeout(() => {
    document.getElementById(to).classList.remove('hidden');
    document.getElementById(to).classList.add('active');
  }, 100);
}

document.getElementById('btn-start').addEventListener('click', () => {
  if (!audioCtx && !isAudioOn) {
    // try to init anyway on user gesture
    initAudio();
  }
  burnouts++;
  localStorage.setItem('brilliance_burnouts', burnouts.toString());
  
  switchScreen('screen-intro', 'screen-quiz');
  if (isAudioOn) playQuizLoop();
  renderQuestion();
});

function renderQuestion() {
  const qData = QUESTIONS[currentQ];
  document.getElementById('question-number').textContent = `Q${currentQ + 1}/12`;
  document.getElementById('question-text').textContent = qData.q;
  
  const optionsGrid = document.getElementById('options-container');
  optionsGrid.innerHTML = '';
  
  qData.options.forEach((opt, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = opt.text;
    btn.onclick = () => handleAnswer(opt, index);
    optionsGrid.appendChild(btn);
  });
  
  // Set background gradient
  document.getElementById('screen-quiz').style.background = `var(--grad-${currentQ + 1})`;
}

function handleAnswer(opt, index) {
  totalScore += opt.score;
  userAnswers.push({ q: QUESTIONS[currentQ].q, a: opt.text });
  
  if (currentQ < 11) {
    currentQ++;
    renderQuestion();
  } else {
    finishQuiz();
  }
}

// =========================================
// AI MOCK GENERATION
// =========================================
async function generateReport() {
  // Mock delay
  await new Promise(r => setTimeout(r, 3000));
  
  const percentile = Math.min(99, Math.floor((totalScore / 48) * 100) + Math.floor(Math.random()*10));
  
  let title = "";
  if (totalScore < 20) title = "CHILLING VIBE MASTER";
  else if (totalScore < 30) title = "BORDERLINE DELUSIONAL";
  else if (totalScore < 40) title = "PROFESSIONAL OVERTHINKER";
  else title = "CHIEF ANXIETY OFFICER";

  return {
    title,
    score: totalScore,
    percentile: `You are more anxious than ${percentile}% of participants`,
    diagnosis: `Patient exhibits chronic signs of 'what if' syndrome combined with an unhealthy reliance on chai and screen time to regulate emotions. The academic/work pressure has successfully calcified into their personality.`,
    prescriptions: [
      "Touch grass (at least 3 blades minimum).",
      "Uninstall LinkedIn for 48 hours.",
      "Drink water without flavor packets.",
      "Stare at a wall instead of your phone for 5 minutes."
    ],
    graph1: {
      title: "Anxiety Distribution by Life Domain",
      labels: ["Career", "Social Life", "Future", "Emails", "Unread Messages"],
      values: [
        Math.floor(Math.random()*40)+60,
        Math.floor(Math.random()*40)+40,
        Math.floor(Math.random()*30)+70,
        Math.floor(Math.random()*50)+50,
        Math.floor(Math.random()*60)+40
      ]
    },
    graph2: {
      title: "Mental Energy Allocation",
      labels: ["Catastrophizing", "Memes", "Actual Work", "Regret"],
      values: [40, 30, 10, 20]
    },
    memeCaption: `WHEN YOUR ANXIETY SCORE IS ${totalScore}/48 💀📈`
  };
}

async function finishQuiz() {
  stopQuizLoop();
  switchScreen('screen-quiz', 'screen-loading');
  
  const reportData = await generateReport();
  
  populateReport(reportData);
  switchScreen('screen-loading', 'screen-report');
  playReportSwell();
}

function populateReport(data) {
  // Date and ID
  const d = new Date();
  document.getElementById('report-date').textContent = `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`;
  document.getElementById('report-id').textContent = 'Z-' + Math.random().toString(36).substr(2, 8).toUpperCase();
  
  // Score & Title
  const scoreEl = document.getElementById('report-score');
  scoreEl.textContent = `${data.score}/48`;
  if(data.score > 35) scoreEl.className = 'score-number score-high';
  else if(data.score > 20) scoreEl.className = 'score-number score-med';
  else scoreEl.className = 'score-number score-low';
  
  document.getElementById('report-title-text').textContent = data.title;
  document.getElementById('report-percentile').textContent = data.percentile;
  document.getElementById('report-diagnosis').textContent = data.diagnosis;
  
  const rxList = document.getElementById('report-prescriptions');
  rxList.innerHTML = data.prescriptions.map(p => `<li>${p}</li>`).join('');
  
  document.getElementById('report-meme').textContent = data.memeCaption;
  
  renderCharts(data.graph1, data.graph2);
}

function renderCharts(g1, g2) {
  if (chart1Instance) chart1Instance.destroy();
  if (chart2Instance) chart2Instance.destroy();

  const ctx1 = document.getElementById('chart1').getContext('2d');
  chart1Instance = new Chart(ctx1, {
    type: 'bar',
    data: {
      labels: g1.labels,
      datasets: [{
        label: 'Anxiety Level',
        data: g1.values,
        backgroundColor: 'rgba(236, 72, 153, 0.5)',
        borderColor: 'rgba(236, 72, 153, 1)',
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { display: true, text: g1.title, font: { family: 'Space Grotesk', size: 14 } }
      },
      scales: {
        y: { beginAtZero: true, max: 100 }
      }
    }
  });

  const ctx2 = document.getElementById('chart2').getContext('2d');
  chart2Instance = new Chart(ctx2, {
    type: 'doughnut',
    data: {
      labels: g2.labels,
      datasets: [{
        data: g2.values,
        backgroundColor: ['#ec4899', '#facc15', '#3b82f6', '#10b981'],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { display: true, text: g2.title, font: { family: 'Space Grotesk', size: 14 } }
      }
    }
  });
}

// =========================================
// EXPORT & ACTIONS
// =========================================
document.getElementById('btn-download').addEventListener('click', async () => {
  const btn = document.getElementById('btn-download');
  const originalText = btn.textContent;
  btn.textContent = "Processing...";
  
  // Temporary fixes for html2canvas
  document.querySelector('.report-wrapper').style.transform = 'none';
  
  try {
    const canvas = await html2canvas(document.getElementById('report-canvas-area'), {
      scale: 2,
      backgroundColor: '#ffffff'
    });
    
    const link = document.createElement('a');
    link.download = `anxiety-report-${totalScore}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    
    btn.textContent = "Downloaded! ✅";
  } catch (err) {
    console.error(err);
    btn.textContent = "Error ❌";
  }
  
  setTimeout(() => btn.textContent = originalText, 3000);
});

document.getElementById('btn-share').addEventListener('click', () => {
  const text = `My Indian Gen Z Anxiety Score is ${totalScore}/48. I am officially diagnosed as '${document.getElementById('report-title-text').textContent}'. Take the test: The Burden of Brilliance.`;
  
  if (navigator.share) {
    navigator.share({ title: 'My Anxiety Report', text });
  } else {
    navigator.clipboard.writeText(text);
    const btn = document.getElementById('btn-share');
    btn.textContent = "Copied to clipboard! 📋";
    setTimeout(() => btn.textContent = "🔗 Share My Diagnosis", 2000);
  }
});

document.getElementById('btn-restart').addEventListener('click', () => {
  currentQ = 0;
  totalScore = 0;
  userAnswers = [];
  switchScreen('screen-report', 'screen-intro');
});
