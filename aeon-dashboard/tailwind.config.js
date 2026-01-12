/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { fontUint: { mono: ['JetBrains Mono', 'monospace'] } } },
  plugins: [],
}