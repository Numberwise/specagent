import { createTheme, MantineColorsTuple, virtualColor } from '@mantine/core';

// Atom One Light inspired accent color (purple)
const accentLight: MantineColorsTuple = [
  '#faf5fa',
  '#f3e6f3',
  '#e8d3e8',
  '#dcbddc',
  '#d0a5d0',
  '#c48bc4',
  '#b870b8',
  '#a626a4', // Primary shade
  '#8b1e8b',
  '#721672'
];

// Atom One Dark inspired accent color (purple)
const accentDark: MantineColorsTuple = [
  '#f5f0f8',
  '#ead9f0',
  '#e0c3e8',
  '#d5ace0',
  '#cb96d8',
  '#c078dd', // Primary shade
  '#b55fd4',
  '#a947cb',
  '#9d2fc2',
  '#9117b9'
];

export const theme = createTheme({
  colors: {
    accent: accentLight,
    accentDark: accentDark,
    // Semantic colors for light theme
    success: [
      '#f0f8f0', '#e0f0e0', '#c0e0c0', '#a0d0a0', '#80c080',
      '#50a14f', '#409040', '#308030', '#207020', '#106010'
    ],
    warning: [
      '#fef8f0', '#fdf0e0', '#fbe0c0', '#f9d0a0', '#f7c080',
      '#c18401', '#b07801', '#a06c01', '#906001', '#805401'
    ],
    danger: [
      '#fef0f0', '#fde0e0', '#fcc0c0', '#fba0a0', '#fa8080',
      '#e45649', '#d04040', '#bc3030', '#a82020', '#941010'
    ],
    info: [
      '#f0f4fe', '#e0e8fd', '#c0d0fb', '#a0b8f9', '#80a0f7',
      '#4078f2', '#3060e0', '#2048c8', '#1030b0', '#001898'
    ],
    // Backgrounds and borders
    dark: [
      '#abb2bf', // text-primary in dark mode
      '#5c6370', // text-secondary in dark mode
      '#4b5263', // text-muted in dark mode
      '#3e4451', // border-hover
      '#2c313a', // border
      '#282c34', // bg-primary
      '#21252b', // bg-secondary/sidebar
      '#181a1f', // border in dark mode
      '#141517', // darker shade
      '#0c0d0f'  // darkest shade
    ]
  },
  primaryColor: 'accent',
  primaryShade: { light: 7, dark: 5 },
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  defaultRadius: 'sm',
  other: {
    // Light theme colors
    lightBg: '#fafafa',
    lightBgSecondary: '#f3f3f3',
    lightBgSidebar: '#eaeaeb',
    lightTextPrimary: '#383a42',
    lightTextSecondary: '#696c77',
    lightTextMuted: '#a0a1a7',
    lightBorder: '#d3d4d6',
    lightTreeHover: 'rgba(0, 0, 0, 0.04)',
    lightTreeSelected: 'rgba(166, 38, 164, 0.08)',
    
    // Dark theme colors
    darkBg: '#282c34',
    darkBgSecondary: '#21252b',
    darkBgSidebar: '#21252b',
    darkTextPrimary: '#abb2bf',
    darkTextSecondary: '#5c6370',
    darkTextMuted: '#4b5263',
    darkBorder: '#181a1f',
    darkTreeHover: 'rgba(255, 255, 255, 0.04)',
    darkTreeSelected: 'rgba(198, 120, 221, 0.1)',
    
    // Status bar colors
    statusBarLight: '#a626a4',
    statusBarDark: '#007acc'
  }
});