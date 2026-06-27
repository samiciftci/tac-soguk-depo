import { useEffect, useMemo, useRef, useState } from "react";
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

import AddBusinessRoundedIcon from "@mui/icons-material/AddBusinessRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import ExpandLessRoundedIcon from "@mui/icons-material/ExpandLessRounded";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";
import MoveToInboxRoundedIcon from "@mui/icons-material/MoveToInboxRounded";
import NumbersRoundedIcon from "@mui/icons-material/NumbersRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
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

function formatMoney(value) {
  return Number(value || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 0,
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

function SelectionItem({ selected, title, subtitle, onSelect, icon }) {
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
        transition: "background-color 120ms ease",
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
            width: 34,
            height: 34,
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
          {icon}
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
            {title}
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
            {subtitle}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

export default function StockEntryPage() {
  const formRef = useRef(null);
  const receiptRef = useRef(null);
  const dateRef = useRef(null);
  const customerRef = useRef(null);
  const productRef = useRef(null);
  const roomRef = useRef(null);
  const quantityRef = useRef(null);
  const saveButtonRef = useRef(null);

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [rooms, setRooms] = useState([]);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const [customerIndex, setCustomerIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);

  const [receiptStatus, setReceiptStatus] = useState("");
  const [receiptInfo, setReceiptInfo] = useState(null);

  const [showDetails, setShowDetails] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  const [form, setForm] = useState({
    receiptNo: "",
    date: getCurrentLocalDateTime(),
    customerSearch: "",
    productSearch: "",
    roomId: "",
    plate: "",
    caseType: "",
    quantity: "",
    netKg: "",
    unitPrice: "",
    description: "",
  });

  const unit = selectedProduct?.unit || "";

  const totalBase =
    unit === "KG"
      ? Number(form.netKg || form.quantity || 0)
      : Number(form.quantity || 0);

  const totalPrice = totalBase * Number(form.unitPrice || 0);

  const selectedRoom = useMemo(
    () => rooms.find((room) => String(room.id) === String(form.roomId)),
    [rooms, form.roomId]
  );

  function showMessage(text, severity = "success") {
    setMessage({
      open: true,
      text,
      severity,
    });
  }

  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  useEffect(() => {
    async function initializePage() {
      try {
        setInitializing(true);

        const [receiptResponse, roomsResponse] = await Promise.all([
          api.get("/next-receipt-no"),
          api.get("/rooms"),
        ]);

        setForm((previous) => ({
          ...previous,
          receiptNo: receiptResponse.data.receiptNo,
        }));

        setRooms(roomsResponse.data || []);

        setTimeout(() => {
          receiptRef.current?.focus();
          receiptRef.current?.select();
        }, 100);
      } catch (err) {
        showMessage(
          err.response?.data?.message ||
            "Mal girişi ekranı hazırlanamadı",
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
    }

    window.addEventListener("keydown", handleKeyboardShortcut);

    return () => {
      window.removeEventListener("keydown", handleKeyboardShortcut);
    };
  }, []);

  useEffect(() => {
    const receiptNo = Number(form.receiptNo);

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
  }, [form.receiptNo]);

  useEffect(() => {
    const query = form.customerSearch.trim();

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
  }, [form.customerSearch, selectedCustomer]);

  useEffect(() => {
    const query = form.productSearch.trim();

    if (selectedProduct || query.length < 1) {
      setProducts([]);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        const response = await api.get(
          `/products/search?q=${encodeURIComponent(query)}`
        );

        if (!cancelled) {
          setProducts(response.data || []);
          setProductIndex(0);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.productSearch, selectedProduct]);

  function selectCustomer(customer) {
    setSelectedCustomer(customer);
    setCustomers([]);
    setCustomerIndex(0);

    setForm((previous) => ({
      ...previous,
      customerSearch: customer.name,
    }));

    setTimeout(() => {
      productRef.current?.focus();
    }, 0);
  }

  function selectProduct(product) {
    const defaultPrice =
      Number(product.purchasePrice || 0) > 0
        ? product.purchasePrice
        : Number(product.salePrice || 0) > 0
          ? product.salePrice
          : "";

    setSelectedProduct(product);
    setProducts([]);
    setProductIndex(0);

    setForm((previous) => ({
      ...previous,
      productSearch: product.name,
      quantity: "",
      netKg: "",
      unitPrice: defaultPrice,
    }));

    setTimeout(() => {
      roomRef.current?.focus();
    }, 0);
  }

  function handleCustomerKeyDown(event) {
    if (event.key === "ArrowDown" && customers.length > 0) {
      event.preventDefault();

      setCustomerIndex((previous) =>
        previous >= customers.length - 1 ? 0 : previous + 1
      );
    }

    if (event.key === "ArrowUp" && customers.length > 0) {
      event.preventDefault();

      setCustomerIndex((previous) =>
        previous <= 0 ? customers.length - 1 : previous - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (selectedCustomer) {
        productRef.current?.focus();
        return;
      }

      if (customers.length > 0) {
        selectCustomer(customers[customerIndex]);
      }
    }

    if (event.key === "Escape") {
      setCustomers([]);
    }
  }

  function handleProductKeyDown(event) {
    if (event.key === "ArrowDown" && products.length > 0) {
      event.preventDefault();

      setProductIndex((previous) =>
        previous >= products.length - 1 ? 0 : previous + 1
      );
    }

    if (event.key === "ArrowUp" && products.length > 0) {
      event.preventDefault();

      setProductIndex((previous) =>
        previous <= 0 ? products.length - 1 : previous - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (selectedProduct) {
        roomRef.current?.focus();
        return;
      }

      if (products.length > 0) {
        selectProduct(products[productIndex]);
      }
    }

    if (event.key === "Escape") {
      setProducts([]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    const receiptNo = Number(form.receiptNo);
    const quantity = Number(form.quantity || 0);
    const netKg = unit === "KG" ? quantity : Number(form.netKg || 0);

    if (!Number.isInteger(receiptNo) || receiptNo <= 0) {
      receiptRef.current?.focus();
      showMessage("Geçerli bir fiş numarası girin", "warning");
      return;
    }

    if (!form.date) {
      dateRef.current?.focus();
      showMessage("Tarih ve saat zorunlu", "warning");
      return;
    }

    if (!selectedCustomer) {
      customerRef.current?.focus();
      showMessage("Müşteri seçin", "warning");
      return;
    }

    if (!selectedProduct) {
      productRef.current?.focus();
      showMessage("Ürün seçin", "warning");
      return;
    }

    if (!form.roomId) {
      roomRef.current?.focus();
      showMessage("Depo/Oda seçin", "warning");
      return;
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      quantityRef.current?.focus();
      showMessage("Miktar sıfırdan büyük olmalı", "warning");
      return;
    }

    const selectedDate = new Date(form.date);

    if (Number.isNaN(selectedDate.getTime())) {
      dateRef.current?.focus();
      showMessage("Geçerli bir tarih ve saat seçin", "warning");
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

        receiptRef.current?.focus();
        receiptRef.current?.select();

        showMessage(
          "Bu fiş numarası daha önce kullanılmış",
          "error"
        );

        return;
      }

      const saveResponse = await api.post("/stock-transactions", {
        type: "ENTRY",
        receiptNo,
        date: selectedDate.toISOString(),
        customerId: selectedCustomer.id,
        productId: selectedProduct.id,
        roomId: Number(form.roomId),
        plate: form.plate.trim() || null,
        caseType: form.caseType.trim() || null,
        quantity,
        unit,
        netKg,
        unitPrice: Number(form.unitPrice || 0),
        totalPrice,
        description: form.description.trim() || null,
      });

      const nextReceipt = await api.get("/next-receipt-no");

      setSelectedProduct(null);
      setProducts([]);
      setProductIndex(0);
      setReceiptStatus("");
      setReceiptInfo(null);

      setForm((previous) => ({
        receiptNo: nextReceipt.data.receiptNo,
        date: previous.date,
        customerSearch: selectedCustomer.name,
        productSearch: "",
        roomId: previous.roomId,
        plate: "",
        caseType: "",
        quantity: "",
        netKg: "",
        unitPrice: "",
        description: "",
      }));

      const capacityWarning =
        saveResponse.data?.warning ||
        saveResponse.data?.capacityWarning;

      showMessage(
        capacityWarning
          ? `${receiptNo} numaralı mal girişi kaydedildi. ${capacityWarning}`
          : `${receiptNo} numaralı mal girişi kaydedildi.`,
        capacityWarning ? "warning" : "success"
      );

      setTimeout(() => {
        productRef.current?.focus();
      }, 100);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Mal girişi kaydedilemedi",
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
            receiptInfo.type === "ENTRY" ? "Mal girişi" : "Mal çıkışı"
          } — ${receiptInfo.customer?.name || ""} — ${
            receiptInfo.product?.name || ""
          }`
        : "Bu fiş numarası daha önce kullanılmış.";
    }

    return "Her giriş ve çıkış işleminde benzersiz olmalıdır.";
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
        <Box>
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
                  "linear-gradient(135deg, #10a66b 0%, #18bf7d 100%)",
                boxShadow: "0 12px 28px rgba(16,166,107,0.25)",
              }}
            >
              <MoveToInboxRoundedIcon />
            </Box>

            <Box>
              <Typography variant="h1">Mal Girişi</Typography>

              <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
                Depoya gelen ürünleri hızlı ve kontrollü şekilde kaydedin.
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Stack
          direction="row"
          spacing={0.8}
          useFlexGap
          flexWrap="wrap"
        >
          <ShortcutChip label="Enter: Sonraki alan" />
          <ShortcutChip label="↑ ↓: Seçim" />
          <ShortcutChip label="⌘/Ctrl + Enter: Kaydet" />
        </Stack>
      </Stack>

      {initializing && (
        <Alert severity="info" sx={{ mb: 2.5 }}>
          Mal girişi ekranı hazırlanıyor...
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
                    color: "primary.main",
                    backgroundColor: alpha("#1769ff", 0.09),
                  }}
                >
                  <ReceiptLongRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">Fiş Bilgileri</Typography>
                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    İşlem numarası ve giriş zamanını belirleyin.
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
                  inputRef={receiptRef}
                  required
                  fullWidth
                  type="number"
                  label="Fiş No"
                  value={form.receiptNo}
                  error={receiptStatus === "used"}
                  color={
                    receiptStatus === "available" ? "success" : "primary"
                  }
                  focused={
                    receiptStatus === "available" ||
                    receiptStatus === "used"
                  }
                  helperText={receiptHelperContent()}
                  onChange={(event) =>
                    updateForm("receiptNo", event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();

                      if (receiptStatus === "used") {
                        showMessage(
                          "Bu fiş numarası daha önce kullanılmış",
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
                    value={form.date}
                    onChange={(event) =>
                      updateForm("date", event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        customerRef.current?.focus();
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
                      updateForm("date", getCurrentLocalDateTime())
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
                    color: "#7357ff",
                    backgroundColor: alpha("#7357ff", 0.09),
                  }}
                >
                  <PeopleAltRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">Müşteri ve Ürün</Typography>
                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    Yazarak arayın, yön tuşlarıyla seçin.
                  </Typography>
                </Box>
              </Stack>

              <Stack spacing={2.2}>
                <Box sx={{ position: "relative", zIndex: 5 }}>
                  <TextField
                    inputRef={customerRef}
                    fullWidth
                    required
                    label="Müşteri Ara"
                    placeholder="İsim, telefon veya adres yazın..."
                    value={form.customerSearch}
                    color={selectedCustomer ? "success" : "primary"}
                    focused={Boolean(selectedCustomer)}
                    helperText={
                      selectedCustomer
                        ? `Seçili müşteri: ${selectedCustomer.name}`
                        : "En az bir karakter yazın."
                    }
                    onChange={(event) => {
                      setSelectedCustomer(null);

                      setForm((previous) => ({
                        ...previous,
                        customerSearch: event.target.value,
                      }));
                    }}
                    onKeyDown={handleCustomerKeyDown}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchRoundedIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: selectedCustomer ? (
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
                        <SelectionItem
                          key={customer.id}
                          selected={index === customerIndex}
                          title={customer.name}
                          subtitle={`${customer.phone || "Telefon yok"} — ${
                            customer.address || "Adres yok"
                          }`}
                          icon={
                            <PeopleAltRoundedIcon sx={{ fontSize: 18 }} />
                          }
                          onSelect={() => selectCustomer(customer)}
                        />
                      ))}
                    </Paper>
                  )}
                </Box>

                <Box sx={{ position: "relative", zIndex: 4 }}>
                  <TextField
                    inputRef={productRef}
                    fullWidth
                    required
                    label="Ürün Ara"
                    placeholder="Ürün adı veya barkod yazın..."
                    value={form.productSearch}
                    color={selectedProduct ? "success" : "primary"}
                    focused={Boolean(selectedProduct)}
                    helperText={
                      selectedProduct
                        ? `Seçili ürün: ${selectedProduct.name} — Birim: ${unit}`
                        : "Ürün adı veya barkodla arayın."
                    }
                    onChange={(event) => {
                      setSelectedProduct(null);

                      setForm((previous) => ({
                        ...previous,
                        productSearch: event.target.value,
                        quantity: "",
                        netKg: "",
                        unitPrice: "",
                      }));
                    }}
                    onKeyDown={handleProductKeyDown}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Inventory2RoundedIcon color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: selectedProduct ? (
                        <InputAdornment position="end">
                          <CheckCircleRoundedIcon color="success" />
                        </InputAdornment>
                      ) : null,
                    }}
                  />

                  {products.length > 0 && !selectedProduct && (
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
                      {products.map((product, index) => (
                        <SelectionItem
                          key={product.id}
                          selected={index === productIndex}
                          title={product.name}
                          subtitle={`Birim: ${product.unit} — Barkod: ${
                            product.barcode || "Yok"
                          }`}
                          icon={
                            <Inventory2RoundedIcon sx={{ fontSize: 18 }} />
                          }
                          onSelect={() => selectProduct(product)}
                        />
                      ))}
                    </Paper>
                  )}
                </Box>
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
                    color: "#058bd4",
                    backgroundColor: alpha("#058bd4", 0.09),
                  }}
                >
                  <WarehouseRoundedIcon fontSize="small" />
                </Box>

                <Box>
                  <Typography variant="h2">Depo ve Miktar</Typography>
                  <Typography sx={{ mt: 0.25, color: "text.secondary" }}>
                    Ürünün yerleştirileceği oda ve miktarı girin.
                  </Typography>
                </Box>
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
                  gap: 2,
                }}
              >
                <TextField
                  select
                  inputRef={roomRef}
                  required
                  fullWidth
                  label="Depo/Oda"
                  value={form.roomId}
                  onChange={(event) =>
                    updateForm("roomId", event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      quantityRef.current?.focus();
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <WarehouseRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  }}
                >
                  <MenuItem value="">
                    <em>Depo/Oda seçin</em>
                  </MenuItem>

                  {rooms.map((room) => (
                    <MenuItem key={room.id} value={room.id}>
                      {room.name}
                      {room.capacityKg
                        ? ` — ${formatNumber(room.capacityKg)} KG`
                        : ""}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  inputRef={quantityRef}
                  required
                  fullWidth
                  type="number"
                  label={`Miktar${unit ? ` (${unit})` : ""}`}
                  placeholder={
                    unit ? `Miktar (${unit})` : "Önce ürün seçin"
                  }
                  value={form.quantity}
                  disabled={!selectedProduct}
                  onChange={(event) => {
                    const value = event.target.value;

                    setForm((previous) => ({
                      ...previous,
                      quantity: value,
                      netKg: unit === "KG" ? value : previous.netKg,
                    }));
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
                    endAdornment: unit ? (
                      <InputAdornment position="end">
                        {unit}
                      </InputAdornment>
                    ) : null,
                  }}
                />
              </Box>
            </CardContent>
          </Card>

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
                    Fiyat, plaka, kasa tipi ve açıklama
                  </Typography>
                </Box>
              </Button>

              <Collapse in={showDetails}>
                <Divider />

                <Box sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(2, minmax(0, 1fr))",
                      },
                      gap: 2,
                    }}
                  >
                    {unit && unit !== "KG" && (
                      <TextField
                        fullWidth
                        type="number"
                        label="Net KG"
                        placeholder="Varsa net kilogram"
                        value={form.netKg}
                        onChange={(event) =>
                          updateForm("netKg", event.target.value)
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
                      type="number"
                      label="Birim Fiyat"
                      placeholder="Birim fiyat"
                      value={form.unitPrice}
                      onChange={(event) =>
                        updateForm("unitPrice", event.target.value)
                      }
                      inputProps={{
                        min: 0,
                        step: 0.01,
                      }}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PaymentsRoundedIcon color="action" />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            TL
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Araç Plaka"
                      placeholder="Örnek: 70 ABC 123"
                      value={form.plate}
                      onChange={(event) =>
                        updateForm("plate", event.target.value)
                      }
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocalShippingRoundedIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      label="Kasa Tipi"
                      placeholder="Örnek: Plastik kasa"
                      value={form.caseType}
                      onChange={(event) =>
                        updateForm("caseType", event.target.value)
                      }
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AddBusinessRoundedIcon color="action" />
                          </InputAdornment>
                        ),
                      }}
                    />

                    <TextField
                      fullWidth
                      multiline
                      minRows={3}
                      label="Açıklama"
                      placeholder="İşlemle ilgili ek açıklama"
                      value={form.description}
                      onChange={(event) =>
                        updateForm("description", event.target.value)
                      }
                      sx={{
                        gridColumn: {
                          xs: "auto",
                          md: "1 / -1",
                        },
                      }}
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
                  </Box>
                </Box>
              </Collapse>
            </CardContent>
          </Card>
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
              borderColor: alpha("#16a36a", 0.18),
            }}
          >
            <Box
              sx={{
                px: 2.5,
                py: 2.2,
                color: "#ffffff",
                background:
                  "linear-gradient(135deg, #0d925c 0%, #16a36a 55%, #22ba7a 100%)",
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
                    Mal Girişi
                  </Typography>
                </Box>

                <MoveToInboxRoundedIcon sx={{ fontSize: 35, opacity: 0.9 }} />
              </Stack>
            </Box>

            <CardContent sx={{ p: 2.5 }}>
              <Stack spacing={1.7}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography color="text.secondary">Fiş No</Typography>
                  <Typography fontWeight={760}>
                    {form.receiptNo ? `#${form.receiptNo}` : "—"}
                  </Typography>
                </Stack>

                <Divider />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography color="text.secondary">Müşteri</Typography>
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
                    {selectedCustomer?.name || "—"}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography color="text.secondary">Ürün</Typography>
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
                    {selectedProduct?.name || "—"}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography color="text.secondary">Depo/Oda</Typography>
                  <Typography fontWeight={760}>
                    {selectedRoom?.name || "—"}
                  </Typography>
                </Stack>

                <Divider />

                <Stack
                  direction="row"
                  justifyContent="space-between"
                  spacing={2}
                >
                  <Typography color="text.secondary">Miktar</Typography>
                  <Typography fontWeight={800}>
                    {formatNumber(form.quantity)} {unit || ""}
                  </Typography>
                </Stack>

                {unit !== "KG" && Number(form.netKg || 0) > 0 && (
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Typography color="text.secondary">Net KG</Typography>
                    <Typography fontWeight={800}>
                      {formatNumber(form.netKg)} KG
                    </Typography>
                  </Stack>
                )}

                <Paper
                  sx={{
                    p: 2,
                    mt: 0.5,
                    border: "1px solid",
                    borderColor: alpha("#16a36a", 0.16),
                    backgroundColor: alpha("#16a36a", 0.055),
                  }}
                >
                  <Typography
                    sx={{
                      color: "text.secondary",
                      fontSize: 11,
                      fontWeight: 650,
                    }}
                  >
                    TOPLAM TUTAR
                  </Typography>

                  <Typography
                    sx={{
                      mt: 0.45,
                      color: "success.dark",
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
                    Fiş numarası kullanılmış. Kayıt yapılamaz.
                  </Alert>
                )}

                <Tooltip
                  title="Command/Ctrl + Enter ile de kaydedebilirsiniz"
                >
                  <span>
                    <Button
                      ref={saveButtonRef}
                      type="submit"
                      fullWidth
                      variant="contained"
                      color="success"
                      size="large"
                      startIcon={
                        saving ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <SaveRoundedIcon />
                        )
                      }
                      disabled={
                        saving ||
                        initializing ||
                        receiptStatus === "used"
                      }
                      sx={{
                        minHeight: 52,
                        mt: 0.5,
                        color: "#ffffff",
                        background:
                          "linear-gradient(135deg, #0d925c 0%, #16a36a 100%)",
                        boxShadow: "0 12px 28px rgba(16,163,106,0.24)",
                        "&:hover": {
                          background:
                            "linear-gradient(135deg, #08794b 0%, #10945f 100%)",
                          boxShadow:
                            "0 15px 34px rgba(16,163,106,0.30)",
                        },
                      }}
                    >
                      {saving ? "Kaydediliyor..." : "Mal Girişini Kaydet"}
                    </Button>
                  </span>
                </Tooltip>

                <Stack
                  direction="row"
                  spacing={0.8}
                  alignItems="center"
                  justifyContent="center"
                >
                  <SaveRoundedIcon
                    sx={{ fontSize: 14, color: "text.disabled" }}
                  />

                  <Typography
                    sx={{
                      color: "text.disabled",
                      fontSize: 10.5,
                    }}
                  >
                    ⌘/Ctrl + Enter ile hızlı kayıt
                  </Typography>
                </Stack>
              </Stack>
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