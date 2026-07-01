// MUI Imports
import type { Theme } from '@mui/material/styles'

const typography = (fontFamily: string): Theme['typography'] =>
  ({
    fontFamily:
      typeof fontFamily === 'undefined' || fontFamily === ''
        ? [
            'Roboto',
            '"Open Sans"',
            'sans-serif',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
            '"Apple Color Emoji"',
            '"Segoe UI Emoji"',
            '"Segoe UI Symbol"'
          ].join(',')
        : fontFamily,
    fontSize: 13.125,
    h1: {
      fontSize: '3rem',
      fontWeight: 600,
      lineHeight: '3rem'
    },
    h2: {
      fontSize: '2.5rem',
      fontWeight: 600,
      lineHeight: '2.5rem'
    },
    h3: {
      fontSize: '2rem',
      fontWeight: 500,
      lineHeight: '2.5rem'
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 500,
      lineHeight: '1.75rem'
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      lineHeight: '1.75rem'
    },
    h6: {
      fontSize: '1.125rem',
      fontWeight: 500,
      lineHeight: '1.5rem'
    },
    subtitle1: {
      fontSize: '1rem',
      fontWeight: 600,
      lineHeight: '1.5rem'
    },
    subtitle2: {
      fontSize: '0.875rem',
      fontWeight: 600,
      lineHeight: '1.25rem'
    },
    body1: {
      fontSize: '1rem',
      fontWeight: 400,
      lineHeight: '1.5rem'
    },
    body2: {
      fontSize: '0.875rem',
      fontWeight: 400,
      lineHeight: '1.25rem'
    },
    button: {
      fontSize: '0.9375rem',
      lineHeight: 1.46667,
      textTransform: 'none'
    },
    caption: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: '1.125rem'
    },
    overline: {
      fontSize: '0.75rem',
      fontWeight: 400,
      lineHeight: '0.875rem'
    }
  }) as Theme['typography']

export default typography
