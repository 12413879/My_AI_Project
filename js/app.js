/* ============================================
   PrepAI — app.js
   Main Application Logic
   ============================================ */

'use strict';

// ══════════════════════════════════════════════
// NAVIGATION
// ══════════════════════════════════════════════
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const page = document.getElementById(id);
  if (page) page.classList.add('active');

  // Highlight nav link
  document.querySelectorAll('.nav-link').forEach(l => {
    if (l.dataset.page === id) l.classList.add('active');
  });

  if (id === 'dashboard') setTimeout(initDashboard, 100);
  window.scrollTo(0, 0);
}

// ══════════════════════════════════════════════
// COUNTER ANIMATION (Hero Stats)
// ══════════════════════════════════════════════
function animateCounter(el) {
  const target = parseInt(el.dataset.count);
  let curr = 0;
  const duration = 1800;
  const steps = 60;
  const inc = target / steps;
  const iv = setInterval(() => {
    curr = Math.min(curr + inc, target);
    el.textContent = Math.floor(curr).toLocaleString();
    if (curr >= target) clearInterval(iv);
  }, duration / steps);
}

// ══════════════════════════════════════════════
// TOAST
// ══════════════════════════════════════════════
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  const icons = { success: '✅', error: '❌', info: '💡', warn: '⚠️' };
  t.innerHTML = `<span style="font-size:1.1rem">${icons[type] || '📢'}</span><span>${msg}</span>`;
  container.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(20px)'; t.style.transition = 'all 0.3s'; setTimeout(() => t.remove(), 300); }, 3500);
}

// ══════════════════════════════════════════════
// MODAL
// ══════════════════════════════════════════════
function openModal(title, sub, bodyHTML, btns = []) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-sub').textContent = sub;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  const bRow = document.getElementById('modal-btns');
  bRow.innerHTML = btns.map(b =>
    `<button onclick="${b.fn}" style="${b.style || ''}; padding:0.7rem 1.4rem; border-radius:100px; cursor:pointer; font-family:DM Sans,sans-serif; font-weight:600; font-size:0.85rem; border:none">${b.label}</button>`
  ).join('');
  document.getElementById('modal-overlay').classList.add('open');
}
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }

// ══════════════════════════════════════════════
// CONFETTI
// ══════════════════════════════════════════════
function launchConfetti() {
  const colors = ['#8b46f0', '#c084fc', '#f4c542', '#4ade80', '#22d3ee', '#f0eeff', '#6c2bd9'];
  for (let i = 0; i < 80; i++) {
    setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'confetti-p';
      const size = 5 + Math.random() * 9;
      el.style.cssText = `
        left:${Math.random() * 100}vw; top:-15px;
        width:${size}px; height:${size}px;
        background:${colors[Math.floor(Math.random() * colors.length)]};
        border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
        transform:rotate(${Math.random() * 360}deg);
        animation-duration:${1.8 + Math.random() * 2.2}s;
        animation-delay:0s;
      `;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 5000);
    }, i * 40);
  }
}

// ══════════════════════════════════════════════
// CHATBOT
// ══════════════════════════════════════════════
let currentTopic = 'General Interview';
const msgContainer = () => document.getElementById('chat-messages');

function setTopic(el, topic) {
  document.querySelectorAll('.chat-topic').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  currentTopic = topic;
  document.getElementById('topic-badge').textContent = topic;
}

function clearChat() {
  const mc = msgContainer();
  mc.innerHTML = '';
  addBotMsg(`<strong>Chat clear ho gaya! 🌟</strong><br>Naya question poochho — Hindi ya English mein!`);
}

function sendQuick(text) {
  document.getElementById('chat-input').value = text;
  sendMessage();
}

async function sendMessage() {
  const inp = document.getElementById('chat-input');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  inp.style.height = 'auto';

  addUserMsg(text);
  const tid = addTyping();

  const systemPrompt = `You are PrepAI — an expert AI interview coach and career mentor, specialized for Indian students and professionals preparing for tech jobs.

Current focus topic: ${currentTopic}

Your expertise:
- Technical interviews: DSA, System Design, ML/AI, Python, SQL
- HR & Behavioral interviews
- Career guidance and resume tips  
- Coding concepts with examples
- ML/DL theory (backprop, loss functions, architectures, etc.)

Response style:
- Be warm, encouraging, and clear
- Use emojis for better readability
- Give practical examples and code snippets when relevant
- Mix Hindi/Hinglish naturally if user writes in Hindi
- Keep responses focused (not too long, not too short)
- Format with **bold** for key terms, \`code\` for code inline
- For complex code, use triple backticks

Always give accurate, helpful information. You are the best AI coach in India! 🇮🇳`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: systemPrompt,
        messages: [{ role: 'user', content: text }]
      })
    });

    removeTyping(tid);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'Sorry, kuch problem aayi. Please retry karein.';
    addBotMsg(formatMsg(reply));

  } catch (err) {
    removeTyping(tid);
    console.error('Chat error:', err);
    addBotMsg(`❌ <strong>Network issue!</strong><br>Check your internet connection aur dobara try karein.<br><small style="color:var(--text3)">${err.message}</small>`);
  }
}

function formatMsg(text) {
  return text
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code class="lang-${lang}">${escapeHTML(code.trim())}</code></pre>`)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '<br><br>')
    .replace(/\n/g, '<br>');
}
function escapeHTML(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function addUserMsg(text) {
  const mc = msgContainer();
  const d = document.createElement('div');
  d.className = 'msg user';
  d.innerHTML = `<div class="msg-av">👤</div><div class="msg-bub">${escapeHTML(text)}</div>`;
  mc.appendChild(d); mc.scrollTop = mc.scrollHeight;
}
function addBotMsg(html) {
  const mc = msgContainer();
  const d = document.createElement('div');
  d.className = 'msg';
  d.innerHTML = `<div class="msg-av">🤖</div><div class="msg-bub">${html}</div>`;
  mc.appendChild(d); mc.scrollTop = mc.scrollHeight;
}
let typingID = 0;
function addTyping() {
  const id = 'ty-' + (++typingID);
  const mc = msgContainer();
  const d = document.createElement('div');
  d.className = 'msg'; d.id = id;
  d.innerHTML = `<div class="msg-av">🤖</div><div class="msg-bub"><div class="typing"><div class="tydot"></div><div class="tydot"></div><div class="tydot"></div></div></div>`;
  mc.appendChild(d); mc.scrollTop = mc.scrollHeight;
  return id;
}
function removeTyping(id) { const el = document.getElementById(id); if (el) el.remove(); }

// Auto-resize textarea
document.addEventListener('input', e => {
  if (e.target.id === 'chat-input') {
    e.target.style.height = 'auto';
    e.target.style.height = Math.min(e.target.scrollHeight, 130) + 'px';
  }
});

// ══════════════════════════════════════════════
// CV BUILDER
// ══════════════════════════════════════════════
let cvSkills = [];

function addSkill() {
  const inp = document.getElementById('skill-input');
  const val = inp.value.trim();
  if (!val) return;
  if (!cvSkills.includes(val)) {
    cvSkills.push(val);
    renderSkills();
  }
  inp.value = '';
}
function removeSkill(i) { cvSkills.splice(i, 1); renderSkills(); }
function renderSkills() {
  document.getElementById('skill-pills').innerHTML = cvSkills
    .map((s, i) => `<div class="skill-pill">${s}<button onclick="removeSkill(${i})">×</button></div>`)
    .join('');
}

function g(id) { return (document.getElementById(id) || {}).value || ''; }

async function generateCV() {
  const name     = g('cv-name')     || 'Your Name';
  const title    = g('cv-title')    || 'Professional';
  const email    = g('cv-email');
  const phone    = g('cv-phone');
  const location = g('cv-loc');
  const linkedin = g('cv-linkedin');
  const github   = g('cv-github');
  const rawSummary = g('cv-summary');
  const company  = g('cv-company');
  const role     = g('cv-role');
  const dur      = g('cv-dur');
  const expText  = g('cv-exp');
  const degree   = g('cv-degree');
  const college  = g('cv-college');
  const yr       = g('cv-year');
  const cgpa     = g('cv-cgpa');
  const p1name   = g('cv-p1name');
  const p1desc   = g('cv-p1desc');
  const p2name   = g('cv-p2name');
  const p2desc   = g('cv-p2desc');
  const certs    = g('cv-certs');

  document.getElementById('cv-placeholder').style.display = 'none';
  const paper = document.getElementById('cv-paper');
  paper.className = 'visible';
  paper.innerHTML = `<div style="text-align:center;padding:2rem;color:#6c2bd9">⚙️ AI generating your CV...</div>`;

  // AI-enhance summary if short
  let summary = rawSummary;
  if (name !== 'Your Name' && rawSummary && rawSummary.length < 80) {
    try {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 200,
          messages: [{
            role: 'user',
            content: `Write a 2-sentence professional CV summary for ${name}, a ${title}. Info: "${rawSummary}". Make it ATS-friendly and impactful. Return ONLY the summary text, no quotes, no explanation.`
          }]
        })
      });
      const d = await r.json();
      const ai = d.content?.[0]?.text?.trim();
      if (ai && ai.length > 30) summary = ai;
    } catch (e) { /* use original */ }
  }

  paper.innerHTML = `
    <h1>${name}</h1>
    <div class="cv-role">${title}</div>
    <div class="cv-contacts">
      ${email    ? `<span>✉ ${email}</span>` : ''}
      ${phone    ? `<span>📱 ${phone}</span>` : ''}
      ${location ? `<span>📍 ${location}</span>` : ''}
      ${linkedin ? `<span>🔗 ${linkedin}</span>` : ''}
      ${github   ? `<span>💻 ${github}</span>` : ''}
    </div>

    ${summary ? `<div class="cvsec"><div class="cvsec-title">Professional Summary</div><p class="cvit-body">${summary}</p></div>` : ''}

    ${company ? `<div class="cvsec"><div class="cvsec-title">Work Experience</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div><div class="cvit-title">${role}</div><div class="cvit-sub">${company} ${dur ? '• ' + dur : ''}</div></div>
      </div>
      ${expText ? `<div class="cvit-body">${expText.replace(/\n/g,'<br>')}</div>` : ''}
    </div>` : ''}

    ${degree ? `<div class="cvsec"><div class="cvsec-title">Education</div>
      <div class="cvit-title">${degree}</div>
      <div class="cvit-sub">${college}${yr ? ' • ' + yr : ''}${cgpa ? ' • CGPA: ' + cgpa : ''}</div>
    </div>` : ''}

    ${cvSkills.length ? `<div class="cvsec"><div class="cvsec-title">Technical Skills</div>
      <div class="cv-skill-list">${cvSkills.map(s => `<span class="cv-skill-tag">${s}</span>`).join('')}</div>
    </div>` : ''}

    ${p1name ? `<div class="cvsec"><div class="cvsec-title">Projects</div>
      <div class="cvit-title">${p1name}</div>
      ${p1desc ? `<div class="cvit-body">${p1desc}</div>` : ''}
      ${p2name ? `<div class="cvit-title" style="margin-top:0.5rem">${p2name}</div>` : ''}
      ${p2desc ? `<div class="cvit-body">${p2desc}</div>` : ''}
    </div>` : ''}

    ${certs ? `<div class="cvsec"><div class="cvsec-title">Certifications & Achievements</div>
      <div class="cvit-body">${certs.replace(/\n/g,'<br>')}</div>
    </div>` : ''}
  `;

  document.getElementById('cv-dl-btn').classList.add('visible');
  showToast('✅ CV Ready! Click Download to save.', 'success');
}

function downloadCV() {
  const paper = document.getElementById('cv-paper');
  const name = g('cv-name') || 'Resume';
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html><head>
    <title>${name} — Resume</title>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
    <style>
      *{margin:0;padding:0;box-sizing:border-box}
      body{font-family:'DM Sans',sans-serif;padding:2.5rem;max-width:780px;margin:0 auto;color:#1a1a2e;font-size:0.83rem;line-height:1.5}
      h1{font-family:'Cinzel',serif;font-size:1.7rem;color:#1e1e4a;margin-bottom:0.2rem}
      .cv-role{font-size:0.9rem;font-weight:600;color:#6c2bd9;margin-bottom:0.6rem}
      .cv-contacts{display:flex;gap:1rem;flex-wrap:wrap;color:#64748b;font-size:0.72rem;margin-bottom:1.1rem;padding-bottom:0.8rem;border-bottom:2px solid #6c2bd9}
      .cvsec{margin-bottom:1rem}
      .cvsec-title{font-size:0.68rem;text-transform:uppercase;letter-spacing:0.12em;color:#6c2bd9;font-weight:700;border-bottom:1px solid #e0d6ff;padding-bottom:0.2rem;margin-bottom:0.5rem}
      .cvit-title{font-weight:600;color:#1e1e4a;font-size:0.85rem}
      .cvit-sub{color:#64748b;font-size:0.74rem}
      .cvit-body{color:#374151;font-size:0.79rem;margin-top:0.3rem;line-height:1.65}
      .cv-skill-list{display:flex;flex-wrap:wrap;gap:0.3rem;margin-top:0.4rem}
      .cv-skill-tag{padding:0.18rem 0.6rem;border-radius:100px;background:#f0eaff;color:#6c2bd9;font-size:0.68rem;font-weight:600}
      @media print{body{padding:1rem}}
    </style></head>
    <body>${paper.innerHTML}
    <script>window.onload=()=>window.print()<\/script>
    </body></html>`);
  win.document.close();
  showToast('⬇️ Downloading CV...', 'success');
}

// ══════════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════════
let dashInit = false;
function initDashboard() {
  if (dashInit) return;
  dashInit = true;

  // Bar chart
  const scores = [62, 75, 58, 83, 70, 90, 78];
  const days   = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const bc = document.getElementById('score-bar-chart');
  if (bc) {
    bc.innerHTML = scores.map((s, i) => `
      <div class="bar-item">
        <div class="bar-fill" data-val="${s}%" style="height:0px"></div>
        <div class="bar-lbl">${days[i]}</div>
      </div>`).join('');
    setTimeout(() => {
      bc.querySelectorAll('.bar-fill').forEach((el, i) => {
        el.style.height = (scores[i] * 1.4) + 'px';
      });
    }, 200);
  }

  // Progress bars
  setTimeout(() => {
    document.querySelectorAll('.prog-fill').forEach(el => {
      el.style.width = el.dataset.w;
      el.style.background = el.dataset.color || 'linear-gradient(90deg,#6c2bd9,#c084fc)';
    });
  }, 300);
}

// ══════════════════════════════════════════════
// MOCK TEST
// ══════════════════════════════════════════════
const QUESTIONS = {
  machine_learning: [
    {q:"What is Overfitting in Machine Learning?",opts:["Model performs well on training data but poorly on new data","Model performs poorly on all data","Model with very few parameters","Model trained on wrong data"],ans:0,exp:"Overfitting tab hota hai jab model training patterns memorize kar leta hai — naye data par generalize nahi kar paata."},
    {q:"Which algorithm is used for both classification AND regression tasks?",opts:["K-Means","PCA","Decision Tree","Linear Regression only"],ans:2,exp:"Decision Tree dono classification (DecisionTreeClassifier) aur regression (DecisionTreeRegressor) ke liye use hota hai."},
    {q:"What is the 'bias' term in the Bias-Variance tradeoff?",opts:["Error from noisy training data","Error from wrong model assumptions (underfitting)","Error from overfitting the training data","Random error in predictions"],ans:1,exp:"Bias = model ki galat assumptions. High bias → underfitting. Model too simple hota hai complex patterns ke liye."},
    {q:"Cross-validation is mainly used for?",opts:["Feature selection","Evaluating model performance reliably","Data cleaning","Hyperparameter initialization"],ans:1,exp:"Cross-validation training data ko multiple folds mein split karke model performance ko reliably evaluate karta hai."},
    {q:"Which evaluation metric is BEST for highly imbalanced datasets?",opts:["Accuracy","Precision alone","F1-Score","Mean Squared Error"],ans:2,exp:"F1-Score precision aur recall ka harmonic mean hai — imbalanced data mein accuracy misleading hoti hai isliye F1 better hai."},
    {q:"What does the learning rate control in gradient descent?",opts:["Number of training epochs","Step size during parameter updates","Model architecture depth","Batch size"],ans:1,exp:"Learning rate step size control karta hai. Too high → diverge, Too low → slow convergence."},
    {q:"K-Means is an example of?",opts:["Supervised Learning","Semi-supervised Learning","Unsupervised Learning","Reinforcement Learning"],ans:2,exp:"K-Means unsupervised learning hai — bina labels ke data ko k clusters mein divide karta hai."},
    {q:"What is the purpose of PCA?",opts:["Classification","Dimensionality Reduction","Clustering","Data Augmentation"],ans:1,exp:"PCA high-dimensional data ko lower dimensions mein reduce karta hai — maximum variance preserve karte hue."},
    {q:"Random Forest is an ensemble of?",opts:["SVMs","Neural Networks","Decision Trees","Logistic Regression models"],ans:2,exp:"Random Forest = multiple decision trees. Bagging + feature randomness se variance reduce hoti hai."},
    {q:"The 'curse of dimensionality' refers to?",opts:["Too little training data","Problems from very high-dimensional feature spaces","Slow model training","Categorical variable encoding issues"],ans:1,exp:"High dimensions mein data sparse ho jata hai — distances meaningless, models overfit karte hain."},
  ],
  deep_learning: [
    {q:"What is the main role of an Activation Function in Neural Networks?",opts:["To initialize weights","To introduce non-linearity","To normalize layer outputs","To reduce overfitting"],ans:1,exp:"Activation functions non-linearity introduce karti hain — bina iske network sirf linear transformations kar sakta."},
    {q:"Backpropagation is used to?",opts:["Make forward predictions","Compute gradients via chain rule to update weights","Initialize the network","Evaluate final accuracy"],ans:1,exp:"Backprop chain rule use karta hai loss ke gradients calculate karne ke liye — phir optimizer weights update karta hai."},
    {q:"Which layer extracts spatial features from images in CNNs?",opts:["Fully Connected (Dense) layer","Dropout layer","Convolutional layer","Pooling layer"],ans:2,exp:"Convolutional layers learnable filters/kernels use karke edges, textures, shapes extract karte hain."},
    {q:"Dropout regularization helps to?",opts:["Speed up training","Prevent overfitting by randomly zeroing neurons","Add more capacity","Normalize inputs"],ans:1,exp:"Dropout training mein neurons randomly zero karta hai — model redundant representations seekhta hai, overfitting kam hoti hai."},
    {q:"RNNs (Recurrent Neural Networks) are best for?",opts:["Image classification","Tabular numerical data","Sequential / time-series data","Graph data"],ans:2,exp:"RNNs hidden state maintain karte hain — text, speech, time-series jaise sequential data ke liye ideal hain."},
    {q:"What is Batch Normalization used for?",opts:["Data augmentation","Normalizing layer inputs to speed training & stability","Creating mini-batches","Weight initialization"],ans:1,exp:"Batch Norm each mini-batch ke activations normalize karta hai — faster training, reduces internal covariate shift."},
    {q:"The Vanishing Gradient problem mainly affects?",opts:["CNNs","Shallow networks","Deep RNNs and very deep networks","Attention models"],ans:2,exp:"Deep networks mein backprop ke dauraan gradients bahut chhote ho jaate hain — early layers almost nahi seekh paate."},
  ],
  algorithms: [
    {q:"Time complexity of Binary Search is?",opts:["O(n)","O(n²)","O(log n)","O(n log n)"],ans:2,exp:"Binary Search har step mein search space half karta hai → O(log n)."},
    {q:"Which sorting algorithm has the best average-case complexity?",opts:["Bubble Sort O(n²)","Merge Sort O(n log n)","Quick Sort O(n log n)","Selection Sort O(n²)"],ans:2,exp:"Quick Sort ka average case O(n log n) hai aur in-place sort karta hai — practical use mein often fastest."},
    {q:"BFS (Breadth-First Search) uses which data structure?",opts:["Stack","Queue","Heap","Binary Tree"],ans:1,exp:"BFS Queue (FIFO) use karta hai — level by level nodes explore karta hai."},
    {q:"Dynamic Programming solves problems by?",opts:["Always using greedy approach","Breaking into overlapping subproblems & storing results","Divide & conquer without memoization","Random sampling"],ans:1,exp:"DP overlapping subproblems ko solve karke results store karta hai (memoization/tabulation) — redundant work avoid karta hai."},
    {q:"Dijkstra's algorithm finds?",opts:["Minimum spanning tree","Shortest path in weighted graph (non-negative edges)","All pairs shortest path","Topological sort"],ans:1,exp:"Dijkstra's single-source shortest path dhundta hai — non-negative weighted graphs ke liye, greedy + priority queue."},
  ],
  python: [
    {q:"What does a Python decorator do?",opts:["Declares a variable","Wraps a function to extend its behavior","Creates a new class","Imports a module"],ans:1,exp:"Decorator ek function hai jo doosre function ko wrap karta hai — bina original code change kiye behavior modify karta hai."},
    {q:"What does the 'yield' keyword do in Python?",opts:["Returns value and exits function","Pauses execution and returns a value (generator)","Raises an exception","Imports a value"],ans:1,exp:"yield generator function banata hai — har call par state preserve hoti hai, lazy evaluation enable hoti hai."},
    {q:"What is a list comprehension?",opts:["A method to document lists","Concise one-line syntax to create lists","A linked list variant","A built-in module"],ans:1,exp:"[expr for x in iterable if condition] — readable aur Pythonic way to create filtered/transformed lists."},
    {q:"Difference between list and tuple in Python?",opts:["No difference","Lists are immutable; tuples are mutable","Lists are mutable; tuples are immutable","Tuples allow duplicates; lists don't"],ans:2,exp:"Lists mutable (change ho sakte hain), tuples immutable (creation ke baad change nahi) — tuple faster aur hashable hai."},
    {q:"What does *args do in a function signature?",opts:["Passes keyword arguments","Passes variable number of positional arguments","Multiplies all arguments","Creates a list argument"],ans:1,exp:"*args variable number of positional arguments accept karta hai — tuple mein store hote hain function ke andar."},
  ],
  aptitude: [
    {q:"If 15% of a number is 45, what is the number?",opts:["250","300","270","320"],ans:1,exp:"15% of x = 45 → x = 45 × 100/15 = 300"},
    {q:"A train 120m long passes a pole in 12 seconds. Speed?",opts:["8 m/s","10 m/s","12 m/s","15 m/s"],ans:1,exp:"Speed = Distance/Time = 120/12 = 10 m/s"},
    {q:"Series: 2, 6, 18, 54, ___",opts:["108","162","216","180"],ans:1,exp:"Pattern: ×3 each time. 54 × 3 = 162"},
    {q:"Average of 5 numbers is 40. Remove one → avg becomes 35. Removed number?",opts:["55","60","65","70"],ans:1,exp:"Total = 5×40 = 200. New total = 4×35 = 140. Removed = 200 - 140 = 60"},
    {q:"In a class of 60, 40% are girls. How many boys?",opts:["24","36","30","40"],ans:1,exp:"Girls = 24. Boys = 60 - 24 = 36"},
  ],
  general: [
    {q:"What does CPU stand for?",opts:["Central Processing Unit","Computer Processing Unit","Central Program Utility","Core Processing Unit"],ans:0,exp:"CPU = Central Processing Unit — computer ka brain, instructions process karta hai."},
    {q:"What does API stand for?",opts:["Application Programming Interface","Automated Program Integration","Advanced Processing Interface","Application Process Integration"],ans:0,exp:"API = Application Programming Interface — software components ke beech communication ka standard."},
    {q:"Which company developed ChatGPT?",opts:["Google","Meta","OpenAI","Anthropic"],ans:2,exp:"ChatGPT OpenAI ne develop kiya hai. Claude Anthropic ne banaya hai — dono AI assistants hain."},
    {q:"Git is used for?",opts:["Graphic design","Database management","Version control (tracking code changes)","Web hosting"],ans:2,exp:"Git distributed version control system hai — code history track karta hai, team collaboration enable karta hai."},
    {q:"What is Machine Learning?",opts:["Programming with explicit rules","Systems that learn from data without explicit programming","Database technology","Network security"],ans:1,exp:"ML systems data se patterns seekhte hain — explicit rules likhne ki zaroorat nahi, model khud seekhta hai."},
  ]
};

let testQs = [], currQ = 0, answers = {}, timerIV = null, tLeft = 60, tStart, chosenTopic = 'machine_learning';

function pickTopic(el, topic) {
  document.querySelectorAll('.topic-card').forEach(c => c.classList.remove('picked'));
  el.classList.add('picked');
  chosenTopic = topic;
}

function startTest() {
  const count = parseInt(document.getElementById('q-count').value);
  const bank  = QUESTIONS[chosenTopic] || QUESTIONS.machine_learning;
  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  testQs = shuffled.slice(0, Math.min(count, shuffled.length));
  // Fill if needed
  while (testQs.length < count) {
    const extra = [...bank].sort(() => Math.random() - 0.5);
    testQs.push(...extra);
  }
  testQs = testQs.slice(0, count);
  currQ = 0; answers = {}; tStart = Date.now();
  tLeft = parseInt(document.getElementById('tpq').value);

  document.getElementById('test-setup').style.display = 'none';
  const loader = document.getElementById('test-loading');
  loader.style.display = 'flex';

  setTimeout(() => {
    loader.style.display = 'none';
    document.getElementById('test-active').classList.add('on');
    document.getElementById('test-topic-lbl').textContent = chosenTopic.replace(/_/g,' ').toUpperCase();
    renderQ(); buildDots(); startTimer();
  }, 1600);
}

function renderQ() {
  const q = testQs[currQ];
  document.getElementById('q-counter').textContent = `${currQ + 1}/${testQs.length}`;
  document.getElementById('q-num-label').textContent = `QUESTION ${currQ + 1} OF ${testQs.length}`;
  document.getElementById('q-text').textContent = q.q;

  const ol = document.getElementById('opts-list');
  ol.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const d = document.createElement('div');
    d.className = 'opt' + (answers[currQ] === i ? ' chosen' : '') + (answers[currQ] !== undefined ? ' locked' : '');
    d.innerHTML = `<div class="opt-key">${String.fromCharCode(65 + i)}</div><span>${opt}</span>`;
    d.onclick = () => chooseAnswer(i);
    ol.appendChild(d);
  });

  if (answers[currQ] !== undefined) showFeedback(answers[currQ], q.ans);
  buildDots();
  updateScore();
}

function chooseAnswer(i) {
  if (answers[currQ] !== undefined) return;
  answers[currQ] = i;
  clearInterval(timerIV);
  showFeedback(i, testQs[currQ].ans);
  buildDots(); updateScore();
  setTimeout(() => { if (currQ < testQs.length - 1) nextQ(); }, 900);
}

function showFeedback(chosen, correct) {
  document.querySelectorAll('.opt').forEach((el, i) => {
    el.classList.add('locked');
    if (i === correct) el.classList.add('correct');
    else if (i === chosen && chosen !== correct) el.classList.add('wrong');
  });
}

function updateScore() {
  let s = 0;
  Object.keys(answers).forEach(qi => { if (answers[qi] === testQs[qi].ans) s++; });
  document.getElementById('live-score').textContent = s + '/' + testQs.length;
}

function prevQ() { if (currQ > 0) { currQ--; resetTimer(); renderQ(); } }
function nextQ()  { if (currQ < testQs.length - 1) { currQ++; resetTimer(); renderQ(); } }

function buildDots() {
  const container = document.getElementById('q-dots');
  container.innerHTML = testQs.map((_, i) =>
    `<div class="q-dot ${i === currQ ? 'current' : ''} ${answers[i] !== undefined ? 'done' : ''}" onclick="gotoQ(${i})">${i + 1}</div>`
  ).join('');
}
function gotoQ(i) { currQ = i; resetTimer(); renderQ(); }

function startTimer() {
  const tpq = parseInt(document.getElementById('tpq').value);
  tLeft = tpq;
  const ring = document.getElementById('timer-circle');
  const disp = document.getElementById('timer-disp');

  timerIV = setInterval(() => {
    tLeft--;
    disp.textContent = tLeft;
    ring.className = 'timer-circle' + (tLeft <= 10 ? ' danger' : tLeft <= 20 ? ' warn' : '');
    if (tLeft <= 0) {
      clearInterval(timerIV);
      if (answers[currQ] === undefined) { answers[currQ] = -1; showFeedback(-1, testQs[currQ].ans); buildDots(); }
      setTimeout(() => { if (currQ < testQs.length - 1) nextQ(); }, 600);
    }
  }, 1000);
}
function resetTimer() {
  clearInterval(timerIV);
  const tpq = parseInt(document.getElementById('tpq').value);
  tLeft = tpq;
  document.getElementById('timer-disp').textContent = tLeft;
  document.getElementById('timer-circle').className = 'timer-circle';
  if (answers[currQ] === undefined) startTimer();
}

function submitTest() {
  clearInterval(timerIV);
  testQs.forEach((_, i) => { if (answers[i] === undefined) answers[i] = -1; });

  let correct = 0;
  testQs.forEach((q, i) => { if (answers[i] === q.ans) correct++; });
  const total = testQs.length;
  const pct   = Math.round((correct / total) * 100);
  const elapsed = Math.round((Date.now() - tStart) / 1000);
  const mins = Math.floor(elapsed / 60), secs = elapsed % 60;

  document.getElementById('test-active').classList.remove('on');
  const rp = document.getElementById('result-page');
  rp.className = 'result-page on';

  const emoji = pct >= 80 ? '🎉' : pct >= 60 ? '👍' : pct >= 40 ? '📚' : '💪';
  const grade = pct >= 80 ? 'Excellent Work!' : pct >= 60 ? 'Good Performance!' : pct >= 40 ? 'Keep Practicing!' : 'Study More!';
  document.getElementById('res-emoji').textContent  = emoji;
  document.getElementById('res-score').textContent  = pct + '%';
  document.getElementById('res-grade').textContent  = grade;
  document.getElementById('res-correct').textContent = correct;
  document.getElementById('res-wrong').textContent   = total - correct;
  document.getElementById('res-time').textContent    = `${mins}m ${secs}s`;

  // Analysis
  let html = '';
  testQs.forEach((q, i) => {
    const ok = answers[i] === q.ans;
    const userAns = answers[i] >= 0 ? q.opts[answers[i]] : 'Not answered';
    html += `<div class="analysis-item">
      <div class="ai-icon">${ok ? '✅' : '❌'}</div>
      <div>
        <div class="ai-qtext">Q${i + 1}: ${q.q}</div>
        <div class="ai-answer">Your answer: <strong style="color:${ok ? 'var(--green)' : 'var(--red)'}">${userAns}</strong>
          ${!ok ? ` | Correct: <strong style="color:var(--green)">${q.opts[q.ans]}</strong>` : ''}
        </div>
        <div class="ai-exp">💡 ${q.exp}</div>
      </div>
    </div>`;
  });
  document.getElementById('result-analysis').innerHTML = html;

  if (pct >= 70) launchConfetti();
}

function resetTest() {
  document.getElementById('test-active').classList.remove('on');
  document.getElementById('result-page').className = 'result-page';
  document.getElementById('test-setup').style.display = '';
  clearInterval(timerIV);
}

// ══════════════════════════════════════════════
// COMPETITION
// ══════════════════════════════════════════════
function joinComp(name, type) {
  if (type === 'live') {
    openModal(
      `🚀 Join ${name}`,
      'You are about to enter a live competition!',
      `<div style="background:rgba(10,8,24,0.8);border:1px solid rgba(108,43,217,0.25);border-radius:14px;padding:1.1rem;line-height:2;font-size:0.85rem;">
        <div>👥 Participants: <strong style="color:var(--purple-soft)">234 students</strong></div>
        <div>⏱️ Time remaining: <strong style="color:var(--gold)">45 minutes</strong></div>
        <div>📝 Questions: <strong>30 MCQs</strong></div>
        <div>🏆 Prize: Top 10 get certificates</div>
      </div>`,
      [
        { label: '🚀 Join Now', fn: 'closeModal();showPage("mocktest");document.getElementById("test-setup").scrollIntoView();', style: 'background:linear-gradient(135deg,#065f46,var(--green));color:var(--black)' },
        { label: 'Cancel',    fn: 'closeModal()', style: 'background:rgba(10,8,24,0.9);color:var(--text2);border:1px solid rgba(108,43,217,0.2)' }
      ]
    );
  } else {
    showToast('✅ Registered! We\'ll notify you before the event.', 'success');
  }
}

function findOpponent() {
  openModal('🔍 Finding Opponent', 'Searching for a player at your skill level...', `
    <div style="text-align:center;padding:1.5rem 0;display:flex;flex-direction:column;align-items:center;gap:1.25rem">
      <div class="spin-loader" style="width:50px;height:50px;border-width:3px"></div>
      <div id="search-status" style="color:var(--silver);font-size:0.875rem">Searching 🔍 47 players online...</div>
    </div>`, []);

  const steps = [
    'Searching 🔍 47 players online...',
    'Found 3 matching players...',
    'Connecting to best match...',
    '✅ Opponent found: Aryan_ML_Pro (Rank 23)'
  ];
  let step = 0;
  const iv = setInterval(() => {
    step++;
    const el = document.getElementById('search-status');
    if (el) el.textContent = steps[Math.min(step, steps.length - 1)];
    if (step >= 3) {
      clearInterval(iv);
      setTimeout(() => {
        closeModal();
        showToast('🎮 Opponent found! 1v1 Match starting...', 'success');
        setTimeout(() => { showPage('mocktest'); }, 1500);
      }, 1000);
    }
  }, 1000);
}

// ══════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  showPage('home');

  // Counter animation on home
  setTimeout(() => {
    document.querySelectorAll('[data-count]').forEach(animateCounter);
  }, 600);

  // Close modal on overlay click
  document.getElementById('modal-overlay')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });

  // Chat send on Enter
  document.getElementById('chat-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  });

  // Skill input Enter
  document.getElementById('skill-input')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); addSkill(); }
  });

  // Initial bot message
  addBotMsg(`<strong>Namaste! 🙏 Main PrepAI Coach hoon!</strong><br><br>
    Main aapki help kar sakta hoon:<br>
    • 📝 <strong>Interview Preparation</strong> — HR, Technical, Behavioral<br>
    • 💻 <strong>DSA & Coding</strong> — Algorithms, Data Structures<br>
    • 🧠 <strong>ML/AI Concepts</strong> — Theory, Math, Projects<br>
    • 📄 <strong>Resume & Career Guidance</strong><br><br>
    Koi bhi question poochho — <em>Hindi ya English</em> mein! 🚀`);
});
