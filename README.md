# URL Shortener (YourL)

A modern, secure, and scalable URL shortener application that allows users to create short links, manage redirects, and track basic analytics. Built using a clean frontend architecture and a reliable backend setup.

---

## 🚀 Features

- 🔗 Create short URLs instantly  
- 🎯 Redirect users efficiently  
- 📊 Basic analytics support (click tracking-ready)  
- 🔐 Backend integration with Supabase  
- ⚡ Fast and responsive UI  
- 🎨 Clean, modern design using Tailwind CSS  

---

## 🛠️ Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Supabase (Database & Auth)

### Tooling
- ESLint
- PostCSS
- Git & GitHub

---

## 📂 Project Structure
UrlShortener/
├── src/ # Frontend source code
├── supabase/ # Backend configuration
├── public/ # Static assets
├── index.html # App entry HTML
├── vite.config.ts # Vite configuration
├── tailwind.config.js
├── package.json
└── README.md


---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository
```bash
git clone https://github.com/bmw-hub/UrlShortener.git
cd UrlShortener

2️⃣ Install dependencies
npm install

3️⃣ Start development server
npm run dev


The application will be available at:

http://localhost:5173

🔐 Environment Variables

Create a .env file in the root directory and add:

VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key


