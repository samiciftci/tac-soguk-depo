import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  MenuItem,
  Snackbar,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { DataGrid } from "@mui/x-data-grid";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import PaymentsRoundedIcon from "@mui/icons-material/PaymentsRounded";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import QrCodeRoundedIcon from "@mui/icons-material/QrCodeRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import api from "../api/axios";

const standardUnits = [
  "KG",
  "AD",
  "KASA",
  "ÇUVAL",
  "BİDON",
  "TENEKE",
  "KOLİ",
  "PALET",
  "LİTRE",
  "DİĞER",
];

const emptyForm = {
  name: "",
  barcode: "",
  unit: "KG",
  customUnit: "",
  purchasePrice: "",
  salePrice: "",
  description: "",
};

function SummaryCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.4 }}>
        <Stack direction="row" justifyContent="space-between" spacing={2}>
          <Box>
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

            <Typography
              sx={{
                mt: 0.8,
                fontSize: 29,
                fontWeight: 850,
                letterSpacing: "-0.045em",
              }}
            >
              {value}
            </Typography>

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
            }}
          >
            <Icon />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    try {
      setLoading(true);

      const response = await api.get("/products");
      setProducts(response.data || []);
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Ürünler getirilemedi",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }

  function showMessage(text, severity = "success") {
    setMessage({
      open: true,
      text,
      severity,
    });
  }

  function openCreateDialog() {
    setEditingProduct(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEditDialog(product) {
    const currentUnit = String(product.unit || "KG").toLocaleUpperCase("tr-TR");
    const isStandardUnit = standardUnits.includes(currentUnit);

    setEditingProduct(product);

    setForm({
      name: product.name || "",
      barcode: product.barcode || "",
      unit: isStandardUnit ? currentUnit : "DİĞER",
      customUnit: isStandardUnit ? "" : currentUnit,
      purchasePrice: String(product.purchasePrice ?? ""),
      salePrice: String(product.salePrice ?? ""),
      description: product.description || "",
    });

    setDialogOpen(true);
  }

  function closeDialog() {
    if (saving) return;

    setDialogOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
  }

  function updateForm(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSave(event) {
    event.preventDefault();

    const name = form.name.trim();

    const unit =
      form.unit === "DİĞER"
        ? form.customUnit.trim().toLocaleUpperCase("tr-TR")
        : form.unit;

    const purchasePrice =
      form.purchasePrice === "" ? 0 : Number(form.purchasePrice);

    const salePrice =
      form.salePrice === "" ? 0 : Number(form.salePrice);

    if (!name) {
      showMessage("Ürün adı zorunlu", "warning");
      return;
    }

    if (!unit) {
      showMessage("Ürün birimi zorunlu", "warning");
      return;
    }

    if (
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      !Number.isFinite(salePrice) ||
      salePrice < 0
    ) {
      showMessage("Ürün fiyatları geçersiz", "warning");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name,
        barcode: form.barcode.trim() || null,
        unit,
        purchasePrice,
        salePrice,
        description: form.description.trim() || null,
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        showMessage(`${name} güncellendi.`);
      } else {
        await api.post("/products", payload);
        showMessage(`${name} ürün listesine eklendi.`);
      }

      setDialogOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);

      await loadProducts();
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          (editingProduct ? "Ürün güncellenemedi" : "Ürün eklenemedi"),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(product) {
    const approved = window.confirm(
      `${product.name} isimli ürünü silmek istediğinize emin misiniz?\n\n` +
        "Geçmiş stok hareketi varsa ürün tamamen silinmez, pasife alınır."
    );

    if (!approved) return;

    try {
      setDeletingId(product.id);

      const response = await api.delete(`/products/${product.id}`);

      showMessage(
        response.data.message || "Ürün silindi",
        response.data.passive ? "warning" : "success"
      );

      await loadProducts();
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Ürün silinemedi",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (!query) return products;

    return products.filter((product) => {
      const text = [
        product.id,
        product.name,
        product.barcode,
        product.unit,
        product.description,
        product.purchasePrice,
        product.salePrice,
      ]
        .filter((value) => value !== null && value !== undefined)
        .join(" ")
        .toLocaleLowerCase("tr-TR");

      return text.includes(query);
    });
  }, [products, search]);

  const summary = useMemo(() => {
    const units = new Set(products.map((product) => product.unit));

    const averageSalePrice =
      products.length > 0
        ? products.reduce(
            (total, product) => total + Number(product.salePrice || 0),
            0
          ) / products.length
        : 0;

    const pricedProducts = products.filter(
      (product) => Number(product.salePrice || 0) > 0
    ).length;

    return {
      total: products.length,
      unitCount: units.size,
      pricedProducts,
      averageSalePrice,
    };
  }, [products]);

  function formatMoney(value) {
    return Number(value || 0).toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  const columns = [
    {
      field: "product",
      headerName: "Ürün",
      minWidth: 250,
      flex: 1.2,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.3} alignItems="center">
          <Avatar
            variant="rounded"
            sx={{
              width: 40,
              height: 40,
              color: "#ffffff",
              background:
                "linear-gradient(135deg, #1769ff 0%, #7357ff 100%)",
            }}
          >
            <Inventory2RoundedIcon fontSize="small" />
          </Avatar>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: 13,
                fontWeight: 760,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {params.row.name}
            </Typography>

            <Typography
              sx={{
                mt: 0.15,
                color: "text.secondary",
                fontSize: 10.5,
              }}
            >
              Ürün No: #{params.row.id}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "barcode",
      headerName: "Barkod",
      minWidth: 155,
      flex: 0.8,
      renderCell: (params) =>
        params.value ? (
          <Chip
            size="small"
            icon={<QrCodeRoundedIcon />}
            label={params.value}
            variant="outlined"
          />
        ) : (
          <Typography color="text.secondary">—</Typography>
        ),
    },
    {
      field: "unit",
      headerName: "Birim",
      minWidth: 105,
      flex: 0.5,
      renderCell: (params) => (
        <Chip
          size="small"
          label={params.value || "—"}
          color="primary"
          variant="outlined"
        />
      ),
    },
    {
      field: "purchasePrice",
      headerName: "Alış Fiyatı",
      minWidth: 130,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5 }}>
          {formatMoney(params.value)} TL
        </Typography>
      ),
    },
    {
      field: "salePrice",
      headerName: "Satış Fiyatı",
      minWidth: 135,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 760,
            color: Number(params.value || 0) > 0 ? "success.dark" : "text.secondary",
          }}
        >
          {formatMoney(params.value)} TL
        </Typography>
      ),
    },
    {
      field: "description",
      headerName: "Açıklama",
      minWidth: 220,
      flex: 1,
      renderCell: (params) => (
        <Typography
          sx={{
            color: "text.secondary",
            fontSize: 12,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
          title={params.value || ""}
        >
          {params.value || "—"}
        </Typography>
      ),
    },
    {
      field: "actions",
      headerName: "İşlem",
      width: 115,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Ürünü düzenle">
            <IconButton
              size="small"
              onClick={() => openEditDialog(params.row)}
              sx={{
                color: "primary.main",
                backgroundColor: alpha("#1769ff", 0.07),
              }}
            >
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Ürünü sil">
            <span>
              <IconButton
                size="small"
                disabled={deletingId === params.row.id}
                onClick={() => deleteProduct(params.row)}
                sx={{
                  color: "error.main",
                  backgroundColor: alpha("#df3c4f", 0.07),
                }}
              >
                <DeleteOutlineRoundedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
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
        <Box>
          <Typography variant="h1">Ürün Yönetimi</Typography>

          <Typography sx={{ mt: 0.8, color: "text.secondary" }}>
            Depoda kullanılan ürünleri, ölçü birimlerini ve fiyat
            bilgilerini yönetin.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Listeyi yenile">
            <IconButton
              onClick={loadProducts}
              disabled={loading}
              sx={{
                width: 44,
                height: 44,
                border: "1px solid",
                borderColor: "divider",
                backgroundColor: "#ffffff",
              }}
            >
              <RefreshRoundedIcon />
            </IconButton>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={openCreateDialog}
          >
            Yeni Ürün
          </Button>
        </Stack>
      </Stack>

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
        <SummaryCard
          title="Aktif ürünler"
          value={summary.total}
          subtitle="Sistemde görünen ürün"
          icon={Inventory2RoundedIcon}
          color="#1769ff"
        />

        <SummaryCard
          title="Farklı birim"
          value={summary.unitCount}
          subtitle="Kullanılan ölçü birimi"
          icon={CategoryRoundedIcon}
          color="#7357ff"
        />

        <SummaryCard
          title="Fiyatlı ürün"
          value={summary.pricedProducts}
          subtitle="Satış fiyatı tanımlanmış"
          icon={PaymentsRoundedIcon}
          color="#16a36a"
        />

        <SummaryCard
          title="Ortalama satış"
          value={`${formatMoney(summary.averageSalePrice)} TL`}
          subtitle="Ürünlerin ortalama fiyatı"
          icon={TrendingUpRoundedIcon}
          color="#e69519"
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
              <Typography variant="h2">Ürün Listesi</Typography>

              <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                {filteredProducts.length} ürün gösteriliyor
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Ürün, barkod, birim veya açıklama ara..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                width: {
                  xs: "100%",
                  md: 380,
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
          </Stack>

          <Box sx={{ height: 620, width: "100%" }}>
            <DataGrid
              rows={filteredProducts}
              columns={columns}
              loading={loading}
              disableRowSelectionOnClick
              rowHeight={64}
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
                noRowsLabel: "Ürün kaydı bulunamadı",
                noResultsOverlayLabel: "Aramaya uygun ürün bulunamadı",
                footerRowSelected: (count) =>
                  `${count.toLocaleString()} satır seçildi`,
                footerTotalRows: "Toplam satır:",
                MuiTablePagination: {
                  labelRowsPerPage: "Sayfa başına:",
                  labelDisplayedRows: ({ from, to, count }) =>
                    `${from}-${to} / ${count}`,
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog
  open={dialogOpen}
  onClose={closeDialog}
  fullWidth
  maxWidth="sm"
  slotProps={{
    paper: {
      component: "form",
      onSubmit: handleSave,
    },
  }}
>
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" spacing={2}>
            <Box>
              {editingProduct ? "Ürün Düzenle" : "Yeni Ürün"}

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Ürün adı, birim ve fiyat bilgilerini girin.
              </Typography>
            </Box>

            <IconButton onClick={closeDialog} disabled={saving}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              autoFocus
              required
              fullWidth
              label="Ürün adı"
              placeholder="Örnek: Tulum Peyniri"
              value={form.name}
              onChange={(event) => updateForm("name", event.target.value)}
            />

            <TextField
              fullWidth
              label="Barkod"
              placeholder="Varsa ürün barkodu"
              value={form.barcode}
              onChange={(event) => updateForm("barcode", event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <QrCodeRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              select
              required
              fullWidth
              label="Ölçü birimi"
              value={form.unit}
              onChange={(event) => updateForm("unit", event.target.value)}
            >
              {standardUnits.map((unit) => (
                <MenuItem key={unit} value={unit}>
                  {unit === "DİĞER" ? "DİĞER / ÖZEL BİRİM" : unit}
                </MenuItem>
              ))}
            </TextField>

            {form.unit === "DİĞER" && (
              <TextField
                required
                fullWidth
                label="Özel birim"
                placeholder="Örnek: PAKET, TEPSİ, DEMET"
                value={form.customUnit}
                onChange={(event) =>
                  updateForm("customUnit", event.target.value)
                }
              />
            )}

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                fullWidth
                type="number"
                label="Alış fiyatı"
                inputProps={{
                  min: 0,
                  step: 0.01,
                }}
                value={form.purchasePrice}
                onChange={(event) =>
                  updateForm("purchasePrice", event.target.value)
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">TL</InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                type="number"
                label="Satış fiyatı"
                inputProps={{
                  min: 0,
                  step: 0.01,
                }}
                value={form.salePrice}
                onChange={(event) =>
                  updateForm("salePrice", event.target.value)
                }
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">TL</InputAdornment>
                  ),
                }}
              />
            </Stack>

            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Açıklama"
              placeholder="Ürün hakkında açıklama veya saklama bilgisi"
              value={form.description}
              onChange={(event) =>
                updateForm("description", event.target.value)
              }
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDialog} disabled={saving}>
            Vazgeç
          </Button>

          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveRoundedIcon />}
            disabled={saving}
          >
            {saving
              ? "Kaydediliyor..."
              : editingProduct
                ? "Değişiklikleri Kaydet"
                : "Ürünü Kaydet"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={message.open}
        autoHideDuration={4000}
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