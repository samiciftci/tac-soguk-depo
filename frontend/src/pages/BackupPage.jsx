import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";

import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import BackupRoundedIcon from "@mui/icons-material/BackupRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CloudDownloadRoundedIcon from "@mui/icons-material/CloudDownloadRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import api from "../api/axios";

const emptySummary = {
  customerCount: 0,
  productCount: 0,
  roomCount: 0,
  transactionCount: 0,
  generatedAt: null,
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString("tr-TR");
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("tr-TR");
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  loading,
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.4 }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 10.5,
                fontWeight: 790,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {title}
            </Typography>

            {loading ? (
              <CircularProgress size={25} sx={{ mt: 1.2 }} />
            ) : (
              <Typography
                sx={{
                  mt: 0.8,
                  fontSize: 29,
                  fontWeight: 860,
                  lineHeight: 1.15,
                  letterSpacing: "-0.045em",
                }}
              >
                {formatNumber(value)}
              </Typography>
            )}

            <Typography
              sx={{
                mt: 0.7,
                color: "text.secondary",
                fontSize: 10.5,
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 48,
              height: 48,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "15px",
              color,
              backgroundColor: alpha(color, 0.1),
              border: `1px solid ${alpha(color, 0.14)}`,
              boxShadow: `0 10px 25px ${alpha(color, 0.1)}`,
            }}
          >
            <Icon />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function IncludedItem({ icon: Icon, title, subtitle, color }) {
  return (
    <Paper
      sx={{
        p: 1.7,
        border: "1px solid",
        borderColor: "divider",
        backgroundColor: "rgba(255,255,255,0.74)",
      }}
    >
      <Stack direction="row" spacing={1.3} alignItems="center">
        <Box
          sx={{
            width: 38,
            height: 38,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "12px",
            color,
            backgroundColor: alpha(color, 0.09),
          }}
        >
          <Icon fontSize="small" />
        </Box>

        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 760,
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              mt: 0.2,
              color: "text.secondary",
              fontSize: 10.5,
            }}
          >
            {subtitle}
          </Typography>
        </Box>

        <CheckCircleRoundedIcon
          sx={{
            ml: "auto",
            flexShrink: 0,
            color: "success.main",
            fontSize: 19,
          }}
        />
      </Stack>
    </Paper>
  );
}

export default function BackupPage() {
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  useEffect(() => {
    loadSummary();
  }, []);

  const totalRecordCount = useMemo(() => {
    return (
      Number(summary.customerCount || 0) +
      Number(summary.productCount || 0) +
      Number(summary.roomCount || 0) +
      Number(summary.transactionCount || 0)
    );
  }, [summary]);

  function showMessage(text, severity = "success") {
    setMessage({
      open: true,
      text,
      severity,
    });
  }

  async function loadSummary() {
    try {
      setLoading(true);

      const response = await api.get("/backup/summary");
      setSummary(response.data || emptySummary);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Yedek bilgileri getirilemedi",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  async function downloadBackup() {
    try {
      setDownloading(true);

      const response = await api.get("/backup/export", {
        responseType: "blob",
      });

      const blob = new Blob([response.data], {
        type: "application/json",
      });

      const downloadUrl = window.URL.createObjectURL(blob);

      const contentDisposition =
        response.headers["content-disposition"] || "";

      const filenameMatch = contentDisposition.match(
        /filename="?([^";]+)"?/
      );

      const filename =
        filenameMatch?.[1] ||
        `soguk-depo-yedek-${Date.now()}.json`;

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

      showMessage(
        "Yedek dosyası başarıyla bilgisayara indirildi.",
        "success"
      );

      await loadSummary();
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Yedek dosyası indirilemedi",
        "error"
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "stretch", md: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Stack direction="row" spacing={1.2} alignItems="center">
          <Box
            sx={{
              width: 48,
              height: 48,
              display: "grid",
              placeItems: "center",
              borderRadius: "15px",
              color: "#ffffff",
              background:
                "linear-gradient(135deg, #058bd4 0%, #1769ff 55%, #7357ff 100%)",
              boxShadow: "0 12px 28px rgba(34,91,218,0.25)",
            }}
          >
            <BackupRoundedIcon />
          </Box>

          <Box>
            <Typography variant="h1">Yedekleme Merkezi</Typography>

            <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
              Veritabanındaki tüm işletme kayıtlarını tek bir JSON
              dosyasında güvenle saklayın.
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            icon={<ShieldRoundedIcon />}
            label="Veriler hazır"
            color="success"
            variant="outlined"
          />

          <Tooltip title="Yedek bilgilerini yenile">
            <span>
              <Button
                variant="outlined"
                startIcon={
                  loading ? (
                    <CircularProgress size={17} />
                  ) : (
                    <RefreshRoundedIcon />
                  )
                }
                disabled={loading}
                onClick={loadSummary}
              >
                Yenile
              </Button>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 2.5,
        }}
      >
        <SummaryCard
          title="Müşteri kaydı"
          value={summary.customerCount}
          subtitle="Aktif ve geçmiş müşteri verileri"
          icon={PeopleAltRoundedIcon}
          color="#1769ff"
          loading={loading}
        />

        <SummaryCard
          title="Ürün kaydı"
          value={summary.productCount}
          subtitle="Tanımlı ürün ve birimler"
          icon={Inventory2RoundedIcon}
          color="#7357ff"
          loading={loading}
        />

        <SummaryCard
          title="Depo/Oda kaydı"
          value={summary.roomCount}
          subtitle="Depo kapasite ve oda bilgileri"
          icon={AcUnitRoundedIcon}
          color="#058bd4"
          loading={loading}
        />

        <SummaryCard
          title="Stok hareketi"
          value={summary.transactionCount}
          subtitle="Tüm giriş ve çıkış fişleri"
          icon={ReceiptLongRoundedIcon}
          color="#16a36a"
          loading={loading}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "minmax(0, 1.35fr) minmax(350px, 0.65fr)",
          },
          gap: 2.5,
          alignItems: "stretch",
          mb: 2.5,
        }}
      >
        <Card
          sx={{
            overflow: "hidden",
            borderColor: alpha("#1769ff", 0.18),
          }}
        >
          <Box
            sx={{
              position: "relative",
              overflow: "hidden",
              px: {
                xs: 2.5,
                md: 3.5,
              },
              py: {
                xs: 3,
                md: 4,
              },
              color: "#ffffff",
              background:
                "radial-gradient(circle at 88% 20%, rgba(255,255,255,0.18), transparent 25%), linear-gradient(135deg, #0b4fd0 0%, #1769ff 45%, #7357ff 100%)",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                width: 260,
                height: 260,
                right: -90,
                bottom: -150,
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
            />

            <Box
              sx={{
                position: "absolute",
                width: 170,
                height: 170,
                right: -40,
                bottom: -100,
                borderRadius: "50%",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
            />

            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
              spacing={3}
              sx={{ position: "relative" }}
            >
              <Box sx={{ maxWidth: 600 }}>
                <Chip
                  icon={<LockRoundedIcon />}
                  label="Güvenli dışa aktarma"
                  sx={{
                    mb: 2,
                    color: "#ffffff",
                    border: "1px solid rgba(255,255,255,0.2)",
                    backgroundColor: "rgba(255,255,255,0.12)",
                    "& .MuiChip-icon": {
                      color: "#ffffff",
                    },
                  }}
                />

                <Typography
                  sx={{
                    fontSize: {
                      xs: 25,
                      md: 34,
                    },
                    fontWeight: 880,
                    lineHeight: 1.12,
                    letterSpacing: "-0.05em",
                  }}
                >
                  Veritabanı Yedeğini Bilgisayara İndir
                </Typography>

                <Typography
                  sx={{
                    mt: 1.4,
                    maxWidth: 560,
                    color: "rgba(255,255,255,0.74)",
                    fontSize: 13,
                    lineHeight: 1.7,
                  }}
                >
                  Müşteriler, ürünler, depo odaları ve bütün stok
                  hareketleri tek bir taşınabilir JSON dosyasına
                  aktarılır.
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  flexWrap="wrap"
                  sx={{ mt: 2.3 }}
                >
                  <Chip
                    label={`${formatNumber(totalRecordCount)} toplam kayıt`}
                    sx={{
                      color: "#ffffff",
                      backgroundColor: "rgba(255,255,255,0.12)",
                    }}
                  />

                  <Chip
                    label="JSON dosyası"
                    sx={{
                      color: "#ffffff",
                      backgroundColor: "rgba(255,255,255,0.12)",
                    }}
                  />
                </Stack>
              </Box>

              <Box
                sx={{
                  width: {
                    xs: "100%",
                    md: "auto",
                  },
                  textAlign: "center",
                }}
              >
                <Box
                  sx={{
                    width: 98,
                    height: 98,
                    display: {
                      xs: "none",
                      md: "grid",
                    },
                    placeItems: "center",
                    mx: "auto",
                    mb: 2,
                    borderRadius: "28px",
                    border: "1px solid rgba(255,255,255,0.18)",
                    backgroundColor: "rgba(255,255,255,0.11)",
                    boxShadow:
                      "inset 0 1px 0 rgba(255,255,255,0.16), 0 24px 55px rgba(0,0,0,0.16)",
                    backdropFilter: "blur(12px)",
                  }}
                >
                  <CloudDownloadRoundedIcon sx={{ fontSize: 48 }} />
                </Box>

                <Button
                  type="button"
                  variant="contained"
                  size="large"
                  startIcon={
                    downloading ? (
                      <CircularProgress size={19} color="inherit" />
                    ) : (
                      <CloudDownloadRoundedIcon />
                    )
                  }
                  disabled={downloading}
                  onClick={downloadBackup}
                  sx={{
                    minWidth: {
                      xs: "100%",
                      md: 245,
                    },
                    minHeight: 54,
                    color: "#1548a7",
                    background: "#ffffff",
                    boxShadow: "0 16px 34px rgba(0,0,0,0.18)",
                    "&:hover": {
                      color: "#0f3d92",
                      background: "#f7faff",
                      boxShadow: "0 20px 42px rgba(0,0,0,0.22)",
                    },
                    "&.Mui-disabled": {
                      color: "rgba(255,255,255,0.75)",
                      backgroundColor: "rgba(255,255,255,0.18)",
                    },
                  }}
                >
                  {downloading
                    ? "Yedek Hazırlanıyor..."
                    : "Yedeği Bilgisayara İndir"}
                </Button>
              </Box>
            </Stack>
          </Box>

          {downloading && (
            <LinearProgress
              sx={{
                borderRadius: 0,
                height: 5,
              }}
            />
          )}

          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={1.5}
            >
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "12px",
                    color: "success.main",
                    backgroundColor: alpha("#16a36a", 0.09),
                  }}
                >
                  <CheckCircleRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography sx={{ fontSize: 12.5, fontWeight: 760 }}>
                    Yedek sistemi çalışmaya hazır
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.2,
                      color: "text.secondary",
                      fontSize: 10.5,
                    }}
                  >
                    Son kontrol: {formatDate(summary.generatedAt)}
                  </Typography>
                </Box>
              </Stack>

              <Button
                variant="text"
                startIcon={<RefreshRoundedIcon />}
                disabled={loading}
                onClick={loadSummary}
              >
                Bilgileri Yenile
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              spacing={2}
              sx={{ mb: 2.2 }}
            >
              <Box>
                <Typography variant="h2">Yedek İçeriği</Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  İndirilen dosyada bulunan veri bölümleri.
                </Typography>
              </Box>

              <StorageRoundedIcon
                sx={{
                  color: "primary.main",
                  fontSize: 30,
                }}
              />
            </Stack>

            <Stack spacing={1.1}>
              <IncludedItem
                icon={PeopleAltRoundedIcon}
                title="Müşteriler"
                subtitle={`${formatNumber(
                  summary.customerCount
                )} müşteri kaydı`}
                color="#1769ff"
              />

              <IncludedItem
                icon={Inventory2RoundedIcon}
                title="Ürünler"
                subtitle={`${formatNumber(
                  summary.productCount
                )} ürün kaydı`}
                color="#7357ff"
              />

              <IncludedItem
                icon={AcUnitRoundedIcon}
                title="Depo Odaları"
                subtitle={`${formatNumber(
                  summary.roomCount
                )} depo/oda kaydı`}
                color="#058bd4"
              />

              <IncludedItem
                icon={ReceiptLongRoundedIcon}
                title="Stok Hareketleri"
                subtitle={`${formatNumber(
                  summary.transactionCount
                )} giriş ve çıkış hareketi`}
                color="#16a36a"
              />

              <IncludedItem
                icon={DescriptionRoundedIcon}
                title="İşlem Ayrıntıları"
                subtitle="Fiş, fiyat, plaka ve açıklamalar"
                color="#e69519"
              />
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Card
        sx={{
          borderColor: alpha("#e69519", 0.28),
          background:
            "linear-gradient(145deg, rgba(255,251,237,0.98), rgba(255,247,222,0.94))",
        }}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
                borderRadius: "15px",
                color: "warning.dark",
                backgroundColor: alpha("#e69519", 0.12),
                border: `1px solid ${alpha("#e69519", 0.18)}`,
              }}
            >
              <WarningAmberRoundedIcon />
            </Box>

            <Box sx={{ flex: 1 }}>
              <Typography
                sx={{
                  fontSize: 14,
                  fontWeight: 800,
                  color: "#764b05",
                }}
              >
                Yedek dosyasını en az iki farklı yerde saklayın
              </Typography>

              <Typography
                sx={{
                  mt: 0.45,
                  color: "#8a641e",
                  fontSize: 11.5,
                  lineHeight: 1.7,
                }}
              >
                Bilgisayarınıza indirdiğiniz JSON dosyasının bir
                kopyasını harici diskte veya güvenilir bir bulut
                depolama hizmetinde tutmanız önerilir.
              </Typography>
            </Box>

            <Chip
              label="Geri yükleme henüz aktif değil"
              color="warning"
              variant="outlined"
              sx={{
                flexShrink: 0,
              }}
            />
          </Stack>

          <Divider
            sx={{
              my: 2,
              borderColor: alpha("#e69519", 0.18),
            }}
          />

          <Typography
            sx={{
              color: "#8a641e",
              fontSize: 10.5,
            }}
          >
            Bu ekran şu anda yalnızca yedek dosyası oluşturur ve indirir.
            Yanlışlıkla veri kaybını önlemek için yedekten geri yükleme
            özelliği devre dışıdır.
          </Typography>
        </CardContent>
      </Card>

      <Snackbar
        open={message.open}
        autoHideDuration={5000}
        onClose={() =>
          setMessage((previous) => ({
            ...previous,
            open: false,
          }))
        }
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={message.severity}
          variant="filled"
          onClose={() =>
            setMessage((previous) => ({
              ...previous,
              open: false,
            }))
          }
        >
          {message.text}
        </Alert>
      </Snackbar>
    </Box>
  );
}