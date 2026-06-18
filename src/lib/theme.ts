// src/lib/theme.ts
import { createTheme } from "@mui/material/styles";
import { alpha } from "@mui/material";

const primaryCyan = "#12c8e6"; // main neon cyan
const primaryCyanDark = "#0aa7c1";
const accentPurple = "#9b5cff";
const bgDefault = "#0b0f12"; // very dark background
const paper = "#0f1720"; // cards / surfaces

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: primaryCyan,
      dark: primaryCyanDark,
      contrastText: "#0a0a0a",
    },
    secondary: {
      main: accentPurple,
      contrastText: "#fff",
    },
    background: {
      default: bgDefault,
      paper,
    },
    text: {
      primary: "#e6f7fb",
      secondary: "#9aa6b1",
    },
    divider: alpha("#ffffff", 0.06),
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: ['"Geist Sans"', "Inter", "system-ui", "Segoe UI", "Roboto", "Helvetica", "Arial", "sans-serif"].join(
      ","
    ),
    h1: { fontWeight: 800, letterSpacing: "-0.02em", color: primaryCyan },
    h2: { fontWeight: 700 },
    h3: { fontWeight: 700 },
    button: {
      textTransform: "none",
      fontWeight: 700,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            "radial-gradient(1200px 400px at 10% 10%, rgba(18,200,230,0.04), transparent 5%), linear-gradient(180deg, rgba(255,255,255,0.01), transparent 30%), #0b0f12",
          // subtle noise or gradient can be added here
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01))",
          backdropFilter: "blur(6px)",
          borderBottom: `1px solid ${alpha("#12c8e6", 0.06)}`,
        },
      },
    },
    MuiButton: {
      variants: [
        {
          props: { variant: "contained" },
          style: {
            borderRadius: 999,
            padding: "8px 18px",
            boxShadow:
              "0 8px 28px rgba(18,200,230,0.08), 0 0 18px rgba(18,200,230,0.14)",
          },
        },
        {
          props: { variant: "outlined" },
          style: {
            borderRadius: 999,
            border: `1px solid ${alpha("#ffffff", 0.06)}`,
            color: "inherit",
            background: "transparent",
          },
        },
      ],
      styleOverrides: {
        root: {
          transition: "box-shadow 200ms ease, transform 150ms ease",
          "&:active": { transform: "translateY(1px)" },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.01), rgba(255,255,255,0.008))",
          border: `1px solid ${alpha("#ffffff", 0.03)}`,
        },
      },
    },
    MuiLink: {
      styleOverrides: {
        root: {
          color: primaryCyan,
          textDecoration: "none",
        },
      },
    },
  },
});

export default theme;