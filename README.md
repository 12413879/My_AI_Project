# 👑 PrepAI — AI-Powered Interview & Career Platform

## 📁 Project Structure
```
prepai/
├── index.html          ← Main page (entry point)
├── css/
│   ├── style.css       ← Design system, colors, variables, animations
│   └── pages.css       ← All page-specific styles
├── js/
│   ├── particles.js    ← Background particle animation
│   └── app.js          ← All application logic (chat, CV, test, etc.)
└── README.md
```

## 🚀 Deploy on Netlify (FREE — 3 steps)

### Step 1 — Zip the folder
Select all files inside `prepai/` folder → Right click → Compress/Zip  
(Make sure index.html is at the ROOT of the zip, not inside a subfolder)

### Step 2 — Go to Netlify
Open: https://app.netlify.com/drop  
(No account needed for drag & drop!)

### Step 3 — Drag & Drop
Drag your zip file onto the Netlify drop zone.  
✅ Your site is LIVE in 30 seconds!  
You'll get a URL like: `https://amazing-name-123.netlify.app`

---

## 🎓 Viva Questions & Answers

**Q: Aapka project structure kya hai?**  
A: MVC-inspired separation — CSS files mein design system, JS files mein business logic, HTML mein structure. Maintainability ke liye alag files.

**Q: AI chatbot kaise kaam karta hai?**  
A: Anthropic ka Claude AI API use karta hai (`/v1/messages` endpoint). User ka message + topic context bhejta hai, real-time response leta hai.

**Q: CV generation mein AI ka kya role hai?**  
A: Agar user ka summary short hai, AI automatically professional summary enhance karta hai using Claude API.

**Q: Particles animation kaise banai?**  
A: HTML5 Canvas + requestAnimationFrame loop. ~120 particles, har ek ka apna velocity, opacity, aur color (purple/gold).

**Q: Responsive design kaise handle kiya?**  
A: CSS Grid with auto-fit columns, CSS variables for theming, media queries at 900px and 600px breakpoints.

**Q: Mock test ka timer kaise kaam karta hai?**  
A: `setInterval` se countdown, CSS class swap se visual feedback (normal → warning → danger), auto-advance on timeout.

**Q: Colors choose karne ki wajah?**  
A: Royal Purple (#6c2bd9) — trust, intelligence, royalty. Obsidian Black — premium, professional. Pearl White/Gold — achievement, excellence. Cyan accent — technology, innovation.

**Q: Is project mein AI/ML ka use kahaan hai?**  
A: 3 places: (1) AI Chatbot via Claude API, (2) CV Summary enhancement via Claude API, (3) Question generation logic (ML-themed question bank for mock tests)

---

## 🔧 Features
- 🤖 AI Chatbot (Claude API integrated)
- 📄 Smart CV Builder with AI summary
- 📊 Progress Dashboard with animated charts  
- 📝 Mock Tests with timer & analysis
- 🏆 Competition Arena with leaderboard
- ✨ Royal Purple × Black × Pearl design theme
- 🎆 Particle animations + orb backgrounds
- 📱 Fully responsive (mobile + desktop)

## 💻 Run Locally
Just open `index.html` in any browser. No server needed!
