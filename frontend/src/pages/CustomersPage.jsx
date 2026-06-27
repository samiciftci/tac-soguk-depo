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
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PhoneRoundedIcon from "@mui/icons-material/PhoneRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PersonSearchRoundedIcon from "@mui/icons-material/PersonSearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

import api from "../api/axios";

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  note: "",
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

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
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
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      setLoading(true);

      const response = await api.get("/customers");
      setCustomers(response.data || []);
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Müşteriler getirilemedi",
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
    setEditingCustomer(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEditDialog(customer) {
    setEditingCustomer(customer);

    setForm({
      name: customer.name || "",
      phone: customer.phone || "",
      address: customer.address || "",
      note: customer.note || "",
    });

    setDialogOpen(true);
  }

  function closeDialog() {
    if (saving) return;

    setDialogOpen(false);
    setEditingCustomer(null);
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

    if (!name) {
      showMessage("Müşteri adı zorunlu", "warning");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        note: form.note.trim() || null,
      };

      if (editingCustomer) {
        await api.put(`/customers/${editingCustomer.id}`, payload);
        showMessage(`${name} güncellendi.`);
      } else {
        await api.post("/customers", payload);
        showMessage(`${name} müşteri listesine eklendi.`);
      }

      closeDialog();
      await loadCustomers();
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          (editingCustomer
            ? "Müşteri güncellenemedi"
            : "Müşteri eklenemedi"),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer) {
    const approved = window.confirm(
      `${customer.name} isimli müşteriyi silmek istediğinize emin misiniz?\n\n` +
        "Geçmiş stok hareketi varsa müşteri tamamen silinmez, pasife alınır."
    );

    if (!approved) return;

    try {
      setDeletingId(customer.id);

      const response = await api.delete(`/customers/${customer.id}`);

      showMessage(
        response.data.message || "Müşteri silindi",
        response.data.passive ? "warning" : "success"
      );

      await loadCustomers();
    } catch (err) {
      showMessage(
        err.response?.data?.message || "Müşteri silinemedi",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("tr-TR");

    if (!query) return customers;

    return customers.filter((customer) => {
      const text = [
        customer.id,
        customer.name,
        customer.phone,
        customer.address,
        customer.note,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("tr-TR");

      return text.includes(query);
    });
  }, [customers, search]);

  const summary = useMemo(() => {
    return {
      total: customers.length,
      withPhone: customers.filter((customer) => customer.phone).length,
      withAddress: customers.filter((customer) => customer.address).length,
      missingPhone: customers.filter((customer) => !customer.phone).length,
    };
  }, [customers]);

  const columns = [
    {
      field: "customer",
      headerName: "Müşteri",
      minWidth: 240,
      flex: 1.2,
      sortable: false,
      renderCell: (params) => (
        <Stack direction="row" spacing={1.3} alignItems="center">
          <Avatar
            sx={{
              width: 38,
              height: 38,
              fontSize: 13,
              fontWeight: 800,
              background:
                "linear-gradient(135deg, #1769ff 0%, #7357ff 100%)",
            }}
          >
            {params.row.name?.slice(0, 2).toLocaleUpperCase("tr-TR")}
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
              Müşteri No: #{params.row.id}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "phone",
      headerName: "Telefon",
      minWidth: 155,
      flex: 0.8,
      renderCell: (params) =>
        params.value ? (
          <Chip
            size="small"
            icon={<PhoneRoundedIcon />}
            label={params.value}
            variant="outlined"
          />
        ) : (
          <Typography color="text.secondary">—</Typography>
        ),
    },
    {
      field: "address",
      headerName: "Adres",
      minWidth: 230,
      flex: 1.2,
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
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
      field: "note",
      headerName: "Not",
      minWidth: 190,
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
      field: "createdAt",
      headerName: "Kayıt Tarihi",
      minWidth: 155,
      flex: 0.75,
      valueFormatter: (value) =>
        value ? new Date(value).toLocaleDateString("tr-TR") : "—",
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
          <Tooltip title="Müşteriyi düzenle">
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

          <Tooltip title="Müşteriyi sil">
            <span>
              <IconButton
                size="small"
                disabled={deletingId === params.row.id}
                onClick={() => deleteCustomer(params.row)}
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
          <Typography variant="h1">Müşteri Yönetimi</Typography>

          <Typography sx={{ mt: 0.8, color: "text.secondary" }}>
            Müşteri kayıtlarını ekleyin, düzenleyin ve stok geçmişini
            koruyarak güvenli şekilde yönetin.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Listeyi yenile">
            <IconButton
              onClick={loadCustomers}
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
            Yeni Müşteri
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
          title="Aktif müşteriler"
          value={summary.total}
          subtitle="Sistemde görünen müşteri"
          icon={PeopleAltRoundedIcon}
          color="#1769ff"
        />

        <SummaryCard
          title="Telefon kayıtlı"
          value={summary.withPhone}
          subtitle="Telefon numarası bulunan"
          icon={PhoneRoundedIcon}
          color="#16a36a"
        />

        <SummaryCard
          title="Adres kayıtlı"
          value={summary.withAddress}
          subtitle="Adres bilgisi bulunan"
          icon={LocationOnRoundedIcon}
          color="#7357ff"
        />

        <SummaryCard
          title="Eksik telefon"
          value={summary.missingPhone}
          subtitle="Telefon eklenmesi gereken"
          icon={PersonSearchRoundedIcon}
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
              <Typography variant="h2">Müşteri Listesi</Typography>

              <Typography sx={{ mt: 0.4, color: "text.secondary" }}>
                {filteredCustomers.length} müşteri gösteriliyor
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Ad, telefon, adres veya not ara..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              sx={{
                width: {
                  xs: "100%",
                  md: 360,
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
              rows={filteredCustomers}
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
                noRowsLabel: "Müşteri kaydı bulunamadı",
                noResultsOverlayLabel: "Aramaya uygun müşteri bulunamadı",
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
          <Stack direction="row" justifyContent="space-between">
            <Box>
              {editingCustomer ? "Müşteri Düzenle" : "Yeni Müşteri"}

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Müşteri iletişim ve adres bilgilerini girin.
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
              label="Müşteri adı"
              placeholder="Ad veya firma adı"
              value={form.name}
              onChange={(event) => updateForm("name", event.target.value)}
            />

            <TextField
              fullWidth
              label="Telefon"
              placeholder="05xx xxx xx xx"
              value={form.phone}
              onChange={(event) => updateForm("phone", event.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneRoundedIcon color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              multiline
              minRows={2}
              label="Adres"
              placeholder="Müşteri adresi"
              value={form.address}
              onChange={(event) => updateForm("address", event.target.value)}
            />

            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Not"
              placeholder="Müşteri hakkında özel notlar"
              value={form.note}
              onChange={(event) => updateForm("note", event.target.value)}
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
              : editingCustomer
                ? "Değişiklikleri Kaydet"
                : "Müşteriyi Kaydet"}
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