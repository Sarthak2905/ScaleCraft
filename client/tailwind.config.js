/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // Service card gradients (e.g. "from-blue-500 to-indigo-600") now come from MongoDB, not from
  // source files, so Tailwind can't "see" them while scanning. Safelisting forces these classes
  // to be generated. Admins must pick colors from this palette (dropdown in Phase 7).
  safelist: [
    {
      pattern: /^(from|to)-(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(400|500|600|700)$/,
    },
  ],
  theme: {
    extend: {
      colors: {
        navy: '#0F172A',
        indigo: {
          600: '#4F46E5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
