import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';

// Premium Color Palette
export const Colors = {
    primary: '#6C63FF', // Modern Violet
    secondary: '#03DAC6', // Teal
    background: '#0F172A', // Deep Navy/Slate
    surface: '#1E293B', // Lighter Slate
    error: '#FF4560',
    success: '#00E396',
    warning: '#FEB019',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
};

// Custom Dark Theme
export const AppTheme = {
    ...MD3DarkTheme,
    colors: {
        ...MD3DarkTheme.colors,
        primary: Colors.primary,
        background: Colors.background,
        surface: Colors.surface,
        onSurface: Colors.text,
        onBackground: Colors.text,
        error: Colors.error,
    },
    roundness: 16,
};
