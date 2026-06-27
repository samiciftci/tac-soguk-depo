import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";

import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Chip,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";

import { alpha, useTheme } from "@mui/material/styles";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import BackupRoundedIcon from "@mui/icons-material/BackupRounded";
import NotificationsNoneRoundedIcon from "@mui/icons-material/NotificationsNoneRounded";
import KeyboardCommandKeyRoundedIcon from "@mui/icons-material/KeyboardCommandKeyRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

const drawerWidth = 292;

const navigationGroups = [
  {
    title: "GENEL",
    items: [
      {
        title: "Dashboard",
        subtitle: "Genel durum",
        path: "/dashboard",
        icon: DashboardRoundedIcon,
      },
      {
        title: "Müşteriler",
        subtitle: "Müşteri kayıtları",
        path: "/customers",
        icon: PeopleAltRoundedIcon,
      },
      {
        title: "Ürünler",
        subtitle: "Ürün ve birimler",
        path: "/products",
        icon: Inventory2RoundedIcon,
      },
      {
        title: "Depo Odaları",
        subtitle: "Kapasite ve doluluk",
        path: "/rooms",
        icon: AcUnitRoundedIcon,
      },
    ],
  },
  {
    title: "OPERASYON",
    items: [
      {
        title: "Mal Girişi",
        subtitle: "Yeni stok kabulü",
        path: "/stock-entry",
        icon: MoveToInboxRoundedIcon,
      },
      {
        title: "Mal Çıkışı",
        subtitle: "Stok teslimi",
        path: "/stock-exit",
        icon: OutboxRoundedIcon,
      },
      {
        title: "Stok Durumu",
        subtitle: "Açık stoklar",
        path: "/stocks",
        icon: WarehouseRoundedIcon,
      },
    ],
  },
  {
    title: "YÖNETİM",
    items: [
      {
        title: "Raporlar",
        subtitle: "Hareket analizi",
        path: "/reports",
        icon: AssessmentRoundedIcon,
      },
      {
        title: "Yedekleme",
        subtitle: "Veri güvenliği",
        path: "/backup",
        icon: BackupRoundedIcon,
      },
    ],
  },
];

export default function Layout({ children }) {
  const theme = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);

  const allMenuItems = useMemo(
    () => navigationGroups.flatMap((group) => group.items),
    []
  );

  const currentPage = useMemo(() => {
    return (
      allMenuItems.find((item) => location.pathname === item.path) || {
        title: "TAÇ Soğuk Depo",
        subtitle: "Stok yönetim sistemi",
      }
    );
  }, [allMenuItems, location.pathname]);

  function navigateTo(path) {
    navigate(path);

    if (isMobile) {
      setMobileOpen(false);
    }
  }

  function isSelected(path) {
    return location.pathname === path;
  }

  const drawerContent = (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        color: "#ffffff",
        overflow: "hidden",
        background:
          "radial-gradient(circle at 20% 0%, rgba(50,118,255,0.22), transparent 30%), radial-gradient(circle at 100% 100%, rgba(122,87,255,0.18), transparent 36%), linear-gradient(180deg, #08101f 0%, #0c1527 45%, #0a1221 100%)",
      }}
    >
      <Box
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 2.2,
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              position: "relative",
              width: 52,
              height: 52,
              borderRadius: "17px",
              display: "grid",
              placeItems: "center",
              background:
                "linear-gradient(145deg, #2878ff 0%, #5664f4 55%, #8c5cff 100%)",
              boxShadow:
                "0 14px 34px rgba(39,112,255,0.38), inset 0 1px 0 rgba(255,255,255,0.28)",
            }}
          >
            <AcUnitRoundedIcon sx={{ fontSize: 29 }} />

            <Box
              sx={{
                position: "absolute",
                right: -3,
                bottom: -3,
                width: 14,
                height: 14,
                borderRadius: "50%",
                border: "3px solid #0a1221",
                backgroundColor: "#27d17f",
                boxShadow: "0 0 18px rgba(39,209,127,0.9)",
              }}
            />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 16,
                fontWeight: 850,
                letterSpacing: "-0.03em",
                whiteSpace: "nowrap",
              }}
            >
              TAÇ SOĞUK DEPO
            </Typography>

            <Typography
              sx={{
                mt: 0.3,
                color: "rgba(255,255,255,0.48)",
                fontSize: 11.5,
                fontWeight: 550,
                letterSpacing: "0.02em",
              }}
            >
              Premium Stok Yönetimi
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Box sx={{ px: 2 }}>
        <Box
          sx={{
            p: 1.5,
            borderRadius: "15px",
            border: "1px solid rgba(255,255,255,0.07)",
            background:
              "linear-gradient(145deg, rgba(255,255,255,0.07), rgba(255,255,255,0.025))",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Avatar
              sx={{
                width: 36,
                height: 36,
                fontSize: 13,
                fontWeight: 800,
                color: "#ffffff",
                background:
                  "linear-gradient(135deg, #1e6df8, #8056ef)",
              }}
            >
              TÇ
            </Avatar>

            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 730,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                Yönetici Paneli
              </Typography>

              <Typography
                sx={{
                  mt: 0.15,
                  fontSize: 10.5,
                  color: "rgba(255,255,255,0.42)",
                }}
              >
                Tam yetkili kullanıcı
              </Typography>
            </Box>

            <Tooltip title="Ayarlar">
              <IconButton
                size="small"
                sx={{
                  color: "rgba(255,255,255,0.58)",
                  "&:hover": {
                    color: "#ffffff",
                    backgroundColor: "rgba(255,255,255,0.08)",
                  },
                }}
              >
                <SettingsRoundedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Stack>
        </Box>
      </Box>

      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          px: 1.5,
          py: 2,
        }}
      >
        {navigationGroups.map((group, groupIndex) => (
          <Box
            key={group.title}
            sx={{
              mb: groupIndex === navigationGroups.length - 1 ? 0 : 2,
            }}
          >
            <Typography
              sx={{
                px: 1.5,
                mb: 0.8,
                color: "rgba(255,255,255,0.30)",
                fontSize: 10,
                fontWeight: 820,
                letterSpacing: "0.14em",
              }}
            >
              {group.title}
            </Typography>

            <List disablePadding>
              {group.items.map((item) => {
                const Icon = item.icon;
                const selected = isSelected(item.path);

                return (
                  <Box key={item.path} sx={{ position: "relative" }}>
                    {selected && (
                      <motion.div
                        layoutId="active-navigation"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 34,
                        }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 14,
                          background:
                            "linear-gradient(100deg, rgba(34,104,255,0.95), rgba(96,75,238,0.92) 58%, rgba(127,81,238,0.88))",
                          boxShadow:
                            "0 13px 30px rgba(33,92,224,0.26), inset 0 1px 0 rgba(255,255,255,0.20)",
                        }}
                      />
                    )}

                    <ListItemButton
                      onClick={() => navigateTo(item.path)}
                      sx={{
                        position: "relative",
                        zIndex: 1,
                        minHeight: 57,
                        mb: 0.65,
                        px: 1.3,
                        borderRadius: "14px",
                        color: selected
                          ? "#ffffff"
                          : "rgba(255,255,255,0.62)",
                        transition:
                          "color 150ms ease, background-color 150ms ease, transform 150ms ease",

                        "&:hover": {
                          color: "#ffffff",
                          transform: "translateX(2px)",
                          backgroundColor: selected
                            ? "transparent"
                            : "rgba(255,255,255,0.055)",
                        },
                      }}
                    >
                      <ListItemIcon
                        sx={{
                          minWidth: 42,
                          color: selected
                            ? "#ffffff"
                            : "rgba(255,255,255,0.44)",
                        }}
                      >
                        <Box
                          sx={{
                            width: 34,
                            height: 34,
                            borderRadius: "10px",
                            display: "grid",
                            placeItems: "center",
                            backgroundColor: selected
                              ? "rgba(255,255,255,0.13)"
                              : "rgba(255,255,255,0.035)",
                            border: selected
                              ? "1px solid rgba(255,255,255,0.11)"
                              : "1px solid transparent",
                          }}
                        >
                          <Icon sx={{ fontSize: 19 }} />
                        </Box>
                      </ListItemIcon>

                      <ListItemText
                        primary={item.title}
                        secondary={item.subtitle}
                        primaryTypographyProps={{
                          fontSize: 13.5,
                          fontWeight: selected ? 760 : 630,
                          letterSpacing: "-0.01em",
                        }}
                        secondaryTypographyProps={{
                          fontSize: 10.5,
                          color: selected
                            ? "rgba(255,255,255,0.65)"
                            : "rgba(255,255,255,0.28)",
                          mt: 0.1,
                        }}
                      />

                      {selected && (
                        <ChevronRightRoundedIcon
                          sx={{
                            fontSize: 19,
                            color: "rgba(255,255,255,0.82)",
                          }}
                        />
                      )}
                    </ListItemButton>
                  </Box>
                );
              })}
            </List>
          </Box>
        ))}
      </Box>

      <Box sx={{ px: 2, pb: 2 }}>
        <Divider
          sx={{
            mb: 1.7,
            borderColor: "rgba(255,255,255,0.07)",
          }}
        />

        <Box
          sx={{
            p: 1.5,
            borderRadius: "15px",
            border: "1px solid rgba(255,255,255,0.07)",
            backgroundColor: "rgba(255,255,255,0.035)",
          }}
        >
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "10px",
                display: "grid",
                placeItems: "center",
                color: "#7ee7b2",
                backgroundColor: "rgba(39,209,127,0.10)",
                border: "1px solid rgba(39,209,127,0.15)",
              }}
            >
              <ShieldRoundedIcon sx={{ fontSize: 18 }} />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 720,
                }}
              >
                Sistem güvenli
              </Typography>

              <Typography
                sx={{
                  mt: 0.15,
                  color: "rgba(255,255,255,0.36)",
                  fontSize: 10,
                }}
              >
                Veritabanı bağlantısı aktif
              </Typography>
            </Box>

            <Box
              sx={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                backgroundColor: "#27d17f",
                boxShadow: "0 0 15px rgba(39,209,127,0.85)",
              }}
            />
          </Stack>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "background.default",
      }}
    >
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          zIndex: theme.zIndex.drawer + 1,
          ml: {
            md: `${drawerWidth}px`,
          },
          width: {
            md: `calc(100% - ${drawerWidth}px)`,
          },
          color: "text.primary",
          backgroundColor: alpha("#f9fbff", 0.84),
          backdropFilter: "blur(22px) saturate(155%)",
          borderBottom: "1px solid rgba(219,226,238,0.82)",
          boxShadow: "0 8px 30px rgba(15,23,42,0.035)",
        }}
      >
        <Toolbar
          sx={{
            minHeight: "78px !important",
            px: {
              xs: 2,
              md: 3.2,
            },
          }}
        >
          {isMobile && (
            <IconButton
              edge="start"
              onClick={() => setMobileOpen(true)}
              sx={{
                mr: 1.2,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: "#ffffff",
              }}
            >
              <MenuRoundedIcon />
            </IconButton>
          )}

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              sx={{ mb: 0.25 }}
            >
              <Typography
                sx={{
                  fontSize: {
                    xs: 18,
                    md: 21,
                  },
                  fontWeight: 850,
                  letterSpacing: "-0.035em",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {currentPage.title}
              </Typography>

              <Chip
                label="PRO"
                size="small"
                sx={{
                  height: 21,
                  color: "#315fce",
                  fontSize: 9,
                  fontWeight: 850,
                  letterSpacing: "0.08em",
                  background:
                    "linear-gradient(135deg, #edf4ff, #eeeaff)",
                  border: "1px solid #dce5fb",
                }}
              />
            </Stack>

            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 11.5,
                fontWeight: 520,
              }}
            >
              {currentPage.subtitle}
            </Typography>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title="Hızlı komutlar">
              <Box
                sx={{
                  display: {
                    xs: "none",
                    lg: "flex",
                  },
                  alignItems: "center",
                  gap: 0.7,
                  height: 38,
                  px: 1.4,
                  color: "text.secondary",
                  borderRadius: "11px",
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: "rgba(255,255,255,0.72)",
                }}
              >
                <KeyboardCommandKeyRoundedIcon sx={{ fontSize: 16 }} />

                <Typography
                  sx={{
                    fontSize: 11,
                    fontWeight: 680,
                  }}
                >
                  Enter ile hızlı işlem
                </Typography>
              </Box>
            </Tooltip>

            <Tooltip title="Bildirimler">
              <IconButton
                sx={{
                  width: 40,
                  height: 40,
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: "rgba(255,255,255,0.78)",
                }}
              >
                <Badge
                  variant="dot"
                  color="error"
                  overlap="circular"
                >
                  <NotificationsNoneRoundedIcon sx={{ fontSize: 21 }} />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Yönetici">
              <Avatar
                sx={{
                  width: 40,
                  height: 40,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 820,
                  color: "#ffffff",
                  background:
                    "linear-gradient(135deg, #1769ff 0%, #7454f3 100%)",
                  boxShadow: "0 8px 20px rgba(53,83,213,0.25)",
                }}
              >
                TÇ
              </Avatar>
            </Tooltip>
          </Stack>
        </Toolbar>
      </AppBar>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: {
            xs: "block",
            md: "none",
          },

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            border: 0,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: {
            xs: "none",
            md: "block",
          },
          width: drawerWidth,
          flexShrink: 0,

          "& .MuiDrawer-paper": {
            width: drawerWidth,
            border: 0,
            boxShadow: "18px 0 50px rgba(9,18,35,0.08)",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          minHeight: "100vh",
          width: {
            md: `calc(100% - ${drawerWidth}px)`,
          },
          background:
            "radial-gradient(circle at 92% -8%, rgba(23,105,255,0.105), transparent 32%), radial-gradient(circle at 5% 105%, rgba(115,87,255,0.08), transparent 36%), #f4f7fc",
        }}
      >
        <Toolbar sx={{ minHeight: "78px !important" }} />

        <Box
          sx={{
            width: "100%",
            maxWidth: 1900,
            mx: "auto",
            px: {
              xs: 2,
              sm: 2.5,
              lg: 3.5,
            },
            py: {
              xs: 2.3,
              md: 3,
            },
          }}
        >
          <motion.div
            key={location.pathname}
            initial={{
              opacity: 0,
              y: 12,
              scale: 0.995,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {children}
          </motion.div>
        </Box>
      </Box>
    </Box>
  );
}