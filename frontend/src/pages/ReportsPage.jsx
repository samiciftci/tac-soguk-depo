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
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataGrid } from "@mui/x-data-grid";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";

import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import AssessmentRoundedIcon from "@mui/icons-material/AssessmentRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ScaleRoundedIcon from "@mui/icons-material/ScaleRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";

import api from "../api/axios";

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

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
  if (!value) return "—";

  return new Date(value).toLocaleString("tr-TR");
}

const today = new Date();

const firstDayOfMonth = new Date(
  today.getFullYear(),
  today.getMonth(),
  1
);

const defaultFilters = {
  from: formatDateInput(firstDayOfMonth),
  to: formatDateInput(today),
  type: "",
  customerId: "",
  productId: "",
  roomId: "",
  q: "",
};

const emptySummary = {
  transactionCount: 0,
  entryCount: 0,
  exitCount: 0,
  entryKg: 0,
  exitKg: 0,
  netKg: 0,
  entryTotal: 0,
  exitTotal: 0,
  entryTotalsByUnit: [],
  exitTotalsByUnit: [],
};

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
                  fontSize: 26,
                  fontWeight: 860,
                  lineHeight: 1.15,
                  letterSpacing: "-0.045em",
                }}
              >
                {value}
              </Typography>
            )}

            <Typography
              sx={{
                mt: 0.75,
                color: "text.secondary",
                fontSize: 10.5,
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 47,
              height: 47,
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

function UnitTotalsCard({
  title,
  subtitle,
  items,
  color,
  icon: Icon,
  emptyText,
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="flex-start"
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Box>
            <Typography variant="h3">{title}</Typography>

            <Typography
              sx={{
                mt: 0.4,
                color: "text.secondary",
                fontSize: 11.5,
              }}
            >
              {subtitle}
            </Typography>
          </Box>

          <Box
            sx={{
              width: 40,
              height: 40,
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
        </Stack>

        {items?.length > 0 ? (
          <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
            {items.map((item) => (
              <Paper
                key={item.unit}
                sx={{
                  minWidth: 115,
                  px: 1.7,
                  py: 1.2,
                  border: "1px solid",
                  borderColor: alpha(color, 0.15),
                  backgroundColor: alpha(color, 0.045),
                }}
              >
                <Typography
                  sx={{
                    color,
                    fontSize: 17,
                    fontWeight: 840,
                  }}
                >
                  {formatNumber(item.quantity)}
                </Typography>

                <Typography
                  sx={{
                    mt: 0.2,
                    color: "text.secondary",
                    fontSize: 10.5,
                    fontWeight: 720,
                  }}
                >
                  {item.unit}
                </Typography>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Alert severity="info">{emptyText}</Alert>
        )}
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState(emptySummary);

  const [filters, setFilters] = useState(defaultFilters);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  useEffect(() => {
    initializePage();
  }, []);

  async function initializePage() {
    await Promise.all([
      loadFilterOptions(),
      loadReport(defaultFilters),
    ]);
  }

  function showMessage(text, severity = "success") {
    setMessage({
      open: true,
      text,
      severity,
    });
  }

  async function loadFilterOptions() {
    try {
      setLoadingOptions(true);

      const [customersResponse, productsResponse, roomsResponse] =
        await Promise.all([
          api.get("/customers"),
          api.get("/products"),
          api.get("/rooms"),
        ]);

      setCustomers(customersResponse.data || []);
      setProducts(productsResponse.data || []);
      setRooms(roomsResponse.data || []);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Rapor filtreleri getirilemedi",
        "error"
      );
    } finally {
      setLoadingOptions(false);
    }
  }

  async function loadReport(reportFilters = filters) {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (reportFilters.from) {
        params.set("from", reportFilters.from);
      }

      if (reportFilters.to) {
        params.set("to", reportFilters.to);
      }

      if (reportFilters.type) {
        params.set("type", reportFilters.type);
      }

      if (reportFilters.customerId) {
        params.set("customerId", reportFilters.customerId);
      }

      if (reportFilters.productId) {
        params.set("productId", reportFilters.productId);
      }

      if (reportFilters.roomId) {
        params.set("roomId", reportFilters.roomId);
      }

      if (reportFilters.q.trim()) {
        params.set("q", reportFilters.q.trim());
      }

      const queryString = params.toString();

      const response = await api.get(
        `/reports/transactions${
          queryString ? `?${queryString}` : ""
        }`
      );

      setTransactions(response.data.transactions || []);
      setSummary(response.data.summary || emptySummary);
    } catch (err) {
      setTransactions([]);
      setSummary(emptySummary);

      showMessage(
        err.response?.data?.message ||
          "Rapor oluşturulamadı",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  function updateFilter(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function clearFilters() {
    const clearedFilters = {
      from: "",
      to: "",
      type: "",
      customerId: "",
      productId: "",
      roomId: "",
      q: "",
    };

    setFilters(clearedFilters);
    await loadReport(clearedFilters);

    showMessage("Filtreler temizlendi.");
  }

  async function applyDateRange(range) {
    const now = new Date();
    let fromDate = new Date(now);
    let toDate = new Date(now);

    if (range === "today") {
      fromDate = new Date(now);
    }

    if (range === "week") {
      fromDate.setDate(now.getDate() - 6);
    }

    if (range === "month") {
      fromDate = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      );
    }

    const nextFilters = {
      ...filters,
      from: formatDateInput(fromDate),
      to: formatDateInput(toDate),
    };

    setFilters(nextFilters);
    await loadReport(nextFilters);
  }

  const activeFilterCount = useMemo(() => {
    return Object.entries(filters).filter(([key, value]) => {
      if (key === "from" || key === "to") {
        return Boolean(value);
      }

      return String(value).trim().length > 0;
    }).length;
  }, [filters]);

  const chartData = useMemo(() => {
    const grouped = new Map();

    for (const transaction of transactions) {
      const date = new Date(transaction.date);

      if (Number.isNaN(date.getTime())) continue;

      const dateKey = formatDateInput(date);

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, {
          date: dateKey,
          label: date.toLocaleDateString("tr-TR", {
            day: "2-digit",
            month: "short",
          }),
          entryKg: 0,
          exitKg: 0,
        });
      }

      const item = grouped.get(dateKey);

      if (transaction.type === "ENTRY") {
        item.entryKg += Number(transaction.netKg || 0);
      } else {
        item.exitKg += Number(transaction.netKg || 0);
      }
    }

    return Array.from(grouped.values())
      .sort((first, second) =>
        first.date.localeCompare(second.date)
      )
      .slice(-31);
  }, [transactions]);

  const rows = useMemo(() => transactions, [transactions]);

  const columns = [
    {
      field: "type",
      headerName: "Tür",
      minWidth: 105,
      flex: 0.5,
      renderCell: (params) => (
        <Chip
          size="small"
          label={params.row.type === "ENTRY" ? "Giriş" : "Çıkış"}
          color={params.row.type === "ENTRY" ? "success" : "error"}
          variant="outlined"
          icon={
            params.row.type === "ENTRY" ? (
              <MoveToInboxRoundedIcon />
            ) : (
              <OutboxRoundedIcon />
            )
          }
        />
      ),
    },
    {
      field: "receiptNo",
      headerName: "Fiş No",
      minWidth: 105,
      flex: 0.5,
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5, fontWeight: 800 }}>
          #{params.row.receiptNo}
        </Typography>
      ),
    },
    {
      field: "sourceReceiptNo",
      headerName: "Kaynak Fiş",
      minWidth: 115,
      flex: 0.55,
      renderCell: (params) =>
        params.row.sourceReceiptNo ? (
          <Chip
            size="small"
            label={`#${params.row.sourceReceiptNo}`}
            variant="outlined"
          />
        ) : (
          <Typography color="text.secondary">—</Typography>
        ),
    },
    {
      field: "date",
      headerName: "Tarih",
      minWidth: 175,
      flex: 0.85,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.7} alignItems="center">
          <CalendarMonthRoundedIcon
            sx={{
              fontSize: 16,
              color: "text.disabled",
            }}
          />

          <Typography sx={{ fontSize: 12 }}>
            {formatDate(params.row.date)}
          </Typography>
        </Stack>
      ),
    },
    {
      field: "customer",
      headerName: "Müşteri",
      minWidth: 190,
      flex: 0.95,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.8} alignItems="center">
          <PeopleAltRoundedIcon
            sx={{
              fontSize: 17,
              color: "primary.main",
            }}
          />

          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 700,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {params.row.customer?.name || "—"}
          </Typography>
        </Stack>
      ),
    },
    {
      field: "product",
      headerName: "Ürün",
      minWidth: 180,
      flex: 0.9,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.8} alignItems="center">
          <Inventory2RoundedIcon
            sx={{
              fontSize: 17,
              color: "#7357ff",
            }}
          />

          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 700,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {params.row.product?.name || "—"}
          </Typography>
        </Stack>
      ),
    },
    {
      field: "room",
      headerName: "Depo/Oda",
      minWidth: 145,
      flex: 0.7,
      sortable: false,
      renderCell: (params) => (
        <Chip
          size="small"
          label={params.row.room?.name || "Oda yok"}
          icon={<AcUnitRoundedIcon />}
          color="info"
          variant="outlined"
        />
      ),
    },
    {
      field: "quantity",
      headerName: "Miktar",
      minWidth: 125,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5, fontWeight: 740 }}>
          {formatNumber(params.row.quantity)}{" "}
          {params.row.unit || params.row.product?.unit || ""}
        </Typography>
      ),
    },
    {
      field: "netKg",
      headerName: "Net KG",
      minWidth: 115,
      flex: 0.55,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 780,
            color:
              params.row.type === "ENTRY"
                ? "success.dark"
                : "error.dark",
          }}
        >
          {formatNumber(params.row.netKg)} KG
        </Typography>
      ),
    },
    {
      field: "unitPrice",
      headerName: "Birim Fiyat",
      minWidth: 125,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5 }}>
          {formatMoney(params.row.unitPrice)} TL
        </Typography>
      ),
    },
    {
      field: "totalPrice",
      headerName: "Toplam",
      minWidth: 145,
      flex: 0.7,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 820,
            color: "text.primary",
          }}
        >
          {formatMoney(params.row.totalPrice)} TL
        </Typography>
      ),
    },
    {
      field: "description",
      headerName: "Açıklama",
      minWidth: 220,
      flex: 1.1,
      renderCell: (params) => (
        <Typography
          title={params.row.description || ""}
          sx={{
            color: "text.secondary",
            fontSize: 12,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {params.row.description || "—"}
        </Typography>
      ),
    },
  ];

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
                "linear-gradient(135deg, #1769ff 0%, #7357ff 100%)",
              boxShadow:
                "0 12px 28px rgba(45,91,225,0.25)",
            }}
          >
            <AssessmentRoundedIcon />
          </Box>

          <Box>
            <Typography variant="h1">Raporlar</Typography>

            <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
              Giriş ve çıkış hareketlerini ayrıntılı olarak inceleyin.
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={`${activeFilterCount} filtre`}
            color="primary"
            variant="outlined"
          />

          <Button
            variant="outlined"
            startIcon={<RefreshRoundedIcon />}
            disabled={loading}
            onClick={() => loadReport()}
          >
            Yenile
          </Button>
        </Stack>
      </Stack>

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", lg: "center" }}
            spacing={2}
            sx={{ mb: 2.2 }}
          >
            <Box>
              <Typography variant="h2">Rapor Filtreleri</Typography>

              <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                Filtreleri seçip raporu yeniden oluşturun.
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={0.8}
              useFlexGap
              flexWrap="wrap"
            >
              <Button
                size="small"
                variant="outlined"
                onClick={() => applyDateRange("today")}
              >
                Bugün
              </Button>

              <Button
                size="small"
                variant="outlined"
                onClick={() => applyDateRange("week")}
              >
                Son 7 Gün
              </Button>

              <Button
                size="small"
                variant="outlined"
                onClick={() => applyDateRange("month")}
              >
                Bu Ay
              </Button>

              <Button
                size="small"
                color="inherit"
                variant="outlined"
                startIcon={<FilterAltOffRoundedIcon />}
                onClick={clearFilters}
                disabled={loading}
              >
                Temizle
              </Button>
            </Stack>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 1fr))",
                xl: "repeat(4, minmax(0, 1fr))",
              },
              gap: 1.7,
            }}
          >
            <TextField
              type="date"
              fullWidth
              label="Başlangıç Tarihi"
              value={filters.from}
              onChange={(event) =>
                updateFilter("from", event.target.value)
              }
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarMonthRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              type="date"
              fullWidth
              label="Bitiş Tarihi"
              value={filters.to}
              onChange={(event) =>
                updateFilter("to", event.target.value)
              }
              InputLabelProps={{
                shrink: true,
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CalendarMonthRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              fullWidth
              label="Hareket Türü"
              value={filters.type}
              onChange={(event) =>
                updateFilter("type", event.target.value)
              }
            >
              <MenuItem value="">Tüm hareketler</MenuItem>
              <MenuItem value="ENTRY">Mal girişleri</MenuItem>
              <MenuItem value="EXIT">Mal çıkışları</MenuItem>
            </TextField>

            <TextField
              select
              fullWidth
              label="Müşteri"
              value={filters.customerId}
              disabled={loadingOptions}
              onChange={(event) =>
                updateFilter("customerId", event.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PeopleAltRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="">Tüm müşteriler</MenuItem>

              {customers.map((customer) => (
                <MenuItem key={customer.id} value={customer.id}>
                  {customer.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Ürün"
              value={filters.productId}
              disabled={loadingOptions}
              onChange={(event) =>
                updateFilter("productId", event.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Inventory2RoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="">Tüm ürünler</MenuItem>

              {products.map((product) => (
                <MenuItem key={product.id} value={product.id}>
                  {product.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              label="Depo/Oda"
              value={filters.roomId}
              disabled={loadingOptions}
              onChange={(event) =>
                updateFilter("roomId", event.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AcUnitRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="">Tüm odalar</MenuItem>

              {rooms.map((room) => (
                <MenuItem key={room.id} value={room.id}>
                  {room.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              label="Genel Arama"
              placeholder="Fiş, müşteri, ürün veya plaka..."
              value={filters.q}
              onChange={(event) =>
                updateFilter("q", event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  loadReport();
                }
              }}
              sx={{
                gridColumn: {
                  xs: "auto",
                  xl: "span 2",
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="flex-end"
            spacing={1}
            sx={{ mt: 2 }}
          >
            <Button
              variant="contained"
              startIcon={
                loading ? (
                  <CircularProgress size={17} color="inherit" />
                ) : (
                  <AssessmentRoundedIcon />
                )
              }
              disabled={loading}
              onClick={() => loadReport()}
            >
              {loading ? "Rapor Hazırlanıyor..." : "Raporu Getir"}
            </Button>
          </Stack>
        </CardContent>
      </Card>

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
          title="Toplam hareket"
          value={summary.transactionCount}
          subtitle="Filtreye uyan tüm fişler"
          icon={ReceiptLongRoundedIcon}
          color="#1769ff"
          loading={loading}
        />

        <SummaryCard
          title="Giriş sayısı"
          value={summary.entryCount}
          subtitle="Mal girişi hareketleri"
          icon={MoveToInboxRoundedIcon}
          color="#16a36a"
          loading={loading}
        />

        <SummaryCard
          title="Çıkış sayısı"
          value={summary.exitCount}
          subtitle="Mal çıkışı hareketleri"
          icon={OutboxRoundedIcon}
          color="#df3c4f"
          loading={loading}
        />

        <SummaryCard
          title="Net stok değişimi"
          value={`${formatNumber(summary.netKg)} KG`}
          subtitle="Giren KG eksi çıkan KG"
          icon={TrendingUpRoundedIcon}
          color={Number(summary.netKg || 0) >= 0 ? "#7357ff" : "#df3c4f"}
          loading={loading}
        />

        <SummaryCard
          title="Giren KG"
          value={`${formatNumber(summary.entryKg)} KG`}
          subtitle="Toplam mal girişi"
          icon={ScaleRoundedIcon}
          color="#16a36a"
          loading={loading}
        />

        <SummaryCard
          title="Çıkan KG"
          value={`${formatNumber(summary.exitKg)} KG`}
          subtitle="Toplam mal çıkışı"
          icon={ScaleRoundedIcon}
          color="#df3c4f"
          loading={loading}
        />

        <SummaryCard
          title="Giriş tutarı"
          value={`${formatMoney(summary.entryTotal)} TL`}
          subtitle="Giriş hareketlerinin değeri"
          icon={PaymentsRoundedIcon}
          color="#058bd4"
          loading={loading}
        />

        <SummaryCard
          title="Çıkış tutarı"
          value={`${formatMoney(summary.exitTotal)} TL`}
          subtitle="Çıkış hareketlerinin değeri"
          icon={PaymentsRoundedIcon}
          color="#e69519"
          loading={loading}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "minmax(0, 1.5fr) minmax(360px, 0.75fr)",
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
              spacing={2}
              sx={{ mb: 2 }}
            >
              <Box>
                <Typography variant="h2">
                  Günlük Giriş ve Çıkış Grafiği
                </Typography>

                <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                  Filtrelenen dönemdeki günlük kilogram hareketleri.
                </Typography>
              </Box>

              <Chip
                size="small"
                label={
                  chartData.length > 0
                    ? `${chartData.length} gün`
                    : "Veri yok"
                }
                variant="outlined"
                color="primary"
              />
            </Stack>

            {chartData.length === 0 && !loading ? (
              <Alert severity="info">
                Grafik oluşturmak için hareket kaydı bulunamadı.
              </Alert>
            ) : (
              <Box sx={{ width: "100%", height: 340 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 15,
                      left: -10,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="reportEntryGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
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

                      <linearGradient
                        id="reportExitGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#df3c4f"
                          stopOpacity={0.26}
                        />
                        <stop
                          offset="95%"
                          stopColor="#df3c4f"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="#e7ecf3"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="label"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#7a8498",
                        fontSize: 10,
                      }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#7a8498",
                        fontSize: 10,
                      }}
                    />

                    <RechartsTooltip
                      formatter={(value, name) => [
                        `${formatNumber(value)} KG`,
                        name,
                      ]}
                    />

                    <Legend />

                    <Area
                      type="monotone"
                      dataKey="entryKg"
                      name="Giriş"
                      stroke="#16a36a"
                      strokeWidth={3}
                      fill="url(#reportEntryGradient)"
                    />

                    <Area
                      type="monotone"
                      dataKey="exitKg"
                      name="Çıkış"
                      stroke="#df3c4f"
                      strokeWidth={3}
                      fill="url(#reportExitGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent sx={{ p: 2.5 }}>
            <Typography variant="h2">Finansal Karşılaştırma</Typography>

            <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
              Giriş ve çıkış hareketlerinin toplam parasal değeri.
            </Typography>

            <Stack spacing={1.5} sx={{ mt: 2.5 }}>
              <Paper
                sx={{
                  p: 2,
                  border: "1px solid",
                  borderColor: alpha("#16a36a", 0.15),
                  backgroundColor: alpha("#16a36a", 0.05),
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 10.5,
                        fontWeight: 700,
                      }}
                    >
                      TOPLAM GİRİŞ
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.4,
                        color: "success.dark",
                        fontSize: 23,
                        fontWeight: 850,
                      }}
                    >
                      {formatMoney(summary.entryTotal)} TL
                    </Typography>
                  </Box>

                  <MoveToInboxRoundedIcon
                    sx={{
                      color: "success.main",
                      fontSize: 33,
                    }}
                  />
                </Stack>
              </Paper>

              <Paper
                sx={{
                  p: 2,
                  border: "1px solid",
                  borderColor: alpha("#df3c4f", 0.15),
                  backgroundColor: alpha("#df3c4f", 0.045),
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                >
                  <Box>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 10.5,
                        fontWeight: 700,
                      }}
                    >
                      TOPLAM ÇIKIŞ
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.4,
                        color: "error.dark",
                        fontSize: 23,
                        fontWeight: 850,
                      }}
                    >
                      {formatMoney(summary.exitTotal)} TL
                    </Typography>
                  </Box>

                  <OutboxRoundedIcon
                    sx={{
                      color: "error.main",
                      fontSize: 33,
                    }}
                  />
                </Stack>
              </Paper>

              <Divider />

              <Stack
                direction="row"
                justifyContent="space-between"
                spacing={2}
              >
                <Typography color="text.secondary">
                  Tutar farkı
                </Typography>

                <Typography
                  sx={{
                    fontWeight: 820,
                    color:
                      Number(summary.entryTotal || 0) -
                        Number(summary.exitTotal || 0) >=
                      0
                        ? "success.dark"
                        : "error.dark",
                  }}
                >
                  {formatMoney(
                    Number(summary.entryTotal || 0) -
                      Number(summary.exitTotal || 0)
                  )}{" "}
                  TL
                </Typography>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 2.5,
        }}
      >
        <UnitTotalsCard
          title="Giriş Birim Toplamları"
          subtitle="Girişlerin kendi ölçü birimlerindeki toplamı."
          items={summary.entryTotalsByUnit}
          color="#16a36a"
          icon={MoveToInboxRoundedIcon}
          emptyText="Filtreye uygun giriş kaydı bulunmuyor."
        />

        <UnitTotalsCard
          title="Çıkış Birim Toplamları"
          subtitle="Çıkışların kendi ölçü birimlerindeki toplamı."
          items={summary.exitTotalsByUnit}
          color="#df3c4f"
          icon={OutboxRoundedIcon}
          emptyText="Filtreye uygun çıkış kaydı bulunmuyor."
        />
      </Box>

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography variant="h2">Stok Hareketleri</Typography>

              <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                {loading
                  ? "Rapor hazırlanıyor..."
                  : `${transactions.length} hareket gösteriliyor`}
              </Typography>
            </Box>

            <Chip
              icon={<ReceiptLongRoundedIcon />}
              label={`${summary.transactionCount} toplam fiş`}
              variant="outlined"
              color="primary"
            />
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{ height: 680, width: "100%" }}>
            <DataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              disableRowSelectionOnClick
              rowHeight={66}
              columnHeaderHeight={55}
              pageSizeOptions={[10, 25, 50, 100]}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 10,
                    page: 0,
                  },
                },
              }}
              localeText={{
                noRowsLabel:
                  "Filtrelere uygun hareket bulunamadı",
                noResultsOverlayLabel:
                  "Filtrelere uygun hareket bulunamadı",
                footerRowSelected: (count) =>
                  `${count.toLocaleString("tr-TR")} satır seçildi`,
                footerTotalRows: "Toplam satır:",
                MuiTablePagination: {
                  labelRowsPerPage: "Sayfa başına:",
                  labelDisplayedRows: ({
                    from,
                    to,
                    count,
                  }) => `${from}-${to} / ${count}`,
                },
              }}
              sx={{
                "& .MuiDataGrid-cell": {
                  display: "flex",
                  alignItems: "center",
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Snackbar
        open={message.open}
        autoHideDuration={4500}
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