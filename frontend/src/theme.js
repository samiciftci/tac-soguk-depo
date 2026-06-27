import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "light",

    primary: {
      main: "#1769ff",
      light: "#5b91ff",
      dark: "#0b46c5",
      contrastText: "#ffffff",
    },

    secondary: {
      main: "#7357ff",
      light: "#9b87ff",
      dark: "#4c34c7",
      contrastText: "#ffffff",
    },

    success: {
      main: "#16a36a",
      light: "#dcf8ec",
      dark: "#08794b",
    },

    warning: {
      main: "#e69519",
      light: "#fff3d8",
      dark: "#a85d00",
    },

    error: {
      main: "#df3c4f",
      light: "#ffe4e7",
      dark: "#a7192b",
    },

    info: {
      main: "#058bd4",
      light: "#dff4ff",
      dark: "#03659a",
    },

    background: {
      default: "#f4f7fc",
      paper: "#ffffff",
    },

    text: {
      primary: "#111a2e",
      secondary: "#68738a",
      disabled: "#9da6b6",
    },

    divider: "#e5eaf2",
  },

  shape: {
    borderRadius: 16,
  },

  typography: {
    fontFamily: [
      "Inter Variable",
      "Inter",
      "-apple-system",
      "BlinkMacSystemFont",
      '"Segoe UI"',
      "sans-serif",
    ].join(","),

    h1: {
      fontSize: "2rem",
      fontWeight: 820,
      lineHeight: 1.15,
      letterSpacing: "-0.045em",
    },

    h2: {
      fontSize: "1.45rem",
      fontWeight: 780,
      lineHeight: 1.25,
      letterSpacing: "-0.035em",
    },

    h3: {
      fontSize: "1.17rem",
      fontWeight: 750,
      lineHeight: 1.35,
      letterSpacing: "-0.025em",
    },

    h4: {
      fontSize: "1rem",
      fontWeight: 730,
    },

    body1: {
      fontSize: "0.94rem",
      lineHeight: 1.65,
    },

    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.6,
    },

    button: {
      fontWeight: 720,
      letterSpacing: "-0.01em",
      textTransform: "none",
    },
  },

  shadows: [
    "none",
    "0 1px 2px rgba(15, 23, 42, 0.04)",
    "0 2px 6px rgba(15, 23, 42, 0.05)",
    "0 4px 12px rgba(15, 23, 42, 0.06)",
    "0 6px 18px rgba(15, 23, 42, 0.07)",
    "0 8px 24px rgba(15, 23, 42, 0.08)",
    "0 10px 30px rgba(15, 23, 42, 0.09)",
    "0 12px 34px rgba(15, 23, 42, 0.10)",
    "0 14px 40px rgba(15, 23, 42, 0.11)",
    "0 16px 46px rgba(15, 23, 42, 0.12)",
    "0 18px 52px rgba(15, 23, 42, 0.13)",
    "0 20px 58px rgba(15, 23, 42, 0.14)",
    "0 22px 64px rgba(15, 23, 42, 0.15)",
    "0 24px 70px rgba(15, 23, 42, 0.16)",
    "0 26px 76px rgba(15, 23, 42, 0.17)",
    "0 28px 82px rgba(15, 23, 42, 0.18)",
    "0 30px 88px rgba(15, 23, 42, 0.19)",
    "0 32px 94px rgba(15, 23, 42, 0.20)",
    "0 34px 100px rgba(15, 23, 42, 0.21)",
    "0 36px 106px rgba(15, 23, 42, 0.22)",
    "0 38px 112px rgba(15, 23, 42, 0.23)",
    "0 40px 118px rgba(15, 23, 42, 0.24)",
    "0 42px 124px rgba(15, 23, 42, 0.25)",
    "0 44px 130px rgba(15, 23, 42, 0.26)",
    "0 46px 136px rgba(15, 23, 42, 0.27)",
  ],

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          minWidth: 320,
          minHeight: "100%",
          backgroundColor: "#f4f7fc",
        },

        body: {
          minWidth: 320,
          minHeight: "100vh",
          margin: 0,
          color: "#111a2e",
          background:
            "radial-gradient(circle at 90% -10%, rgba(23, 105, 255, 0.10), transparent 33%), radial-gradient(circle at 10% 110%, rgba(115, 87, 255, 0.08), transparent 35%), #f4f7fc",
          backgroundAttachment: "fixed",
        },

        "#root": {
          width: "100%",
          minHeight: "100vh",
        },

        "*": {
          boxSizing: "border-box",
        },

        "::selection": {
          color: "#0f172a",
          backgroundColor: "#cfe0ff",
        },

        "button, input, textarea, select": {
          font: "inherit",
        },

        a: {
          color: "inherit",
          textDecoration: "none",
        },

        "::-webkit-scrollbar": {
          width: 10,
          height: 10,
        },

        "::-webkit-scrollbar-track": {
          backgroundColor: "#edf1f7",
        },

        "::-webkit-scrollbar-thumb": {
          minHeight: 40,
          border: "2px solid #edf1f7",
          borderRadius: 999,
          backgroundColor: "#afbacb",
        },

        "::-webkit-scrollbar-thumb:hover": {
          backgroundColor: "#8794a9",
        },
      },
    },

    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },

      styleOverrides: {
        root: {
          backgroundImage: "none",
        },

        rounded: {
          borderRadius: 18,
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          position: "relative",
          overflow: "hidden",
          border: "1px solid rgba(224, 230, 240, 0.95)",
          borderRadius: 20,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.99), rgba(250,252,255,0.97))",
          boxShadow:
            "0 1px 2px rgba(15,23,42,0.03), 0 12px 36px rgba(15,23,42,0.06)",
          transition:
            "transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease",

          "&:hover": {
            borderColor: "rgba(197, 208, 224, 0.95)",
            boxShadow:
              "0 2px 4px rgba(15,23,42,0.04), 0 18px 48px rgba(15,23,42,0.09)",
          },
        },
      },
    },

    MuiCardHeader: {
      styleOverrides: {
        root: {
          padding: "22px 24px 12px",
        },

        title: {
          color: "#111a2e",
          fontWeight: 780,
          letterSpacing: "-0.025em",
        },

        subheader: {
          marginTop: 4,
          color: "#7a8498",
        },
      },
    },

    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: 24,

          "&:last-child": {
            paddingBottom: 24,
          },
        },
      },
    },

    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },

      styleOverrides: {
        root: {
          minHeight: 43,
          padding: "9px 19px",
          borderRadius: 12,
          fontWeight: 730,
          textTransform: "none",
          transition:
            "transform 150ms ease, box-shadow 150ms ease, background-color 150ms ease",

          "&:active": {
            transform: "translateY(1px)",
          },
        },

        containedPrimary: {
          color: "#ffffff",
          background:
            "linear-gradient(135deg, #1769ff 0%, #4055ee 58%, #7357ff 100%)",
          boxShadow: "0 8px 22px rgba(23,105,255,0.23)",

          "&:hover": {
            background:
              "linear-gradient(135deg, #0f5ce9 0%, #3448dc 58%, #6346eb 100%)",
            boxShadow: "0 11px 28px rgba(23,105,255,0.30)",
            transform: "translateY(-1px)",
          },
        },

        containedSecondary: {
          color: "#ffffff",
          background:
            "linear-gradient(135deg, #7357ff 0%, #9148e8 100%)",
          boxShadow: "0 8px 22px rgba(115,87,255,0.23)",

          "&:hover": {
            background:
              "linear-gradient(135deg, #6346eb 0%, #7f38d4 100%)",
            boxShadow: "0 11px 28px rgba(115,87,255,0.30)",
            transform: "translateY(-1px)",
          },
        },

        outlined: {
          borderColor: "#d7dee9",
          backgroundColor: "rgba(255,255,255,0.72)",

          "&:hover": {
            borderColor: "#aebcd1",
            backgroundColor: "#f7f9fc",
          },
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          transition:
            "transform 150ms ease, background-color 150ms ease",

          "&:hover": {
            transform: "translateY(-1px)",
            backgroundColor: "rgba(23,105,255,0.08)",
          },
        },
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          minHeight: 46,
          borderRadius: 13,
          backgroundColor: "rgba(255,255,255,0.94)",
          transition:
            "box-shadow 160ms ease, background-color 160ms ease",

          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#dce3ed",
          },

          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#aebcd1",
          },

          "&.Mui-focused": {
            backgroundColor: "#ffffff",
            boxShadow: "0 0 0 4px rgba(23,105,255,0.10)",
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderWidth: 1.5,
            borderColor: "#1769ff",
          },
        },

        input: {
          paddingTop: 12,
          paddingBottom: 12,
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#657087",
          fontWeight: 620,

          "&.Mui-focused": {
            color: "#1769ff",
          },
        },
      },
    },

    MuiSelect: {
      styleOverrides: {
        select: {
          display: "flex",
          alignItems: "center",
        },
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          border: "1px solid rgba(224,230,240,0.95)",
          borderRadius: 22,
          background:
            "linear-gradient(145deg, rgba(255,255,255,0.99), rgba(249,251,255,0.99))",
          boxShadow: "0 30px 100px rgba(10,20,40,0.24)",
        },
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: {
          padding: "24px 26px 12px",
          fontSize: "1.35rem",
          fontWeight: 800,
          letterSpacing: "-0.035em",
        },
      },
    },

    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: "16px 26px 22px",
        },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: "12px 26px 24px",
        },
      },
    },

    MuiTableContainer: {
      styleOverrides: {
        root: {
          overflow: "hidden",
          border: "1px solid #e3e8f0",
          borderRadius: 16,
          backgroundColor: "#ffffff",
          boxShadow: "0 8px 26px rgba(15,23,42,0.045)",
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "#edf1f6",
        },

        head: {
          paddingTop: 13,
          paddingBottom: 13,
          color: "#657087",
          background:
            "linear-gradient(180deg, #fbfcfe 0%, #f7f9fc 100%)",
          fontSize: "0.76rem",
          fontWeight: 790,
          letterSpacing: "0.035em",
          textTransform: "uppercase",
          whiteSpace: "nowrap",
        },

        body: {
          color: "#253047",
          fontSize: "0.875rem",
        },
      },
    },

    MuiTableRow: {
      styleOverrides: {
        root: {
          transition: "background-color 140ms ease",

          "&:hover": {
            backgroundColor: "#f7faff",
          },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          height: 29,
          borderRadius: 9,
          fontWeight: 680,
        },
      },
    },

    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          fontWeight: 560,
        },
      },
    },

    MuiTooltip: {
      defaultProps: {
        arrow: true,
      },

      styleOverrides: {
        tooltip: {
          padding: "8px 11px",
          borderRadius: 9,
          backgroundColor: "#121a2c",
          fontSize: "0.76rem",
          fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        },

        arrow: {
          color: "#121a2c",
        },
      },
    },

    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 9,
          borderRadius: 999,
          backgroundColor: "#e9eef6",
        },

        bar: {
          borderRadius: 999,
          background:
            "linear-gradient(90deg, #1769ff 0%, #7357ff 100%)",
        },
      },
    },

    MuiDataGrid: {
      styleOverrides: {
        root: {
          overflow: "hidden",
          border: "1px solid #e2e8f1",
          borderRadius: 16,
          color: "#253047",
          backgroundColor: "#ffffff",
          boxShadow: "0 10px 30px rgba(15,23,42,0.05)",

          "& .MuiDataGrid-columnHeaders": {
            minHeight: "52px !important",
            color: "#657087",
            background:
              "linear-gradient(180deg, #fbfcfe 0%, #f6f8fc 100%)",
            borderBottom: "1px solid #e3e8f0",
          },

          "& .MuiDataGrid-columnHeaderTitle": {
            fontSize: "0.76rem",
            fontWeight: 790,
            letterSpacing: "0.035em",
            textTransform: "uppercase",
          },

          "& .MuiDataGrid-row": {
            transition: "background-color 140ms ease",
          },

          "& .MuiDataGrid-row:hover": {
            backgroundColor: "#f6f9ff",
          },

          "& .MuiDataGrid-cell": {
            borderColor: "#edf1f6",
          },

          "& .MuiDataGrid-footerContainer": {
            minHeight: 54,
            borderTop: "1px solid #e3e8f0",
            backgroundColor: "#fbfcfe",
          },

          "& .MuiDataGrid-filler": {
            backgroundColor: "#ffffff",
          },
        },
      },
    },
  },
});

export default theme;