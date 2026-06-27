import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";

import { alpha } from "@mui/material/styles";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import BackupRoundedIcon from "@mui/icons-material/BackupRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import ScaleRoundedIcon from "@mui/icons-material/ScaleRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

import api from "../api/axios";

const emptyDatabaseSummary = {
  customerCount: 0,
  productCount: 0,
  roomCount: 0,
  transactionCount: 0,
};

const emptyStockSummary = {
  openReceiptCount: 0,
  remainingKg: 0,
  customerCount: 0,
  productCount: 0,
  roomCount: 0,
  totalsByUnit: [],
};

const emptyDailySummary = {
  transactionCount: 0,
  entryCount: 0,
  exitCount: 0,
  entryKg: 0,
  exitKg: 0,
  netKg: 0,
  entryTotal: 0,
  exitTotal: 0,
};

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatShortDay(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "short",
  });
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
  onClick,
  loading,
}) {
  return (
    <Card
      onClick={onClick}
      sx={{
        height: "100%",
        cursor: onClick ? "pointer" : "default",
        overflow: "hidden",
        position: "relative",
        transition: "transform 180ms ease, box-shadow 180ms ease",
        "&:hover": onClick
          ? {
              transform: "translateY(-4px)",
              boxShadow: "0 22px 55px rgba(15,23,42,0.12)",
            }
          : undefined,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          width: 150,
          height: 150,
          top: -75,
          right: -55,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${alpha(
            accent,
            0.18
          )}, transparent 68%)`,
        }}
      />

      <CardContent sx={{ position: "relative", p: 2.5 }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                color: "text.secondary",
                fontSize: 12,
                fontWeight: 720,
                letterSpacing: "0.035em",
                textTransform: "uppercase",
              }}
            >
              {title}
            </Typography>

            {loading ? (
              <Skeleton width={120} height={48} />
            ) : (
              <Typography
                sx={{
                  mt: 0.8,
                  fontSize: {
                    xs: 27,
                    xl: 31,
                  },
                  fontWeight: 850,
                  letterSpacing: "-0.045em",
                  lineHeight: 1.1,
                  color: "text.primary",
                }}
              >
                {value}
              </Typography>
            )}

            <Typography
              sx={{
                mt: 1,
                color: "text.secondary",
                fontSize: 11.5,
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
              borderRadius: "15px",
              display: "grid",
              placeItems: "center",
              color: accent,
              background: `linear-gradient(145deg, ${alpha(
                accent,
                0.14
              )}, ${alpha(accent, 0.055)})`,
              border: `1px solid ${alpha(accent, 0.14)}`,
              boxShadow: `0 10px 25px ${alpha(accent, 0.12)}`,
            }}
          >
            <Icon />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

function QuickAction({
  title,
  subtitle,
  icon: Icon,
  accent,
  onClick,
}) {
  return (
    <Button
      onClick={onClick}
      variant="outlined"
      sx={{
        p: 1.7,
        minHeight: 76,
        justifyContent: "flex-start",
        textAlign: "left",
        color: "text.primary",
        borderColor: "divider",
        backgroundColor: "rgba(255,255,255,0.72)",
        "&:hover": {
          borderColor: alpha(accent, 0.35),
          backgroundColor: alpha(accent, 0.045),
          transform: "translateY(-2px)",
        },
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,
          mr: 1.4,
          flexShrink: 0,
          borderRadius: "13px",
          display: "grid",
          placeItems: "center",
          color: accent,
          backgroundColor: alpha(accent, 0.1),
        }}
      >
        <Icon fontSize="small" />
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: 13,
            fontWeight: 770,
            lineHeight: 1.25,
          }}
        >
          {title}
        </Typography>

        <Typography
          sx={{
            mt: 0.35,
            color: "text.secondary",
            fontSize: 10.5,
            fontWeight: 520,
          }}
        >
          {subtitle}
        </Typography>
      </Box>
    </Button>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <Paper
      sx={{
        p: 1.5,
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 16px 40px rgba(15,23,42,0.14)",
      }}
    >
      <Typography sx={{ fontSize: 12, fontWeight: 750, mb: 0.7 }}>
        {label}
      </Typography>

      {payload.map((item) => (
        <Stack
          key={item.dataKey}
          direction="row"
          justifyContent="space-between"
          spacing={3}
        >
          <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
            {item.name}
          </Typography>

          <Typography sx={{ fontSize: 11, fontWeight: 750 }}>
            {Number(item.value || 0).toLocaleString("tr-TR", {
              maximumFractionDigits: 2,
            })}{" "}
            KG
          </Typography>
        </Stack>
      ))}
    </Paper>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();

  const [databaseSummary, setDatabaseSummary] = useState(
    emptyDatabaseSummary
  );
  const [stockSummary, setStockSummary] = useState(emptyStockSummary);
  const [dailySummary, setDailySummary] = useState(emptyDailySummary);

  const [rooms, setRooms] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [weeklyTransactions, setWeeklyTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const today = new Date();
      const sixDaysAgo = new Date();

      sixDaysAgo.setDate(today.getDate() - 6);

      const todayText = getLocalDateString(today);
      const fromText = getLocalDateString(sixDaysAgo);

      const [
        databaseResponse,
        stockResponse,
        roomsResponse,
        dailyResponse,
        weeklyResponse,
        transactionsResponse,
      ] = await Promise.all([
        api.get("/backup/summary"),
        api.get("/stocks/open"),
        api.get("/rooms/summary"),
        api.get(`/reports/transactions?from=${todayText}&to=${todayText}`),
        api.get(`/reports/transactions?from=${fromText}&to=${todayText}`),
        api.get("/stock-transactions"),
      ]);

      setDatabaseSummary(
        databaseResponse.data || emptyDatabaseSummary
      );

      setStockSummary(
        stockResponse.data.summary || emptyStockSummary
      );

      setRooms(roomsResponse.data || []);

      setDailySummary(
        dailyResponse.data.summary || emptyDailySummary
      );

      setWeeklyTransactions(
        weeklyResponse.data.transactions || []
      );

      setRecentTransactions(
        (transactionsResponse.data || []).slice(0, 8)
      );

      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Dashboard bilgileri getirilemedi"
      );
    } finally {
      setLoading(false);
    }
  }

  const weeklyChartData = useMemo(() => {
    const result = [];

    for (let index = 6; index >= 0; index -= 1) {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - index);

      const dateKey = getLocalDateString(date);

      result.push({
        date: dateKey,
        label: formatShortDay(dateKey),
        entryKg: 0,
        exitKg: 0,
      });
    }

    for (const transaction of weeklyTransactions) {
      const transactionDate = new Date(transaction.date);
      const dateKey = getLocalDateString(transactionDate);

      const day = result.find((item) => item.date === dateKey);

      if (!day) continue;

      if (transaction.type === "ENTRY") {
        day.entryKg += Number(transaction.netKg || 0);
      }

      if (transaction.type === "EXIT") {
        day.exitKg += Number(transaction.netKg || 0);
      }
    }

    return result;
  }, [weeklyTransactions]);

  const roomChartData = useMemo(() => {
    return rooms.slice(0, 8).map((room) => ({
      name: room.name,
      currentKg: Number(room.currentKg || 0),
      capacityKg:
        room.capacityKg === null
          ? 0
          : Number(room.capacityKg || 0),
      occupancyRate:
        room.occupancyRate === null
          ? 0
          : Number(room.occupancyRate || 0),
    }));
  }, [rooms]);

  function formatNumber(value) {
    return Number(value || 0).toLocaleString("tr-TR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }

  function formatMoney(value) {
    return Number(value || 0).toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function formatDate(value) {
    if (!value) return "-";

    return new Date(value).toLocaleString("tr-TR");
  }

  function formatTime(value) {
    if (!value) return "-";

    return new Date(value).toLocaleTimeString("tr-TR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getRoomStatus(room) {
    const rate =
      room.occupancyRate === null
        ? null
        : Number(room.occupancyRate || 0);

    if (rate === null) {
      return {
        label: "Kapasite yok",
        color: "default",
        barColor: "#94a3b8",
      };
    }

    if (rate >= 100) {
      return {
        label: "Kapasite aşıldı",
        color: "error",
        barColor: "#df3c4f",
      };
    }

    if (rate >= 85) {
      return {
        label: "Dolmak üzere",
        color: "warning",
        barColor: "#e69519",
      };
    }

    return {
      label: "Uygun",
      color: "success",
      barColor: "#16a36a",
    };
  }

  return (
    <Box>
      <Stack
        direction={{
          xs: "column",
          md: "row",
        }}
        justifyContent="space-between"
        alignItems={{
          xs: "stretch",
          md: "center",
        }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="h1">Genel Bakış</Typography>

            <Chip
              size="small"
              icon={<CheckCircleRoundedIcon />}
              label="Sistem aktif"
              color="success"
              variant="outlined"
            />
          </Stack>

          <Typography
            sx={{
              mt: 0.8,
              color: "text.secondary",
              maxWidth: 600,
            }}
          >
            Soğuk depo hareketleri, stok durumu ve oda dolulukları
            tek ekranda.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          <Box
            sx={{
              display: {
                xs: "none",
                sm: "block",
              },
              textAlign: "right",
            }}
          >
            <Typography sx={{ fontSize: 11, color: "text.secondary" }}>
              Son güncelleme
            </Typography>

            <Typography sx={{ fontSize: 12, fontWeight: 720 }}>
              {formatTime(lastUpdated)}
            </Typography>
          </Box>

          <Tooltip title="Bilgileri yenile">
            <span>
              <IconButton
                onClick={loadDashboard}
                disabled={loading}
                sx={{
                  width: 44,
                  height: 44,
                  border: "1px solid",
                  borderColor: "divider",
                  backgroundColor: "#ffffff",
                }}
              >
                {loading ? (
                  <CircularProgress size={20} />
                ) : (
                  <RefreshRoundedIcon />
                )}
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2.5 }}
          action={
            <Button color="inherit" size="small" onClick={loadDashboard}>
              Tekrar Dene
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },
          gap: 2,
          mb: 2.5,
        }}
      >
        <MetricCard
          title="Depodaki toplam stok"
          value={`${formatNumber(stockSummary.remainingKg)} KG`}
          subtitle={`${stockSummary.openReceiptCount} açık giriş fişi`}
          icon={ScaleRoundedIcon}
          accent="#1769ff"
          loading={loading}
          onClick={() => navigate("/stocks")}
        />

        <MetricCard
          title="Bugünkü giriş"
          value={`${formatNumber(dailySummary.entryKg)} KG`}
          subtitle={`${dailySummary.entryCount} mal girişi işlemi`}
          icon={MoveToInboxRoundedIcon}
          accent="#16a36a"
          loading={loading}
          onClick={() => navigate("/reports")}
        />

        <MetricCard
          title="Bugünkü çıkış"
          value={`${formatNumber(dailySummary.exitKg)} KG`}
          subtitle={`${dailySummary.exitCount} mal çıkışı işlemi`}
          icon={OutboxRoundedIcon}
          accent="#df3c4f"
          loading={loading}
          onClick={() => navigate("/reports")}
        />

        <MetricCard
          title="Toplam hareket"
          value={formatNumber(databaseSummary.transactionCount)}
          subtitle="Sistemde kayıtlı tüm fişler"
          icon={ReceiptLongRoundedIcon}
          accent="#7357ff"
          loading={loading}
          onClick={() => navigate("/reports")}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "repeat(3, 1fr)",
          },
          gap: 2,
          mb: 2.5,
        }}
      >
        <MetricCard
          title="Müşteriler"
          value={formatNumber(databaseSummary.customerCount)}
          subtitle="Toplam müşteri kaydı"
          icon={PeopleAltRoundedIcon}
          accent="#058bd4"
          loading={loading}
          onClick={() => navigate("/customers")}
        />

        <MetricCard
          title="Ürünler"
          value={formatNumber(databaseSummary.productCount)}
          subtitle="Tanımlı ürün ve malzeme"
          icon={Inventory2RoundedIcon}
          accent="#e69519"
          loading={loading}
          onClick={() => navigate("/products")}
        />

        <MetricCard
          title="Depo odaları"
          value={formatNumber(databaseSummary.roomCount)}
          subtitle={`${stockSummary.roomCount} oda aktif kullanılıyor`}
          icon={AcUnitRoundedIcon}
          accent="#14a8a8"
          loading={loading}
          onClick={() => navigate("/rooms")}
        />
      </Box>

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{
              xs: "column",
              sm: "row",
            }}
            justifyContent="space-between"
            alignItems={{
              xs: "stretch",
              sm: "center",
            }}
            spacing={1.5}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography variant="h2">Hızlı İşlemler</Typography>

              <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                En sık kullanılan depo işlemlerine doğrudan ulaşın.
              </Typography>
            </Box>

            <Chip
              icon={<TrendingUpRoundedIcon />}
              label="Operasyon merkezi"
              variant="outlined"
              color="primary"
            />
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 1.3,
            }}
          >
            <QuickAction
              title="Mal Girişi"
              subtitle="Yeni stok kabulü"
              icon={MoveToInboxRoundedIcon}
              accent="#16a36a"
              onClick={() => navigate("/stock-entry")}
            />

            <QuickAction
              title="Mal Çıkışı"
              subtitle="Müşteriye teslim"
              icon={OutboxRoundedIcon}
              accent="#df3c4f"
              onClick={() => navigate("/stock-exit")}
            />

            <QuickAction
              title="Stok Durumu"
              subtitle="Açık stokları incele"
              icon={WarehouseRoundedIcon}
              accent="#1769ff"
              onClick={() => navigate("/stocks")}
            />

            <QuickAction
              title="Raporlar"
              subtitle="Giriş ve çıkış analizi"
              icon={AssessmentRoundedIcon}
              accent="#7357ff"
              onClick={() => navigate("/reports")}
            />

            <QuickAction
              title="Yedekleme"
              subtitle="Verileri güvene al"
              icon={BackupRoundedIcon}
              accent="#058bd4"
              onClick={() => navigate("/backup")}
            />
          </Box>
        </CardContent>
      </Card>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "minmax(0, 1.65fr) minmax(360px, 1fr)",
          },
          gap: 2.5,
          mb: 2.5,
        }}
      >
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h2">
                  Son 7 Günlük Stok Hareketi
                </Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  Günlük giriş ve çıkış miktarlarının KG karşılığı.
                </Typography>
              </Box>

              <Chip
                size="small"
                label="7 gün"
                color="primary"
                variant="outlined"
              />
            </Stack>

            <Box sx={{ width: "100%", height: 330 }}>
              {loading ? (
                <Skeleton variant="rounded" width="100%" height="100%" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={weeklyChartData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient id="entryGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#16a36a"
                          stopOpacity={0.3}
                        />
                        <stop
                          offset="95%"
                          stopColor="#16a36a"
                          stopOpacity={0}
                        />
                      </linearGradient>

                      <linearGradient id="exitGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#df3c4f"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor="#df3c4f"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="4 4"
                      vertical={false}
                      stroke="#e7ecf3"
                    />

                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#7a8498",
                        fontSize: 11,
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#7a8498",
                        fontSize: 11,
                      }}
                    />

                    <RechartsTooltip content={<ChartTooltip />} />

                    <Area
                      type="monotone"
                      dataKey="entryKg"
                      name="Giriş"
                      stroke="#16a36a"
                      strokeWidth={3}
                      fill="url(#entryGradient)"
                    />

                    <Area
                      type="monotone"
                      dataKey="exitKg"
                      name="Çıkış"
                      stroke="#df3c4f"
                      strokeWidth={3}
                      fill="url(#exitGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h2">Oda Dolulukları</Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  Odaların mevcut KG ve kapasite durumu.
                </Typography>
              </Box>

              <Button
                size="small"
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={() => navigate("/rooms")}
              >
                Tümü
              </Button>
            </Stack>

            {loading ? (
              <Skeleton variant="rounded" height={330} />
            ) : roomChartData.length === 0 ? (
              <Alert severity="info">Henüz depo odası bulunmuyor.</Alert>
            ) : (
              <Box sx={{ width: "100%", height: 330 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={roomChartData}
                    layout="vertical"
                    margin={{
                      top: 5,
                      right: 10,
                      left: 10,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="4 4"
                      horizontal={false}
                      stroke="#e7ecf3"
                    />

                    <XAxis
                      type="number"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#7a8498",
                        fontSize: 10,
                      }}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={90}
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#42506a",
                        fontSize: 10,
                      }}
                    />

                    <RechartsTooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="currentKg"
                      name="Mevcut"
                      fill="#1769ff"
                      radius={[0, 6, 6, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "minmax(0, 1.7fr) minmax(300px, 0.8fr)",
          },
          gap: 2.5,
        }}
      >
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h2">Son Stok Hareketleri</Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  Sisteme kaydedilen son giriş ve çıkış fişleri.
                </Typography>
              </Box>

              <Button
                size="small"
                endIcon={<ArrowForwardRoundedIcon />}
                onClick={() => navigate("/reports")}
              >
                Tümünü Aç
              </Button>
            </Stack>

            {loading ? (
              <Skeleton variant="rounded" height={330} />
            ) : recentTransactions.length === 0 ? (
              <Alert severity="info">Henüz stok hareketi bulunmuyor.</Alert>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Tür</TableCell>
                      <TableCell>Fiş</TableCell>
                      <TableCell>Tarih</TableCell>
                      <TableCell>Müşteri</TableCell>
                      <TableCell>Ürün</TableCell>
                      <TableCell align="right">Miktar</TableCell>
                      <TableCell align="right">Net KG</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {recentTransactions.map((row) => (
                      <TableRow key={row.id} hover>
                        <TableCell>
                          <Chip
                            size="small"
                            label={row.type === "ENTRY" ? "Giriş" : "Çıkış"}
                            color={
                              row.type === "ENTRY" ? "success" : "error"
                            }
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          <Typography sx={{ fontSize: 12, fontWeight: 750 }}>
                            #{row.receiptNo}
                          </Typography>
                        </TableCell>

                        <TableCell sx={{ whiteSpace: "nowrap" }}>
                          {formatDate(row.date)}
                        </TableCell>

                        <TableCell>{row.customer?.name || "-"}</TableCell>
                        <TableCell>{row.product?.name || "-"}</TableCell>

                        <TableCell align="right">
                          {formatNumber(row.quantity)}{" "}
                          {row.unit || row.product?.unit || ""}
                        </TableCell>

                        <TableCell align="right">
                          <b>{formatNumber(row.netKg)} KG</b>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="h2">Oda Durumu</Typography>

            <Typography sx={{ mt: 0.4, mb: 2, color: "text.secondary" }}>
              Kapasite kullanım oranları.
            </Typography>

            <Stack spacing={2}>
              {loading &&
                [1, 2, 3].map((item) => (
                  <Skeleton key={item} variant="rounded" height={74} />
                ))}

              {!loading && rooms.length === 0 && (
                <Alert severity="info">Oda kaydı bulunmuyor.</Alert>
              )}

              {!loading &&
                rooms.slice(0, 5).map((room) => {
                  const status = getRoomStatus(room);

                  const occupancy =
                    room.occupancyRate === null
                      ? 0
                      : Math.min(
                          100,
                          Math.max(0, Number(room.occupancyRate || 0))
                        );

                  return (
                    <Box key={room.id}>
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={1}
                        sx={{ mb: 0.8 }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            sx={{
                              fontSize: 12.5,
                              fontWeight: 750,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {room.name}
                          </Typography>

                          <Typography
                            sx={{
                              mt: 0.2,
                              color: "text.secondary",
                              fontSize: 10.5,
                            }}
                          >
                            {formatNumber(room.currentKg)} KG
                            {room.capacityKg !== null
                              ? ` / ${formatNumber(room.capacityKg)} KG`
                              : ""}
                          </Typography>
                        </Box>

                        <Chip
                          size="small"
                          label={
                            room.occupancyRate === null
                              ? status.label
                              : `%${formatNumber(room.occupancyRate)}`
                          }
                          color={status.color}
                          variant="outlined"
                        />
                      </Stack>

                      <LinearProgress
                        variant="determinate"
                        value={occupancy}
                        sx={{
                          "& .MuiLinearProgress-bar": {
                            background: status.barColor,
                          },
                        }}
                      />
                    </Box>
                  );
                })}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Box sx={{ mt: 2.5 }}>
        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction={{
                xs: "column",
                sm: "row",
              }}
              justifyContent="space-between"
              alignItems={{
                xs: "stretch",
                sm: "center",
              }}
              spacing={2}
            >
              <Box>
                <Typography variant="h3">Bugünkü Finansal Özet</Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  Bugün kaydedilen giriş ve çıkışların toplam tutarı.
                </Typography>
              </Box>

              <Stack
                direction={{
                  xs: "column",
                  sm: "row",
                }}
                spacing={1.2}
              >
                <Paper
                  sx={{
                    px: 2,
                    py: 1.3,
                    minWidth: 170,
                    border: "1px solid",
                    borderColor: alpha("#16a36a", 0.16),
                    backgroundColor: alpha("#16a36a", 0.045),
                  }}
                >
                  <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                    Giriş tutarı
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.25,
                      color: "success.dark",
                      fontSize: 18,
                      fontWeight: 820,
                    }}
                  >
                    {formatMoney(dailySummary.entryTotal)} TL
                  </Typography>
                </Paper>

                <Paper
                  sx={{
                    px: 2,
                    py: 1.3,
                    minWidth: 170,
                    border: "1px solid",
                    borderColor: alpha("#df3c4f", 0.16),
                    backgroundColor: alpha("#df3c4f", 0.045),
                  }}
                >
                  <Typography sx={{ fontSize: 10.5, color: "text.secondary" }}>
                    Çıkış tutarı
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.25,
                      color: "error.dark",
                      fontSize: 18,
                      fontWeight: 820,
                    }}
                  >
                    {formatMoney(dailySummary.exitTotal)} TL
                  </Typography>
                </Paper>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}