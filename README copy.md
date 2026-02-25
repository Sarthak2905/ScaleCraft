# ScaleCraft Software

A modern, premium, fully responsive React.js website for ScaleCraft Software — a software agency helping small and growing businesses scale through technology.

## 🚀 Tech Stack

- **React 18** (functional components)
- **Vite** (build tool)
- **React Router v6** (navigation)
- **Tailwind CSS v3** (styling)
- **Framer Motion** (animations)
- **React Icons** (icon library)

## 📁 Project Structure

```
src/
├── components/     # Reusable UI components
│   ├── Navbar.jsx
│   ├── Footer.jsx
│   ├── Button.jsx
│   ├── Card.jsx
│   ├── SectionWrapper.jsx
│   ├── ScrollToTop.jsx
│   ├── LoadingScreen.jsx
│   └── AnimatedCounter.jsx
├── pages/          # Page components
│   ├── Home.jsx
│   ├── About.jsx
│   ├── Services.jsx
│   ├── Projects.jsx
│   ├── Clients.jsx
│   └── Contact.jsx
└── data/           # Static data files
    ├── services.js
    ├── projects.js
    ├── testimonials.js
    ├── clients.js
    ├── team.js
    └── faqs.js
```

## 🛠️ Getting Started

### Prerequisites
- Node.js 18+ and npm 9+

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## 📄 Pages

| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Hero, services preview, process, projects, testimonials, FAQ |
| About | `/about` | Company story, team, values, mission & vision |
| Services | `/services` | All 6 service offerings with features |
| Projects | `/projects` | Portfolio with category filtering |
| Clients | `/clients` | Client logos, testimonials, case studies |
| Contact | `/contact` | Contact form, location, business info |
