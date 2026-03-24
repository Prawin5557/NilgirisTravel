/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Luxury Blue & Slate Palette
        brand: {
          dark: "#020617",      // Deepest Midnight
          primary: "#2563eb",   // Vivid Azure
          secondary: "#64748b", // Muted Slate
          accent: "#0ea5e9",    // Sky Blue
          success: "#10b981",   // Emerald Green
        },
        surface: {
          50: "#f8fafc",        // Soft background
          100: "#f1f5f9",       // Subtle borders
          200: "#e2e8f0",       // Dividers
        }
      },
      borderRadius: {
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '3rem', // For those hyper-rounded "Bento" cards
      },
      boxShadow: {
        // Diffused, soft shadows used by high-end apps
        'premium': '0 10px 40px -10px rgba(0, 0, 0, 0.04), 0 20px 25px -5px rgba(0, 0, 0, 0.02)',
        'glass': 'inset 0 0 0 1px rgba(255, 255, 255, 0.1)',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite linear',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};