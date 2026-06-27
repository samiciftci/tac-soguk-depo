import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataGrid } from "@mui/x-data-grid";

import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import FilterAltOffRoundedIcon from "@mui/icons-material/FilterAltOffRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ScaleRoundedIcon from "@mui/icons-material/ScaleRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";

import api from "../api/axios";

const emptySummary = {
  openReceiptCount: 0,
  remainingKg: 0,
  customerCount: 0,
  productCount: 0,
  roomCount: 0,
  totalsByUnit: [],
};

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

function calculateRemainingValue(stock) {
  const unit = stock.unit || stock.product?.unit || "";
  const unitPrice = Number(stock.unitPrice || 0);

  const amount =
    unit === "KG"
      ? Number(stock.remainingKg || 0)
      : Number(stock.remainingQuantity || 0);

  return amount * unitPrice;
}

function getStockStatus(stock) {
  const firstQuantity = Number(stock.quantity || 0);
  const remainingQuantity = Number(stock.remainingQuantity || 0);

  if (firstQuantity <= 0) {
    return {
      label: "Belirsiz",
      color: "default",
      rate: 0,
    };
  }

  const rate = (remainingQuantity / firstQuantity) * 100;

  if (rate <= 20) {
    return {
      label: "Az kaldı",
      color: "error",
      rate,
    };
  }

  if (rate <= 50) {
    return {
      label: "Kısmi",
      color: "warning",
      rate,
    };
  }

  return {
    label: "Yeterli",
    color: "success",
    rate,
  };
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
                fontSize: 11,
                fontWeight: 780,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {title}
            </Typography>

            {loading ? (
              <Box sx={{ mt: 1 }}>
                <CircularProgress size={25} />
              </Box>
            ) : (
              <Typography
                sx={{
                  mt: 0.8,
                  fontSize: 27,
                  fontWeight: 850,
                  letterSpacing: "-0.045em",
                  lineHeight: 1.15,
                }}
              >
                {value}
              </Typography>
            )}

            <Typography
              sx={{
                mt: 0.7,
                color: "text.secondary",
                fontSize: 11,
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

export default function StockPage() {
  const searchRef = useRef(null);

  const [stocks, setStocks] = useState([]);
  const [summary, setSummary] = useState(emptySummary);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [filters, setFilters] = useState({
    q: "",
    customerId: "",
    productId: "",
    roomId: "",
  });

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  useEffect(() => {
    loadFilterOptions();

    setTimeout(() => {
      searchRef.current?.focus();
    }, 100);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStocks();
    }, 250);

    return () => clearTimeout(timer);
  }, [
    filters.q,
    filters.customerId,
    filters.productId,
    filters.roomId,
  ]);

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
          "Filtre bilgileri getirilemedi",
        "error"
      );
    } finally {
      setLoadingOptions(false);
    }
  }

  async function loadStocks() {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (filters.q.trim()) {
        params.set("q", filters.q.trim());
      }

      if (filters.customerId) {
        params.set("customerId", filters.customerId);
      }

      if (filters.productId) {
        params.set("productId", filters.productId);
      }

      if (filters.roomId) {
        params.set("roomId", filters.roomId);
      }

      const queryString = params.toString();

      const response = await api.get(
        `/stocks/open${queryString ? `?${queryString}` : ""}`
      );

      setStocks(response.data.items || []);
      setSummary(response.data.summary || emptySummary);
    } catch (err) {
      setStocks([]);
      setSummary(emptySummary);

      showMessage(
        err.response?.data?.message ||
          "Stok durumu getirilemedi",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  function clearFilters() {
    setFilters({
      q: "",
      customerId: "",
      productId: "",
      roomId: "",
    });

    showMessage("Filtreler temizlendi.", "success");

    setTimeout(() => {
      searchRef.current?.focus();
    }, 100);
  }

  function updateFilter(field, value) {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  const activeFilterCount = useMemo(() => {
    return Object.values(filters).filter((value) =>
      String(value).trim()
    ).length;
  }, [filters]);

  const totalRemainingValue = useMemo(() => {
    return stocks.reduce(
      (total, stock) =>
        total + calculateRemainingValue(stock),
      0
    );
  }, [stocks]);

  const rows = useMemo(() => {
    return stocks.map((stock) => ({
      ...stock,
      remainingValue: calculateRemainingValue(stock),
    }));
  }, [stocks]);

  const columns = [
    {
      field: "receiptNo",
      headerName: "Giriş Fişi",
      minWidth: 120,
      flex: 0.55,
      renderCell: (params) => (
        <Chip
          size="small"
          icon={<ReceiptLongRoundedIcon />}
          label={`#${params.row.receiptNo}`}
          color="primary"
          variant="outlined"
          sx={{ fontWeight: 760 }}
        />
      ),
    },
    {
      field: "date",
      headerName: "Giriş Tarihi",
      minWidth: 175,
      flex: 0.85,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.8} alignItems="center">
          <CalendarMonthRoundedIcon
            sx={{
              fontSize: 17,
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
      minWidth: 210,
      flex: 1,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.1} alignItems="center">
          <Box
            sx={{
              width: 35,
              height: 35,
              flexShrink: 0,
              display: "grid",
              placeItems: "center",
              borderRadius: "11px",
              color: "primary.main",
              backgroundColor: alpha("#1769ff", 0.09),
            }}
          >
            <PeopleAltRoundedIcon sx={{ fontSize: 18 }} />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 12.5,
                fontWeight: 760,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {params.row.customer?.name || "—"}
            </Typography>

            <Typography
              sx={{
                mt: 0.15,
                color: "text.secondary",
                fontSize: 10.5,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {params.row.customer?.phone || "Telefon yok"}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "phone",
      headerName: "Telefon",
      minWidth: 145,
      flex: 0.7,
      sortable: false,
      renderCell: (params) =>
        params.row.customer?.phone ? (
          <Stack direction="row" spacing={0.7} alignItems="center">
            <PhoneRoundedIcon
              sx={{
                fontSize: 16,
                color: "text.disabled",
              }}
            />

            <Typography sx={{ fontSize: 12 }}>
              {params.row.customer.phone}
            </Typography>
          </Stack>
        ) : (
          <Typography color="text.secondary">—</Typography>
        ),
    },
    {
      field: "product",
      headerName: "Ürün",
      minWidth: 190,
      flex: 0.9,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.9} alignItems="center">
          <Inventory2RoundedIcon
            sx={{
              fontSize: 18,
              color: "#7357ff",
            }}
          />

          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: 720,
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
          icon={<AcUnitRoundedIcon />}
          label={params.row.room?.name || "Oda yok"}
          variant="outlined"
          color="info"
        />
      ),
    },
    {
      field: "quantity",
      headerName: "İlk Miktar",
      minWidth: 125,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => {
        const unit =
          params.row.unit || params.row.product?.unit || "";

        return (
          <Typography sx={{ fontSize: 12.5 }}>
            {formatNumber(params.row.quantity)} {unit}
          </Typography>
        );
      },
    },
    {
      field: "exitedQuantity",
      headerName: "Çıkan",
      minWidth: 120,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => {
        const unit =
          params.row.unit || params.row.product?.unit || "";

        return (
          <Typography
            sx={{
              fontSize: 12.5,
              color: "error.main",
            }}
          >
            {formatNumber(params.row.exitedQuantity)} {unit}
          </Typography>
        );
      },
    },
    {
      field: "remainingQuantity",
      headerName: "Kalan Miktar",
      minWidth: 175,
      flex: 0.85,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => {
        const unit =
          params.row.unit || params.row.product?.unit || "";

        const status = getStockStatus(params.row);

        return (
          <Stack
            direction="row"
            spacing={0.8}
            alignItems="center"
            justifyContent="flex-end"
            sx={{ width: "100%" }}
          >
            <Box sx={{ textAlign: "right" }}>
              <Typography
                sx={{
                  fontSize: 12.5,
                  fontWeight: 800,
                }}
              >
                {formatNumber(params.row.remainingQuantity)} {unit}
              </Typography>

              <Typography
                sx={{
                  mt: 0.1,
                  color: "text.secondary",
                  fontSize: 9.5,
                }}
              >
                İlk miktarın %{formatNumber(status.rate)}
              </Typography>
            </Box>

            <Chip
              size="small"
              label={status.label}
              color={status.color}
              variant="outlined"
              sx={{
                height: 24,
                fontSize: 9,
              }}
            />
          </Stack>
        );
      },
    },
    {
      field: "remainingKg",
      headerName: "Kalan KG",
      minWidth: 125,
      flex: 0.6,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 760,
            color: "primary.dark",
          }}
        >
          {formatNumber(params.row.remainingKg)} KG
        </Typography>
      ),
    },
    {
      field: "unitPrice",
      headerName: "Birim Fiyat",
      minWidth: 130,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5 }}>
          {formatMoney(params.row.unitPrice)} TL
        </Typography>
      ),
    },
    {
      field: "remainingValue",
      headerName: "Kalan Değer",
      minWidth: 155,
      flex: 0.75,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 820,
            color: "success.dark",
          }}
        >
          {formatMoney(params.row.remainingValue)} TL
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
            <WarehouseRoundedIcon />
          </Box>

          <Box>
            <Typography variant="h1">Stok Durumu</Typography>

            <Typography
              sx={{
                mt: 0.5,
                color: "text.secondary",
              }}
            >
              Henüz tamamen çıkışı yapılmamış açık stokları,
              kalan miktarları ve değerlerini inceleyin.
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1}>
          {activeFilterCount > 0 && (
            <Chip
              label={`${activeFilterCount} aktif filtre`}
              color="primary"
              variant="outlined"
            />
          )}

          <Tooltip title="Stokları yeniden getir">
            <span>
              <IconButton
                onClick={loadStocks}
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

      <Card sx={{ mb: 2.5 }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", md: "center" }}
            spacing={2}
            sx={{ mb: 2.2 }}
          >
            <Box>
              <Typography variant="h2">
                Stok Ara ve Filtrele
              </Typography>

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                }}
              >
                Arama ve filtre değişiklikleri otomatik uygulanır.
              </Typography>
            </Box>

            <Button
              type="button"
              variant="outlined"
              color="inherit"
              startIcon={<FilterAltOffRoundedIcon />}
              onClick={clearFilters}
              disabled={activeFilterCount === 0}
            >
              Filtreleri Temizle
            </Button>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, minmax(0, 1fr))",
                xl: "minmax(260px, 1.4fr) repeat(3, minmax(190px, 1fr))",
              },
              gap: 1.7,
            }}
          >
            <TextField
              inputRef={searchRef}
              fullWidth
              label="Genel Arama"
              placeholder="Fiş, müşteri, telefon, ürün veya oda..."
              value={filters.q}
              onChange={(event) =>
                updateFilter("q", event.target.value)
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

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
          </Box>
        </CardContent>
      </Card>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(5, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 2.5,
        }}
      >
        <SummaryCard
          title="Açık stok fişi"
          value={summary.openReceiptCount}
          subtitle="Tamamen çıkışı yapılmamış"
          icon={ReceiptLongRoundedIcon}
          color="#1769ff"
          loading={loading}
        />

        <SummaryCard
          title="Toplam kalan"
          value={`${formatNumber(summary.remainingKg)} KG`}
          subtitle="Depodaki net kilogram"
          icon={ScaleRoundedIcon}
          color="#16a36a"
          loading={loading}
        />

        <SummaryCard
          title="Müşteri"
          value={summary.customerCount}
          subtitle="Açık stoğu bulunan müşteri"
          icon={PeopleAltRoundedIcon}
          color="#7357ff"
          loading={loading}
        />

        <SummaryCard
          title="Ürün"
          value={summary.productCount}
          subtitle="Depoda bulunan ürün çeşidi"
          icon={Inventory2RoundedIcon}
          color="#e69519"
          loading={loading}
        />

        <SummaryCard
          title="Kullanılan oda"
          value={summary.roomCount}
          subtitle="Aktif stok bulunan depo odası"
          icon={AcUnitRoundedIcon}
          color="#058bd4"
          loading={loading}
        />
      </Box>

      {summary.totalsByUnit?.length > 0 && (
        <Card sx={{ mb: 2.5 }}>
          <CardContent sx={{ p: 2.5 }}>
            <Stack
              direction={{ xs: "column", md: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", md: "center" }}
              spacing={2}
            >
              <Box>
                <Typography variant="h2">
                  Birim Toplamları
                </Typography>

                <Typography
                  sx={{
                    mt: 0.4,
                    color: "text.secondary",
                  }}
                >
                  Açık stokların kendi ölçü birimlerindeki toplamı.
                </Typography>
              </Box>

              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                flexWrap="wrap"
              >
                {summary.totalsByUnit.map((item) => (
                  <Paper
                    key={item.unit}
                    sx={{
                      px: 1.8,
                      py: 1.1,
                      minWidth: 115,
                      border: "1px solid",
                      borderColor: alpha("#1769ff", 0.13),
                      backgroundColor: alpha("#1769ff", 0.045),
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 16,
                        fontWeight: 820,
                        color: "primary.dark",
                      }}
                    >
                      {formatNumber(item.quantity)}
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.15,
                        color: "text.secondary",
                        fontSize: 10.5,
                        fontWeight: 700,
                      }}
                    >
                      {item.unit}
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent sx={{ p: 2.5 }}>
          <Stack
            direction={{ xs: "column", lg: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", lg: "center" }}
            spacing={2}
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography variant="h2">
                Açık Stok Listesi
              </Typography>

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                }}
              >
                {loading
                  ? "Stok kayıtları getiriliyor..."
                  : `${stocks.length} açık stok kaydı gösteriliyor`}
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
            >
              <Paper
                sx={{
                  px: 2,
                  py: 1.1,
                  border: "1px solid",
                  borderColor: alpha("#16a36a", 0.16),
                  backgroundColor: alpha("#16a36a", 0.05),
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center">
                  <PaymentsRoundedIcon
                    sx={{
                      color: "success.main",
                      fontSize: 20,
                    }}
                  />

                  <Box>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 9.5,
                        fontWeight: 700,
                      }}
                    >
                      FİLTRELİ STOK DEĞERİ
                    </Typography>

                    <Typography
                      sx={{
                        color: "success.dark",
                        fontSize: 16,
                        fontWeight: 830,
                      }}
                    >
                      {formatMoney(totalRemainingValue)} TL
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              <Button
                variant="outlined"
                startIcon={<RefreshRoundedIcon />}
                onClick={loadStocks}
                disabled={loading}
              >
                Yenile
              </Button>
            </Stack>
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Box sx={{ height: 680, width: "100%" }}>
            <DataGrid
              rows={rows}
              columns={columns}
              loading={loading}
              disableRowSelectionOnClick
              rowHeight={72}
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
                  "Filtrelere uygun açık stok bulunamadı",
                noResultsOverlayLabel:
                  "Filtrelere uygun açık stok bulunamadı",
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