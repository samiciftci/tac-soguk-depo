import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  InputAdornment,
  LinearProgress,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";

import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import FindInPageRoundedIcon from "@mui/icons-material/FindInPageRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import NumbersRoundedIcon from "@mui/icons-material/NumbersRounded";
import OutboxRoundedIcon from "@mui/icons-material/OutboxRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import ScaleRoundedIcon from "@mui/icons-material/ScaleRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import api from "../api/axios";

function getCurrentLocalDateTime() {
  const now = new Date();
  const timezoneOffset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - timezoneOffset)
    .toISOString()
    .slice(0, 16);
}

function formatDate(dateValue) {
  if (!dateValue) return "—";

  return new Date(dateValue).toLocaleString("tr-TR");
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

function ShortcutChip({ label }) {
  return (
    <Chip
      size="small"
      label={label}
      variant="outlined"
      sx={{
        height: 27,
        fontSize: 10.5,
        color: "text.secondary",
        borderColor: "divider",
        backgroundColor: "rgba(255,255,255,0.75)",
      }}
    />
  );
}

function CustomerSuggestion({
  customer,
  selected,
  onSelect,
}) {
  return (
    <Box
      onMouseDown={(event) => {
        event.preventDefault();
        onSelect();
      }}
      sx={{
        px: 1.6,
        py: 1.25,
        cursor: "pointer",
        borderBottom: "1px solid",
        borderColor: "divider",
        backgroundColor: selected
          ? alpha("#1769ff", 0.09)
          : "#ffffff",
        "&:last-child": {
          borderBottom: 0,
        },
        "&:hover": {
          backgroundColor: alpha("#1769ff", 0.065),
        },
      }}
    >
      <Stack direction="row" spacing={1.2} alignItems="center">
        <Box
          sx={{
            width: 35,
            height: 35,
            flexShrink: 0,
            display: "grid",
            placeItems: "center",
            borderRadius: "10px",
            color: selected ? "primary.main" : "text.secondary",
            backgroundColor: selected
              ? alpha("#1769ff", 0.1)
              : "#f3f6fa",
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
            {customer.name}
          </Typography>

          <Typography
            sx={{
              mt: 0.2,
              color: "text.secondary",
              fontSize: 10.5,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {customer.phone || "Telefon yok"} —{" "}
            {customer.address || "Adres yok"}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

function InformationBox({ label, value, color }) {
  return (
    <Paper
      sx={{
        p: 1.6,
        border: "1px solid",
        borderColor: color ? alpha(color, 0.15) : "divider",
        backgroundColor: color
          ? alpha(color, 0.045)
          : "#fbfcfe",
      }}
    >
      <Typography
        sx={{
          color: "text.secondary",
          fontSize: 10.5,
          fontWeight: 680,
          letterSpacing: "0.035em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </Typography>

      <Typography
        sx={{
          mt: 0.45,
          color: color || "text.primary",
          fontSize: 14,
          fontWeight: 780,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
        title={String(value || "")}
      >
        {value || "—"}
      </Typography>
    </Paper>
  );
}

export default function StockExitPage() {
  const formRef = useRef(null);
  const entryReceiptRef = useRef(null);
  const exitReceiptRef = useRef(null);
  const dateRef = useRef(null);
  const customerRef = useRef(null);
  const stockListRef = useRef(null);
  const quantityRef = useRef(null);
  const saveButtonRef = useRef(null);

  const [entryReceiptNo, setEntryReceiptNo] = useState("");
  const [exitReceiptNo, setExitReceiptNo] = useState("");
  const [date, setDate] = useState(getCurrentLocalDateTime());

  const [entry, setEntry] = useState(null);

  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [customerIndex, setCustomerIndex] = useState(0);

  const [openStocks, setOpenStocks] = useState([]);
  const [stockIndex, setStockIndex] = useState(0);
  const [loadingStocks, setLoadingStocks] = useState(false);

  const [exitQuantity, setExitQuantity] = useState("");
  const [exitKg, setExitKg] = useState("");
  const [description, setDescription] = useState("");

  const [receiptStatus, setReceiptStatus] = useState("");
  const [receiptInfo, setReceiptInfo] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [findingReceipt, setFindingReceipt] = useState(false);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  const unit = entry?.unit || entry?.product?.unit || "";

  const remainingQuantity =
    entry?.remainingQuantity !== undefined
      ? Number(entry.remainingQuantity || 0)
      : Number(entry?.quantity || 0);

  const remainingKg =
    entry?.remainingKg !== undefined
      ? Number(entry.remainingKg || 0)
      : Number(entry?.netKg || 0);

  const calculatedExitKg =
    unit === "KG"
      ? Number(exitQuantity || 0)
      : Number(exitKg || 0);

  const totalBase =
    unit === "KG"
      ? calculatedExitKg
      : Number(exitQuantity || 0);

  const totalPrice =
    totalBase * Number(entry?.unitPrice || 0);

  const exitUsageRate =
    remainingQuantity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (Number(exitQuantity || 0) / remainingQuantity) * 100
          )
        )
      : 0;

  const quantityExceeded =
    Number(exitQuantity || 0) > remainingQuantity;

  function showMessage(text, severity = "success") {
    setMessage({
      open: true,
      text,
      severity,
    });
  }

  useEffect(() => {
    async function initializePage() {
      try {
        setInitializing(true);

        const response = await api.get("/next-receipt-no");
        setExitReceiptNo(response.data.receiptNo);

        setTimeout(() => {
          entryReceiptRef.current?.focus();
        }, 100);
      } catch (err) {
        showMessage(
          err.response?.data?.message ||
            "Mal çıkışı ekranı hazırlanamadı",
          "error"
        );
      } finally {
        setInitializing(false);
      }
    }

    initializePage();
  }, []);

  useEffect(() => {
    function handleKeyboardShortcut(event) {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter"
      ) {
        event.preventDefault();
        formRef.current?.requestSubmit();
      }

      if (event.key === "F2") {
        event.preventDefault();

        setEntryReceiptNo("");
        setEntry(null);

        setTimeout(() => {
          entryReceiptRef.current?.focus();
        }, 0);
      }

      if (event.key === "F4") {
        event.preventDefault();

        exitReceiptRef.current?.focus();
        exitReceiptRef.current?.select();
      }
    }

    window.addEventListener("keydown", handleKeyboardShortcut);

    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcut);
    };
  }, []);

  useEffect(() => {
    const receiptNo = Number(exitReceiptNo);

    setReceiptInfo(null);

    if (!Number.isInteger(receiptNo) || receiptNo <= 0) {
      setReceiptStatus("");
      return;
    }

    setReceiptStatus("checking");

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const response = await api.get(
          `/check-receipt-no/${receiptNo}`
        );

        if (cancelled) return;

        if (response.data.available) {
          setReceiptStatus("available");
          setReceiptInfo(null);
        } else {
          setReceiptStatus("used");
          setReceiptInfo(response.data.transaction);
        }
      } catch {
        if (!cancelled) {
          setReceiptStatus("");
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [exitReceiptNo]);

  useEffect(() => {
    const query = customerSearch.trim();

    if (selectedCustomer || query.length < 1) {
      setCustomers([]);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const response = await api.get(
          `/customers/search?q=${encodeURIComponent(query)}`
        );

        if (!cancelled) {
          setCustomers(response.data || []);
          setCustomerIndex(0);
        }
      } catch {
        if (!cancelled) {
          setCustomers([]);
        }
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [customerSearch, selectedCustomer]);

  async function refreshNextReceiptNo() {
    const response = await api.get("/next-receipt-no");

    setExitReceiptNo(response.data.receiptNo);
    setReceiptStatus("");
    setReceiptInfo(null);
  }

  async function findReceipt() {
    const receiptNo = Number(entryReceiptNo);

    if (!Number.isInteger(receiptNo) || receiptNo <= 0) {
      entryReceiptRef.current?.focus();
      showMessage(
        "Geçerli bir giriş fiş numarası girin",
        "warning"
      );
      return;
    }

    try {
      setFindingReceipt(true);

      const response = await api.get(
        `/stock-transactions/receipt/${receiptNo}`
      );

      if (response.data.type !== "ENTRY") {
        setEntry(null);
        showMessage(
          "Girilen numara bir mal giriş fişine ait değil",
          "warning"
        );
        return;
      }

      const availableQuantity = Number(
        response.data.remainingQuantity ??
          response.data.quantity ??
          0
      );

      const availableKg = Number(
        response.data.remainingKg ??
          response.data.netKg ??
          0
      );

      if (availableQuantity <= 0 && availableKg <= 0) {
        setEntry(null);

        showMessage(
          "Bu giriş fişinde çıkartılabilecek stok kalmamış",
          "warning"
        );

        return;
      }

      selectEntry(response.data);
    } catch (err) {
      setEntry(null);

      showMessage(
        err.response?.data?.message ||
          "Giriş fişi bulunamadı",
        "error"
      );
    } finally {
      setFindingReceipt(false);
    }
  }

  async function loadCustomerOpenStocks(customer) {
    try {
      setLoadingStocks(true);
      setSelectedCustomer(customer);
      setCustomerSearch(customer.name);
      setCustomers([]);
      setCustomerIndex(0);
      setEntry(null);

      const response = await api.get(
        `/customer-open-stocks/${customer.id}`
      );

      setOpenStocks(response.data || []);
      setStockIndex(0);

      if ((response.data || []).length === 0) {
        showMessage(
          "Bu müşterinin depoda açık stok kaydı bulunamadı",
          "warning"
        );

        setTimeout(() => {
          customerRef.current?.focus();
          customerRef.current?.select();
        }, 0);

        return;
      }

      setTimeout(() => {
        stockListRef.current?.focus();
      }, 100);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Müşterinin açık stokları getirilemedi",
        "error"
      );
    } finally {
      setLoadingStocks(false);
    }
  }

  function selectEntry(stock) {
    const availableQuantity = Number(
      stock.remainingQuantity ??
        stock.quantity ??
        0
    );

    const availableKg = Number(
      stock.remainingKg ??
        stock.netKg ??
        0
    );

    if (availableQuantity <= 0 && availableKg <= 0) {
      showMessage(
        "Bu giriş fişinde çıkartılabilecek stok kalmamış",
        "warning"
      );
      return;
    }

    setEntry(stock);
    setEntryReceiptNo(String(stock.receiptNo));
    setSelectedCustomer(stock.customer || null);

    if (stock.customer?.name) {
      setCustomerSearch(stock.customer.name);
    }

    setCustomers([]);
    setExitQuantity("");
    setExitKg("");
    setDescription("");

    setTimeout(() => {
      quantityRef.current?.focus();
    }, 100);
  }

  function handleCustomerKeyDown(event) {
    if (
      event.key === "ArrowDown" &&
      customers.length > 0
    ) {
      event.preventDefault();

      setCustomerIndex((previous) =>
        previous >= customers.length - 1
          ? 0
          : previous + 1
      );
    }

    if (
      event.key === "ArrowUp" &&
      customers.length > 0
    ) {
      event.preventDefault();

      setCustomerIndex((previous) =>
        previous <= 0
          ? customers.length - 1
          : previous - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (customers.length > 0) {
        loadCustomerOpenStocks(customers[customerIndex]);
      }
    }

    if (event.key === "Escape") {
      setCustomers([]);
    }
  }

  function handleOpenStocksKeyDown(event) {
    if (openStocks.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setStockIndex((previous) =>
        previous >= openStocks.length - 1
          ? 0
          : previous + 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setStockIndex((previous) =>
        previous <= 0
          ? openStocks.length - 1
          : previous - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();
      selectEntry(openStocks[stockIndex]);
    }

    if (event.key === "Escape") {
      setOpenStocks([]);

      setTimeout(() => {
        customerRef.current?.focus();
      }, 0);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const receiptNo = Number(exitReceiptNo);
    const quantity = Number(exitQuantity || 0);

    const kg =
      unit === "KG"
        ? quantity
        : Number(exitKg || 0);

    if (!Number.isInteger(receiptNo) || receiptNo <= 0) {
      exitReceiptRef.current?.focus();
      showMessage(
        "Geçerli bir çıkış fiş numarası girin",
        "warning"
      );
      return;
    }

    if (!date) {
      dateRef.current?.focus();
      showMessage("Tarih ve saat zorunlu", "warning");
      return;
    }

    if (!entry) {
      entryReceiptRef.current?.focus();
      showMessage(
        "Önce giriş fişi veya açık stok seçin",
        "warning"
      );
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      quantityRef.current?.focus();
      showMessage(
        "Çıkacak miktar sıfırdan büyük olmalı",
        "warning"
      );
      return;
    }

    if (quantity > remainingQuantity) {
      quantityRef.current?.focus();

      showMessage(
        `Çıkacak miktar kalan miktardan büyük olamaz. Kalan: ${formatNumber(
          remainingQuantity
        )} ${unit}`,
        "error"
      );

      return;
    }

    if (unit === "KG") {
      if (kg <= 0) {
        quantityRef.current?.focus();

        showMessage(
          "Çıkacak KG sıfırdan büyük olmalı",
          "warning"
        );

        return;
      }

      if (kg > remainingKg) {
        quantityRef.current?.focus();

        showMessage(
          `Çıkacak KG kalan KG'den büyük olamaz. Kalan: ${formatNumber(
            remainingKg
          )} KG`,
          "error"
        );

        return;
      }
    }

    if (
      unit !== "KG" &&
      kg > 0 &&
      kg > remainingKg
    ) {
      showMessage(
        `Çıkacak KG kalan KG'den büyük olamaz. Kalan: ${formatNumber(
          remainingKg
        )} KG`,
        "error"
      );

      return;
    }

    const selectedDate = new Date(date);

    if (Number.isNaN(selectedDate.getTime())) {
      dateRef.current?.focus();
      showMessage(
        "Geçerli bir tarih ve saat seçin",
        "warning"
      );
      return;
    }

    try {
      setSaving(true);

      const receiptCheck = await api.get(
        `/check-receipt-no/${receiptNo}`
      );

      if (!receiptCheck.data.available) {
        setReceiptStatus("used");
        setReceiptInfo(receiptCheck.data.transaction);

        exitReceiptRef.current?.focus();
        exitReceiptRef.current?.select();

        showMessage(
          "Bu çıkış fiş numarası daha önce kullanılmış",
          "error"
        );

        return;
      }

      await api.post("/stock-transactions", {
        type: "EXIT",
        receiptNo,
        date: selectedDate.toISOString(),
        sourceReceiptNo: Number(entry.receiptNo),
        customerId: entry.customerId,
        productId: entry.productId,
        roomId: entry.roomId || null,
        plate: entry.plate || null,
        caseType: entry.caseType || null,
        quantity,
        unit,
        netKg: kg,
        unitPrice: Number(entry.unitPrice || 0),
        totalPrice,
        description:
          description.trim() ||
          `Çıkış yapılan giriş fişi: ${entry.receiptNo}`,
      });

      await refreshNextReceiptNo();

      showMessage(
        `${receiptNo} numaralı mal çıkışı kaydedildi.`,
        "success"
      );

      setEntryReceiptNo("");
      setEntry(null);

      setCustomerSearch("");
      setSelectedCustomer(null);
      setCustomers([]);
      setCustomerIndex(0);

      setOpenStocks([]);
      setStockIndex(0);

      setExitQuantity("");
      setExitKg("");
      setDescription("");
      setShowDetails(false);

      setTimeout(() => {
        entryReceiptRef.current?.focus();
      }, 100);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Mal çıkışı kaydedilemedi",
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  function receiptHelperContent() {
    if (receiptStatus === "checking") {
      return (
        <Stack direction="row" spacing={0.7} alignItems="center">
          <CircularProgress size={13} />
          <span>Fiş numarası kontrol ediliyor...</span>
        </Stack>
      );
    }

    if (receiptStatus === "available") {
      return (
        <Stack direction="row" spacing={0.6} alignItems="center">
          <CheckCircleRoundedIcon sx={{ fontSize: 15 }} />
          <span>Bu fiş numarası kullanılabilir.</span>
        </Stack>
      );
    }

    if (receiptStatus === "used") {
      return receiptInfo
        ? `Kullanılmış: ${
            receiptInfo.type === "ENTRY"
              ? "Mal girişi"
              : "Mal çıkışı"
          } — ${receiptInfo.customer?.name || ""} — ${
            receiptInfo.product?.name || ""
          }`
        : "Bu fiş numarası daha önce kullanılmış.";
    }

    return "F4 ile doğrudan bu alana geçebilirsiniz.";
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
                "linear-gradient(135deg, #d9354a 0%, #ef596a 100%)",
              boxShadow: "0 12px 28px rgba(217,53,74,0.25)",
            }}
          >
            <OutboxRoundedIcon />
          </Box>

          <Box>
            <Typography variant="h1">Mal Çıkışı</Typography>

            <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
              Depodaki açık stokları bularak kontrollü teslim işlemi yapın.
            </Typography>
          </Box>
        </Stack>

        <Stack
          direction="row"
          spacing={0.8}
          useFlexGap
          flexWrap="wrap"
        >
          <ShortcutChip label="F2: Yeni arama" />
          <ShortcutChip label="F4: Çıkış fişi" />
          <ShortcutChip label="↑ ↓: Satır seç" />
          <ShortcutChip label="⌘/Ctrl + Enter: Kaydet" />
        </Stack>
      </Stack>

      {initializing && (
        <Alert severity="info" sx={{ mb: 2.5 }}>
          Mal çıkışı ekranı hazırlanıyor...
        </Alert>
      )}

      <Box
        component="form"
        ref={formRef}
        onSubmit={handleSubmit}
        autoComplete="off"
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            xl: "minmax(0, 1.55fr) minmax(340px, 0.75fr)",
          },
          gap: 2.5,
          alignItems: "start",
        }}
      >
        <Stack spacing={2.5}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                spacing={1.2}
                alignItems="center"
                sx={{ mb: 2.3 }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "12px",
                    color: "error.main",
                    backgroundColor: alpha("#df3c4f", 0.09),
                  }}
                >
                  <ReceiptLongRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">Çıkış Fişi</Typography>

                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    Yeni çıkış fişi numarası ve işlem zamanını belirleyin.
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "minmax(180px, 0.7fr) minmax(260px, 1.3fr)",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  inputRef={exitReceiptRef}
                  required
                  fullWidth
                  type="number"
                  label="Çıkış Fiş No"
                  value={exitReceiptNo}
                  error={receiptStatus === "used"}
                  color={
                    receiptStatus === "available"
                      ? "success"
                      : "primary"
                  }
                  focused={
                    receiptStatus === "available" ||
                    receiptStatus === "used"
                  }
                  helperText={receiptHelperContent()}
                  onChange={(event) =>
                    setExitReceiptNo(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();

                      if (receiptStatus === "used") {
                        showMessage(
                          "Bu çıkış fiş numarası daha önce kullanılmış",
                          "error"
                        );

                        return;
                      }

                      dateRef.current?.focus();
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <NumbersRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                  <TextField
                    inputRef={dateRef}
                    required
                    fullWidth
                    type="datetime-local"
                    label="Tarih ve Saat"
                    value={date}
                    onChange={(event) =>
                      setDate(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        entryReceiptRef.current?.focus();
                      }
                    }}
                    InputLabelProps={{
                      shrink: true,
                    }}
                    inputProps={{
                      step: 60,
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <CalendarMonthRoundedIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Button
                    type="button"
                    variant="outlined"
                    onClick={() =>
                      setDate(getCurrentLocalDateTime())
                    }
                    sx={{
                      minWidth: {
                        xs: "100%",
                        sm: 100,
                      },
                    }}
                  >
                    Şimdi
                  </Button>
                </Stack>
              </Box>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                spacing={1.2}
                alignItems="center"
                sx={{ mb: 2.3 }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "12px",
                    color: "primary.main",
                    backgroundColor: alpha("#1769ff", 0.09),
                  }}
                >
                  <FindInPageRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">
                    Giriş Fişi ile Stok Bul
                  </Typography>

                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    Ürünün depoya giriş yaptığı fiş numarasını yazın.
                  </Typography>
                </Box>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                <TextField
                  inputRef={entryReceiptRef}
                  fullWidth
                  type="number"
                  label="Giriş Fiş No"
                  placeholder="Depoya giriş fişi"
                  value={entryReceiptNo}
                  onChange={(event) => {
                    setEntryReceiptNo(event.target.value);
                    setEntry(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      findReceipt();
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Button
                  type="button"
                  variant="contained"
                  onClick={findReceipt}
                  disabled={findingReceipt}
                  startIcon={
                    findingReceipt ? (
                      <CircularProgress size={17} color="inherit" />
                    ) : (
                      <FindInPageRoundedIcon />
                    )
                  }
                  sx={{
                    minWidth: {
                      xs: "100%",
                      sm: 145,
                    },
                  }}
                >
                  {findingReceipt ? "Aranıyor..." : "Fişi Bul"}
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                spacing={1.2}
                alignItems="center"
                sx={{ mb: 2.3 }}
              >
                <Box
                  sx={{
                    width: 38,
                    height: 38,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "12px",
                    color: "#7357ff",
                    backgroundColor: alpha("#7357ff", 0.09),
                  }}
                >
                  <PeopleAltRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">
                    Müşteri ile Açık Stok Bul
                  </Typography>

                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    Giriş fişi bilinmiyorsa müşteriyi yazarak arayın.
                  </Typography>
                </Box>
              </Stack>

              <Box sx={{ position: "relative", zIndex: 5 }}>
                <TextField
                  inputRef={customerRef}
                  fullWidth
                  label="Müşteri Ara"
                  placeholder="Müşteri adı, telefon veya adres..."
                  value={customerSearch}
                  color={selectedCustomer ? "success" : "primary"}
                  focused={Boolean(selectedCustomer)}
                  helperText={
                    selectedCustomer
                      ? `Seçili müşteri: ${selectedCustomer.name}`
                      : "Müşteri seçildiğinde açık stokları getirilecektir."
                  }
                  onChange={(event) => {
                    setSelectedCustomer(null);
                    setCustomerSearch(event.target.value);
                    setOpenStocks([]);
                    setEntry(null);
                  }}
                  onKeyDown={handleCustomerKeyDown}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: loadingStocks ? (
                      <InputAdornment position="end">
                        <CircularProgress size={18} />
                      </InputAdornment>
                    ) : selectedCustomer ? (
                      <InputAdornment position="end">
                        <CheckCircleRoundedIcon color="success" />
                      </InputAdornment>
                    ) : null,
                  }}
                />

                {customers.length > 0 && !selectedCustomer && (
                  <Paper
                    sx={{
                      position: "absolute",
                      top: "calc(100% - 18px)",
                      left: 0,
                      right: 0,
                      zIndex: 20,
                      maxHeight: 270,
                      overflowY: "auto",
                      border: "1px solid",
                      borderColor: "divider",
                      boxShadow: "0 18px 45px rgba(15,23,42,0.15)",
                    }}
                  >
                    {customers.map((customer, index) => (
                      <CustomerSuggestion
                        key={customer.id}
                        customer={customer}
                        selected={index === customerIndex}
                        onSelect={() =>
                          loadCustomerOpenStocks(customer)
                        }
                      />
                    ))}
                  </Paper>
                )}
              </Box>

              {openStocks.length > 0 && (
                <Box
                  ref={stockListRef}
                  tabIndex={0}
                  onKeyDown={handleOpenStocksKeyDown}
                  sx={{
                    mt: 2,
                    borderRadius: "16px",
                    outline: "none",
                    "&:focus": {
                      boxShadow: "0 0 0 4px rgba(23,105,255,0.10)",
                    },
                  }}
                >
                  <Alert severity="info" sx={{ mb: 1.5 }}>
                    Yön tuşlarıyla satır seçin, Enter ile devam edin.
                  </Alert>

                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Fiş No</TableCell>
                          <TableCell>Giriş Tarihi</TableCell>
                          <TableCell>Ürün</TableCell>
                          <TableCell>Oda</TableCell>
                          <TableCell align="right">
                            Kalan Miktar
                          </TableCell>
                          <TableCell align="right">
                            Kalan KG
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {openStocks.map((stock, index) => {
                          const selected = index === stockIndex;

                          return (
                            <TableRow
                              key={stock.id}
                              hover
                              onClick={() => {
                                setStockIndex(index);
                                selectEntry(stock);
                              }}
                              sx={{
                                cursor: "pointer",
                                backgroundColor: selected
                                  ? alpha("#1769ff", 0.085)
                                  : "#ffffff",
                                "&:hover": {
                                  backgroundColor: selected
                                    ? alpha("#1769ff", 0.11)
                                    : "#f7faff",
                                },
                              }}
                            >
                              <TableCell>
                                <Typography fontWeight={760}>
                                  #{stock.receiptNo}
                                </Typography>
                              </TableCell>

                              <TableCell sx={{ whiteSpace: "nowrap" }}>
                                {formatDate(stock.date)}
                              </TableCell>

                              <TableCell>
                                {stock.product?.name || "—"}
                              </TableCell>

                              <TableCell>
                                {stock.room?.name || "—"}
                              </TableCell>

                              <TableCell align="right">
                                <b>
                                  {formatNumber(
                                    stock.remainingQuantity
                                  )}{" "}
                                  {stock.unit ||
                                    stock.product?.unit ||
                                    ""}
                                </b>
                              </TableCell>

                              <TableCell align="right">
                                <b>
                                  {formatNumber(stock.remainingKg)} KG
                                </b>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </CardContent>
          </Card>

          {entry && (
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction="row"
                  spacing={1.2}
                  alignItems="center"
                  sx={{ mb: 2.3 }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "12px",
                      color: "#058bd4",
                      backgroundColor: alpha("#058bd4", 0.09),
                    }}
                  >
                    <Inventory2RoundedIcon fontSize="small" />
                  </Box>

                  <Box>
                    <Typography variant="h2">
                      Seçilen Açık Stok
                    </Typography>

                    <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                      Çıkış yapılacak giriş fişinin mevcut durumu.
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                      lg: "repeat(3, minmax(0, 1fr))",
                    },
                    gap: 1.3,
                  }}
                >
                  <InformationBox
                    label="Giriş Fiş No"
                    value={`#${entry.receiptNo}`}
                    color="#1769ff"
                  />

                  <InformationBox
                    label="Giriş Tarihi"
                    value={formatDate(entry.date)}
                  />

                  <InformationBox
                    label="Müşteri"
                    value={entry.customer?.name}
                  />

                  <InformationBox
                    label="Ürün"
                    value={entry.product?.name}
                    color="#7357ff"
                  />

                  <InformationBox
                    label="Depo/Oda"
                    value={entry.room?.name}
                  />

                  <InformationBox
                    label="Birim"
                    value={unit}
                  />

                  <InformationBox
                    label="Kalan Miktar"
                    value={`${formatNumber(remainingQuantity)} ${unit}`}
                    color="#16a36a"
                  />

                  <InformationBox
                    label="Kalan KG"
                    value={`${formatNumber(remainingKg)} KG`}
                    color="#16a36a"
                  />

                  <InformationBox
                    label="Birim Fiyat"
                    value={`${formatMoney(entry.unitPrice)} TL`}
                  />
                </Box>
              </CardContent>
            </Card>
          )}

          {entry && (
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction="row"
                  spacing={1.2}
                  alignItems="center"
                  sx={{ mb: 2.3 }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "12px",
                      color: "error.main",
                      backgroundColor: alpha("#df3c4f", 0.09),
                    }}
                  >
                    <ScaleRoundedIcon fontSize="small" />
                  </Box>

                  <Box>
                    <Typography variant="h2">
                      Çıkış Miktarı
                    </Typography>

                    <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                      Teslim edilecek miktarı kalan stok sınırında girin.
                    </Typography>
                  </Box>
                </Stack>

                <TextField
                  inputRef={quantityRef}
                  required
                  fullWidth
                  type="number"
                  label={`Çıkacak Miktar (${unit})`}
                  placeholder={`En fazla ${formatNumber(
                    remainingQuantity
                  )} ${unit}`}
                  value={exitQuantity}
                  error={quantityExceeded}
                  helperText={
                    quantityExceeded
                      ? `Kalan miktar aşıldı. En fazla ${formatNumber(
                          remainingQuantity
                        )} ${unit}`
                      : `Kalan miktar: ${formatNumber(
                          remainingQuantity
                        )} ${unit}`
                  }
                  onChange={(event) => {
                    const value = event.target.value;

                    setExitQuantity(value);

                    if (unit === "KG") {
                      setExitKg(value);
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      saveButtonRef.current?.focus();
                    }
                  }}
                  inputProps={{
                    min: 0,
                    step: 0.01,
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <ScaleRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        {unit}
                      </InputAdornment>
                    ),
                  }}
                />

                <Box sx={{ mt: 2 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    sx={{ mb: 0.7 }}
                  >
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 11,
                      }}
                    >
                      Kalan stoktan çıkış oranı
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 11,
                        fontWeight: 750,
                        color: quantityExceeded
                          ? "error.main"
                          : "text.primary",
                      }}
                    >
                      %{formatNumber(exitUsageRate)}
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={exitUsageRate}
                    sx={{
                      "& .MuiLinearProgress-bar": {
                        background: quantityExceeded
                          ? "#df3c4f"
                          : "linear-gradient(90deg, #df3c4f, #ef6677)",
                      },
                    }}
                  />
                </Box>
              </CardContent>
            </Card>
          )}

          {entry && (
            <Card>
              <CardContent sx={{ p: 0 }}>
                <Button
                  type="button"
                  fullWidth
                  onClick={() =>
                    setShowDetails((previous) => !previous)
                  }
                  endIcon={
                    showDetails ? (
                      <ExpandLessRoundedIcon />
                    ) : (
                      <ExpandMoreRoundedIcon />
                    )
                  }
                  sx={{
                    justifyContent: "space-between",
                    px: 2.5,
                    py: 2,
                    color: "text.primary",
                    borderRadius: 0,
                  }}
                >
                  <Box sx={{ textAlign: "left" }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 780 }}>
                      Ek Bilgiler
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.2,
                        color: "text.secondary",
                        fontSize: 11,
                        fontWeight: 500,
                      }}
                    >
                      Net KG ve çıkış açıklaması
                    </Typography>
                  </Box>
                </Button>

                <Collapse in={showDetails}>
                  <Divider />

                  <Stack spacing={2} sx={{ p: 2.5 }}>
                    {unit !== "KG" && (
                      <TextField
                        fullWidth
                        type="number"
                        label="Çıkacak Net KG"
                        placeholder={`En fazla ${formatNumber(
                          remainingKg
                        )} KG`}
                        value={exitKg}
                        onChange={(event) =>
                          setExitKg(event.target.value)
                        }
                        inputProps={{
                          min: 0,
                          step: 0.01,
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <ScaleRoundedIcon color="action" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              KG
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}

                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      label="Çıkış Açıklaması"
                      placeholder="Teslim veya çıkışla ilgili açıklama"
                      value={description}
                      onChange={(event) =>
                        setDescription(event.target.value)
                      }
                      InputProps={{
                        startAdornment: (
                          <InputAdornment
                            position="start"
                            sx={{ alignSelf: "flex-start", mt: 1.5 }}
                          >
                            <DescriptionRoundedIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />
                  </Stack>
                </Collapse>
              </CardContent>
            </Card>
          )}
        </Stack>

        <Box
          sx={{
            position: {
              xl: "sticky",
            },
            top: {
              xl: 102,
            },
          }}
        >
          <Card
            sx={{
              overflow: "hidden",
              borderColor: alpha("#df3c4f", 0.18),
            }}
          >
            <Box
              sx={{
                px: 2.5,
                py: 2.2,
                color: "#ffffff",
                background:
                  "linear-gradient(135deg, #be263c 0%, #df3c4f 55%, #ef596a 100%)",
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
                      fontSize: 11,
                      fontWeight: 760,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      opacity: 0.78,
                    }}
                  >
                    İşlem Özeti
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.6,
                      fontSize: 22,
                      fontWeight: 850,
                      letterSpacing: "-0.035em",
                    }}
                  >
                    Mal Çıkışı
                  </Typography>
                </Box>

                <OutboxRoundedIcon sx={{ fontSize: 35, opacity: 0.9 }} />
              </Stack>
            </Box>

            <CardContent sx={{ p: 2.5 }}>
              {!entry ? (
                <Alert severity="info">
                  Çıkış yapabilmek için giriş fişi veya müşteri açık
                  stoklarından bir kayıt seçin.
                </Alert>
              ) : (
                <Stack spacing={1.7}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Çıkış Fişi
                    </Typography>

                    <Typography fontWeight={760}>
                      {exitReceiptNo ? `#${exitReceiptNo}` : "—"}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Kaynak Fiş
                    </Typography>

                    <Typography fontWeight={760}>
                      #{entry.receiptNo}
                    </Typography>
                  </Stack>

                  <Divider />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Müşteri
                    </Typography>

                    <Typography
                      fontWeight={760}
                      sx={{
                        maxWidth: 190,
                        textAlign: "right",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {entry.customer?.name || "—"}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Ürün
                    </Typography>

                    <Typography
                      fontWeight={760}
                      sx={{
                        maxWidth: 190,
                        textAlign: "right",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {entry.product?.name || "—"}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Depo/Oda
                    </Typography>

                    <Typography fontWeight={760}>
                      {entry.room?.name || "—"}
                    </Typography>
                  </Stack>

                  <Divider />

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Kalan
                    </Typography>

                    <Typography fontWeight={800}>
                      {formatNumber(remainingQuantity)} {unit}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">
                      Çıkacak
                    </Typography>

                    <Typography
                      fontWeight={820}
                      color={
                        quantityExceeded
                          ? "error.main"
                          : "text.primary"
                      }
                    >
                      {formatNumber(exitQuantity)} {unit}
                    </Typography>
                  </Stack>

                  {unit !== "KG" && Number(exitKg || 0) > 0 && (
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      spacing={2}
                    >
                      <Typography color="text.secondary">
                        Çıkacak Net KG
                      </Typography>

                      <Typography fontWeight={800}>
                        {formatNumber(exitKg)} KG
                      </Typography>
                    </Stack>
                  )}

                  <Paper
                    sx={{
                      p: 2,
                      mt: 0.5,
                      border: "1px solid",
                      borderColor: alpha("#df3c4f", 0.16),
                      backgroundColor: alpha("#df3c4f", 0.045),
                    }}
                  >
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 11,
                        fontWeight: 650,
                      }}
                    >
                      ÇIKIŞ TUTARI
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.45,
                        color: "error.dark",
                        fontSize: 27,
                        fontWeight: 860,
                        letterSpacing: "-0.045em",
                      }}
                    >
                      {formatMoney(totalPrice)} TL
                    </Typography>
                  </Paper>

                  {receiptStatus === "used" && (
                    <Alert
                      severity="error"
                      icon={<WarningAmberRoundedIcon />}
                    >
                      Çıkış fiş numarası kullanılmış. Kayıt yapılamaz.
                    </Alert>
                  )}

                  {quantityExceeded && (
                    <Alert severity="error">
                      Girilen çıkış miktarı kalan stoktan fazla.
                    </Alert>
                  )}

                  <Tooltip title="Command/Ctrl + Enter ile de kaydedebilirsiniz">
                    <span>
                      <Button
                        ref={saveButtonRef}
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="error"
                        size="large"
                        startIcon={
                          saving ? (
                            <CircularProgress
                              size={18}
                              color="inherit"
                            />
                          ) : (
                            <SaveRoundedIcon />
                          )
                        }
                        disabled={
                          saving ||
                          initializing ||
                          receiptStatus === "used" ||
                          quantityExceeded
                        }
                        sx={{
                          minHeight: 52,
                          mt: 0.5,
                          color: "#ffffff",
                          background:
                            "linear-gradient(135deg, #be263c 0%, #df3c4f 100%)",
                          boxShadow:
                            "0 12px 28px rgba(223,60,79,0.24)",
                          "&:hover": {
                            background:
                              "linear-gradient(135deg, #a7192b 0%, #c92d42 100%)",
                            boxShadow:
                              "0 15px 34px rgba(223,60,79,0.30)",
                          },
                        }}
                      >
                        {saving
                          ? "Kaydediliyor..."
                          : "Mal Çıkışını Kaydet"}
                      </Button>
                    </span>
                  </Tooltip>

                  <Typography
                    sx={{
                      color: "text.disabled",
                      fontSize: 10.5,
                      textAlign: "center",
                    }}
                  >
                    ⌘/Ctrl + Enter ile hızlı kayıt
                  </Typography>
                </Stack>
              )}
            </CardContent>
          </Card>
        </Box>
      </Box>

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