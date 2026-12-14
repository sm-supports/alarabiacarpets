import type { Config } from "tailwindcss";

// The site's greys: one warm scale for both `neutral` and `gray` (see colors below).
const warmNeutral = {
	50: '#FAF8F4',
	100: '#F1ECE3',
	200: '#E3DCCF',
	300: '#D3CABB',
	400: '#A39A8C',
	500: '#6E665C',
	600: '#574F46',
	700: '#433C34',
	800: '#2A2723',
	900: '#1C1A17',
	950: '#0E0D0B',
};

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: {
				DEFAULT: '1.25rem',
				sm: '2rem',
				lg: '3rem',
				xl: '4rem',
			},
			screens: {
				sm: '640px',
				md: '768px',
				lg: '1024px',
				xl: '1200px',
				'2xl': '1400px',
			},
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				// Warm neutrals (docs/premium/prd.md, PR-04). Tailwind's own neutral and gray are
				// cool, blue-tinted greys; these keep each step's lightness but lean towards the
				// brand's cream and wood, so the ~180 neutral-* and gray-* classes change colour
				// without touching components. 50 Ivory, 100 Sand, 200 Hairline, 500 Warm Stone,
				// 800 Ink. Both keys are one family on purpose.
				neutral: warmNeutral,
				gray: warmNeutral,
				// Brand colors
				forest: {
					DEFAULT: '#0A2A1F',
					50: '#E8F0ED',
					100: '#C5D9D1',
					200: '#9EBFB3',
					300: '#77A595',
					400: '#5A9180',
					500: '#3D7D6B',
					600: '#2D6454',
					700: '#1E4B3D',
					800: '#0F3227',
					900: '#0A2A1F',
				},
				gold: {
					DEFAULT: '#C5A572',
					50: '#FCF9F3',
					100: '#F5EDE0',
					200: '#EBDCC4',
					300: '#E0CAA7',
					400: '#D5B98B',
					500: '#C5A572',
					600: '#B08D54',
					700: '#8C6F42',
					800: '#675230',
					900: '#43351F',
				},
				teal: {
					DEFAULT: '#4D7C6F',
					50: '#EDF3F1',
					100: '#D3E3DD',
					200: '#B6D1C8',
					300: '#99BFB3',
					400: '#73A696',
					500: '#4D7C6F',
					600: '#3E6459',
					700: '#2F4C43',
					800: '#20342E',
					900: '#111C18',
				},
				// Semantic colors
				primary: {
					DEFAULT: '#0A2A1F',
					foreground: '#FFFFFF',
				},
				secondary: {
					DEFAULT: '#F1ECE3',
					foreground: '#2A2723',
				},
				accent: {
					DEFAULT: '#C5A572',
					foreground: '#FFFFFF',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))',
				},
			},
			fontFamily: {
				'playfair': ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
				'poppins': ['var(--font-poppins)', 'Poppins', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
				'display': ['var(--font-playfair)', 'Playfair Display', 'Georgia', 'serif'],
				'body': ['var(--font-poppins)', 'Poppins', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
			},
			fontSize: {
				'display': ['clamp(3rem, 8vw, 5rem)', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
				'headline-1': ['clamp(2.5rem, 5vw, 3.5rem)', { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '700' }],
				'headline-2': ['clamp(2rem, 4vw, 3rem)', { lineHeight: '1.2', letterSpacing: '-0.01em', fontWeight: '600' }],
				'headline-3': ['clamp(1.5rem, 3vw, 2rem)', { lineHeight: '1.25', letterSpacing: '-0.005em', fontWeight: '600' }],
				'body-large': ['1.3125rem', { lineHeight: '1.5', fontWeight: '400' }],
			},
			spacing: {
				'18': '4.5rem',
				'22': '5.5rem',
				'30': '7.5rem',
				'34': '8.5rem',
				'38': '9.5rem',
			},
			borderRadius: {
				'4xl': '2rem',
				'5xl': '2.5rem',
				'pill': '9999px',
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			boxShadow: {
				'subtle': '0 1px 2px rgba(0, 0, 0, 0.04)',
				'elevated': '0 4px 12px rgba(0, 0, 0, 0.06)',
				'float': '0 8px 24px rgba(0, 0, 0, 0.08)',
				'prominent': '0 16px 48px rgba(0, 0, 0, 0.12)',
				'inner-subtle': 'inset 0 1px 2px rgba(0, 0, 0, 0.04)',
			},
			backgroundImage: {
				'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
				'gradient-hero': 'linear-gradient(135deg, #0A2A1F 0%, #1a4a3a 50%, #0A2A1F 100%)',
				'gradient-gold': 'linear-gradient(135deg, #C5A572 0%, #E8D5B5 50%, #C5A572 100%)',
				'gradient-text': 'linear-gradient(135deg, #C5A572 0%, #E8D5B5 100%)',
				'gradient-subtle': 'linear-gradient(180deg, #FAF8F4 0%, #F1ECE3 100%)',
				'gradient-dark': 'linear-gradient(180deg, #0A2A1F 0%, #1a4a3a 100%)',
			},
			transitionTimingFunction: {
				'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
				'out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
				'in-out-quart': 'cubic-bezier(0.76, 0, 0.24, 1)',
				'spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
			},
			transitionDuration: {
				'fast': '150ms',
				'normal': '300ms',
				'slow': '500ms',
				'slower': '800ms',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' },
				},
				'fade-in-up': {
					from: { opacity: '0', transform: 'translateY(30px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
				'fade-in': {
					from: { opacity: '0' },
					to: { opacity: '1' },
				},
				'scale-in': {
					from: { opacity: '0', transform: 'scale(0.95)' },
					to: { opacity: '1', transform: 'scale(1)' },
				},
				'slide-down': {
					from: { opacity: '0', transform: 'translateY(-10px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
				'slide-up': {
					from: { opacity: '0', transform: 'translateY(20px)' },
					to: { opacity: '1', transform: 'translateY(0)' },
				},
				'float': {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-10px)' },
				},
				'shimmer': {
					'0%': { backgroundPosition: '-200% 0' },
					'100%': { backgroundPosition: '200% 0' },
				},
				'pulse-subtle': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.7' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in-up': 'fade-in-up 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
				'fade-in': 'fade-in 0.5s cubic-bezier(0.25, 1, 0.5, 1) forwards',
				'scale-in': 'scale-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
				'slide-down': 'slide-down 0.3s cubic-bezier(0.25, 1, 0.5, 1) forwards',
				'slide-up': 'slide-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
				'float': 'float 6s ease-in-out infinite',
				'shimmer': 'shimmer 2s infinite',
				'pulse-subtle': 'pulse-subtle 2s ease-in-out infinite',
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
