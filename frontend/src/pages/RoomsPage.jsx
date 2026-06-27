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
  LinearProgress,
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
import AcUnitRoundedIcon from "@mui/icons-material/AcUnitRounded";
import WarehouseRoundedIcon from "@mui/icons-material/WarehouseRounded";
import ScaleRoundedIcon from "@mui/icons-material/ScaleRounded";
import DonutLargeRoundedIcon from "@mui/icons-material/DonutLargeRounded";
import Inventory2RoundedIcon from "@mui/icons-material/Inventory2Rounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";

import api from "../api/axios";

const emptyForm = {
  name: "",
  capacityKg: "",
  description: "",
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString("tr-TR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleString("tr-TR");
}

function getRoomStatus(room) {
  if (
    room.occupancyRate === null ||
    room.occupancyRate === undefined
  ) {
    return {
      label: "Kapasite belirtilmedi",
      color: "default",
      progressColor: "#94a3b8",
    };
  }

  const rate = Number(room.occupancyRate || 0);

  if (rate >= 100) {
    return {
      label: "Kapasite aşıldı",
      color: "error",
      progressColor: "#df3c4f",
    };
  }

  if (rate >= 85) {
    return {
      label: "Dolmak üzere",
      color: "warning",
      progressColor: "#e69519",
    };
  }

  if (rate >= 60) {
    return {
      label: "Orta doluluk",
      color: "info",
      progressColor: "#058bd4",
    };
  }

  return {
    label: "Uygun",
    color: "success",
    progressColor: "#16a36a",
  };
}

function SummaryCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
}) {
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.4 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          spacing={2}
        >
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

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [search, setSearch] = useState("");

  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [detailsDialogOpen, setDetailsDialogOpen] =
    useState(false);
  const [roomDetails, setRoomDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] =
    useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState({
    open: false,
    text: "",
    severity: "success",
  });

  useEffect(() => {
    loadRooms();
  }, []);

  async function loadRooms() {
    try {
      setLoading(true);

      const response = await api.get("/rooms/summary");
      setRooms(response.data || []);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Depo odaları getirilemedi",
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
    setEditingRoom(null);
    setForm(emptyForm);
    setFormDialogOpen(true);
  }

  function openEditDialog(room) {
    setEditingRoom(room);

    setForm({
      name: room.name || "",
      capacityKg:
        room.capacityKg === null ||
        room.capacityKg === undefined
          ? ""
          : String(room.capacityKg),
      description: room.description || "",
    });

    setFormDialogOpen(true);
  }

  function closeFormDialog() {
    if (saving) return;

    setFormDialogOpen(false);
    setEditingRoom(null);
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

    const capacityKg =
      form.capacityKg === ""
        ? null
        : Number(form.capacityKg);

    if (!name) {
      showMessage("Depo/Oda adı zorunlu", "warning");
      return;
    }

    if (
      capacityKg !== null &&
      (!Number.isFinite(capacityKg) || capacityKg <= 0)
    ) {
      showMessage(
        "Kapasite sıfırdan büyük olmalı",
        "warning"
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name,
        capacityKg,
        description: form.description.trim() || null,
      };

      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, payload);
        showMessage(`${name} güncellendi.`);
      } else {
        await api.post("/rooms", payload);
        showMessage(`${name} depo odalarına eklendi.`);
      }

      const updatedRoomId = editingRoom?.id;

      setFormDialogOpen(false);
      setEditingRoom(null);
      setForm(emptyForm);

      await loadRooms();

      if (
        updatedRoomId &&
        roomDetails?.room?.id === updatedRoomId
      ) {
        await loadRoomDetails(updatedRoomId);
      }
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          (editingRoom
            ? "Depo/Oda güncellenemedi"
            : "Depo/Oda eklenemedi"),
        "error"
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteRoom(room) {
    const approved = window.confirm(
      `${room.name} isimli depo/odayı silmek istediğinize emin misiniz?\n\n` +
        "İçinde açık stok varsa silinemez. Geçmiş hareketi varsa pasife alınır."
    );

    if (!approved) return;

    try {
      setDeletingId(room.id);

      const response = await api.delete(`/rooms/${room.id}`);

      showMessage(
        response.data.message || "Depo/Oda silindi",
        response.data.passive ? "warning" : "success"
      );

      if (roomDetails?.room?.id === room.id) {
        setDetailsDialogOpen(false);
        setRoomDetails(null);
      }

      await loadRooms();
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Depo/Oda silinemedi",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function loadRoomDetails(roomId) {
    try {
      setDetailsLoading(true);
      setRoomDetails(null);

      const response = await api.get(
        `/rooms/${roomId}/open-stocks`
      );

      setRoomDetails(response.data);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Oda stokları getirilemedi",
        "error"
      );
    } finally {
      setDetailsLoading(false);
    }
  }

  async function openRoomDetails(room) {
    setDetailsDialogOpen(true);
    await loadRoomDetails(room.id);
  }

  function closeDetailsDialog() {
    setDetailsDialogOpen(false);
    setRoomDetails(null);
  }

  const filteredRooms = useMemo(() => {
    const query = search
      .trim()
      .toLocaleLowerCase("tr-TR");

    if (!query) return rooms;

    return rooms.filter((room) => {
      const text = [
        room.id,
        room.name,
        room.description,
        room.capacityKg,
        room.currentKg,
      ]
        .filter(
          (value) =>
            value !== null && value !== undefined
        )
        .join(" ")
        .toLocaleLowerCase("tr-TR");

      return text.includes(query);
    });
  }, [rooms, search]);

  const summary = useMemo(() => {
    const roomsWithCapacity = rooms.filter(
      (room) =>
        room.capacityKg !== null &&
        room.capacityKg !== undefined
    );

    const totalCapacity = roomsWithCapacity.reduce(
      (total, room) =>
        total + Number(room.capacityKg || 0),
      0
    );

    const totalCurrentKg = rooms.reduce(
      (total, room) =>
        total + Number(room.currentKg || 0),
      0
    );

    const averageOccupancy =
      roomsWithCapacity.length > 0
        ? roomsWithCapacity.reduce(
            (total, room) =>
              total +
              Number(room.occupancyRate || 0),
            0
          ) / roomsWithCapacity.length
        : 0;

    const criticalRooms = rooms.filter(
      (room) =>
        room.occupancyRate !== null &&
        Number(room.occupancyRate || 0) >= 85
    ).length;

    return {
      roomCount: rooms.length,
      totalCapacity,
      totalCurrentKg,
      averageOccupancy,
      criticalRooms,
    };
  }, [rooms]);

  const columns = [
    {
      field: "room",
      headerName: "Depo/Oda",
      minWidth: 250,
      flex: 1.2,
      sortable: false,
      renderCell: (params) => (
        <Stack
          direction="row"
          spacing={1.3}
          alignItems="center"
        >
          <Avatar
            variant="rounded"
            sx={{
              width: 42,
              height: 42,
              color: "#ffffff",
              background:
                "linear-gradient(135deg, #058bd4 0%, #1769ff 55%, #7357ff 100%)",
            }}
          >
            <AcUnitRoundedIcon fontSize="small" />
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
              Oda No: #{params.row.id}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: "description",
      headerName: "Açıklama",
      minWidth: 210,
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
      field: "capacityKg",
      headerName: "Kapasite",
      minWidth: 130,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontSize: 12.5 }}>
          {params.value !== null
            ? `${formatNumber(params.value)} KG`
            : "—"}
        </Typography>
      ),
    },
    {
      field: "currentKg",
      headerName: "Mevcut",
      minWidth: 125,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12.5,
            fontWeight: 760,
          }}
        >
          {formatNumber(params.value)} KG
        </Typography>
      ),
    },
    {
      field: "emptyCapacityKg",
      headerName: "Boş Kapasite",
      minWidth: 145,
      flex: 0.7,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => {
        if (
          params.value === null ||
          params.value === undefined
        ) {
          return "—";
        }

        const value = Number(params.value);

        return (
          <Typography
            sx={{
              fontSize: 12.5,
              fontWeight: value < 0 ? 760 : 500,
              color:
                value < 0
                  ? "error.main"
                  : "text.primary",
            }}
          >
            {value >= 0
              ? `${formatNumber(value)} KG`
              : `${formatNumber(
                  Math.abs(value)
                )} KG aşım`}
          </Typography>
        );
      },
    },
    {
      field: "occupancy",
      headerName: "Doluluk",
      minWidth: 210,
      flex: 1,
      sortable: false,
      renderCell: (params) => {
        const room = params.row;
        const status = getRoomStatus(room);

        const rate =
          room.occupancyRate === null ||
          room.occupancyRate === undefined
            ? 0
            : Number(room.occupancyRate || 0);

        const progressValue = Math.min(
          100,
          Math.max(0, rate)
        );

        return (
          <Box sx={{ width: "100%", pr: 1 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 0.7 }}
            >
              <Typography
                sx={{
                  fontSize: 11.5,
                  fontWeight: 730,
                }}
              >
                {room.occupancyRate === null ||
                room.occupancyRate === undefined
                  ? "Kapasite yok"
                  : `%${formatNumber(rate)}`}
              </Typography>

              <Chip
                size="small"
                label={status.label}
                color={status.color}
                variant="outlined"
                sx={{
                  height: 23,
                  fontSize: 9.5,
                }}
              />
            </Stack>

            <LinearProgress
              variant="determinate"
              value={progressValue}
              sx={{
                height: 7,
                "& .MuiLinearProgress-bar": {
                  background: status.progressColor,
                },
              }}
            />
          </Box>
        );
      },
    },
    {
      field: "actions",
      headerName: "İşlem",
      width: 155,
      sortable: false,
      filterable: false,
      align: "center",
      headerAlign: "center",
      renderCell: (params) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Odadaki açık stokları göster">
            <IconButton
              size="small"
              onClick={() =>
                openRoomDetails(params.row)
              }
              sx={{
                color: "info.main",
                backgroundColor: alpha(
                  "#058bd4",
                  0.07
                ),
              }}
            >
              <VisibilityRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Depo/Odayı düzenle">
            <IconButton
              size="small"
              onClick={() =>
                openEditDialog(params.row)
              }
              sx={{
                color: "primary.main",
                backgroundColor: alpha(
                  "#1769ff",
                  0.07
                ),
              }}
            >
              <EditRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Tooltip title="Depo/Odayı sil">
            <span>
              <IconButton
                size="small"
                disabled={
                  deletingId === params.row.id
                }
                onClick={() =>
                  deleteRoom(params.row)
                }
                sx={{
                  color: "error.main",
                  backgroundColor: alpha(
                    "#df3c4f",
                    0.07
                  ),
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

  const detailColumns = [
    {
      field: "receiptNo",
      headerName: "Giriş Fişi",
      minWidth: 115,
      flex: 0.6,
      renderCell: (params) => (
        <Typography
          sx={{
            fontSize: 12,
            fontWeight: 760,
          }}
        >
          #{params.value}
        </Typography>
      ),
    },
    {
      field: "date",
      headerName: "Giriş Tarihi",
      minWidth: 170,
      flex: 0.85,
      renderCell: (params) =>
        formatDate(params.value),
    },
    {
      field: "customerName",
      headerName: "Müşteri",
      minWidth: 180,
      flex: 1,
      valueGetter: (_, row) =>
        row.customer?.name || "—",
    },
    {
      field: "productName",
      headerName: "Ürün",
      minWidth: 170,
      flex: 0.9,
      valueGetter: (_, row) =>
        row.product?.name || "—",
    },
    {
      field: "remainingQuantity",
      headerName: "Kalan Miktar",
      minWidth: 145,
      flex: 0.7,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography sx={{ fontWeight: 740 }}>
          {formatNumber(params.value)}{" "}
          {params.row.unit ||
            params.row.product?.unit ||
            ""}
        </Typography>
      ),
    },
    {
      field: "remainingKg",
      headerName: "Kalan KG",
      minWidth: 125,
      flex: 0.65,
      align: "right",
      headerAlign: "right",
      renderCell: (params) => (
        <Typography
          sx={{
            fontWeight: 760,
            color: "primary.dark",
          }}
        >
          {formatNumber(params.value)} KG
        </Typography>
      ),
    },
  ];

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
          <Typography variant="h1">
            Depo Odaları
          </Typography>

          <Typography
            sx={{
              mt: 0.8,
              color: "text.secondary",
            }}
          >
            Soğuk depo odalarının kapasitesini,
            doluluğunu ve içindeki açık stokları yönetin.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Tooltip title="Oda bilgilerini yenile">
            <span>
              <IconButton
                onClick={loadRooms}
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
            </span>
          </Tooltip>

          <Button
            variant="contained"
            startIcon={<AddRoundedIcon />}
            onClick={openCreateDialog}
          >
            Yeni Depo/Oda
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
          title="Aktif odalar"
          value={summary.roomCount}
          subtitle="Kullanıma açık depo odası"
          icon={WarehouseRoundedIcon}
          color="#1769ff"
        />

        <SummaryCard
          title="Toplam kapasite"
          value={`${formatNumber(
            summary.totalCapacity
          )} KG`}
          subtitle="Kapasitesi tanımlı odalar"
          icon={ScaleRoundedIcon}
          color="#7357ff"
        />

        <SummaryCard
          title="Mevcut stok"
          value={`${formatNumber(
            summary.totalCurrentKg
          )} KG`}
          subtitle="Tüm odalardaki net miktar"
          icon={Inventory2RoundedIcon}
          color="#16a36a"
        />

        <SummaryCard
          title="Ortalama doluluk"
          value={`%${formatNumber(
            summary.averageOccupancy
          )}`}
          subtitle={`${summary.criticalRooms} oda kritik seviyede`}
          icon={DonutLargeRoundedIcon}
          color={
            summary.criticalRooms > 0
              ? "#e69519"
              : "#058bd4"
          }
        />
      </Box>

      <Card>
        <CardContent sx={{ p: 2.5 }}>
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
            sx={{ mb: 2 }}
          >
            <Box>
              <Typography variant="h2">
                Depo/Oda Listesi
              </Typography>

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                }}
              >
                {filteredRooms.length} depo/oda
                gösteriliyor
              </Typography>
            </Box>

            <TextField
              size="small"
              placeholder="Oda adı veya açıklama ara..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              sx={{
                width: {
                  xs: "100%",
                  md: 370,
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchRoundedIcon color="action" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Stack>

          <Box sx={{ height: 620, width: "100%" }}>
            <DataGrid
              rows={filteredRooms}
              columns={columns}
              loading={loading}
              disableRowSelectionOnClick
              rowHeight={78}
              pageSizeOptions={[10, 25, 50]}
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
                  "Depo/Oda kaydı bulunamadı",
                noResultsOverlayLabel:
                  "Aramaya uygun oda bulunamadı",
                footerRowSelected: (count) =>
                  `${count.toLocaleString()} satır seçildi`,
                footerTotalRows: "Toplam satır:",
                MuiTablePagination: {
                  labelRowsPerPage:
                    "Sayfa başına:",
                  labelDisplayedRows: ({
                    from,
                    to,
                    count,
                  }) => `${from}-${to} / ${count}`,
                },
              }}
            />
          </Box>
        </CardContent>
      </Card>

      <Dialog
        open={formDialogOpen}
        onClose={closeFormDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>
          <Stack
            direction="row"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              {editingRoom
                ? "Depo/Oda Düzenle"
                : "Yeni Depo/Oda"}

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Oda adı, kapasite ve kullanım
                açıklamasını girin.
              </Typography>
            </Box>

            <IconButton
              onClick={closeFormDialog}
              disabled={saving}
            >
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <Box
          component="form"
          onSubmit={handleSave}
          noValidate
        >
          <DialogContent>
            <Stack spacing={2} sx={{ pt: 1 }}>
              <TextField
                autoFocus
                required
                fullWidth
                label="Depo/Oda adı"
                placeholder="Örnek: Soğuk Oda 1"
                value={form.name}
                onChange={(event) =>
                  updateForm(
                    "name",
                    event.target.value
                  )
                }
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AcUnitRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <TextField
                fullWidth
                type="number"
                label="Kapasite"
                placeholder="Örnek: 10000"
                value={form.capacityKg}
                onChange={(event) =>
                  updateForm(
                    "capacityKg",
                    event.target.value
                  )
                }
                slotProps={{
                  htmlInput: {
                    min: 0,
                    step: 0.01,
                  },
                  input: {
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
                  },
                }}
                helperText="Boş bırakırsanız kapasite sınırı uygulanmaz."
              />

              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Açıklama"
                placeholder="Örnek: Süt ürünleri için ayrılmış oda"
                value={form.description}
                onChange={(event) =>
                  updateForm(
                    "description",
                    event.target.value
                  )
                }
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment
                        position="start"
                        sx={{
                          alignSelf: "flex-start",
                          mt: 1.5,
                        }}
                      >
                        <DescriptionRoundedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Stack>
          </DialogContent>

          <DialogActions>
            <Button
              type="button"
              onClick={closeFormDialog}
              disabled={saving}
            >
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
                : editingRoom
                  ? "Değişiklikleri Kaydet"
                  : "Depo/Odayı Kaydet"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog
        open={detailsDialogOpen}
        onClose={closeDetailsDialog}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>
          <Stack
            direction="row"
            justifyContent="space-between"
            spacing={2}
          >
            <Box>
              {roomDetails?.room?.name ||
                "Oda Stok Detayı"}

              <Typography
                sx={{
                  mt: 0.4,
                  color: "text.secondary",
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                Bu odada kalan açık stok girişleri.
              </Typography>
            </Box>

            <IconButton onClick={closeDetailsDialog}>
              <CloseRoundedIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          {detailsLoading && (
            <Alert severity="info">
              Oda stokları getiriliyor...
            </Alert>
          )}

          {!detailsLoading && roomDetails && (
            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(3, 1fr)",
                  },
                  gap: 1.5,
                }}
              >
                <Card>
                  <CardContent sx={{ p: 2 }}>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 11,
                      }}
                    >
                      Açık giriş fişi
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: 24,
                        fontWeight: 830,
                      }}
                    >
                      {roomDetails.summary
                        ?.openReceiptCount || 0}
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ p: 2 }}>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 11,
                      }}
                    >
                      Odadaki kalan KG
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: 24,
                        fontWeight: 830,
                        color: "primary.dark",
                      }}
                    >
                      {formatNumber(
                        roomDetails.summary
                          ?.remainingKg
                      )}{" "}
                      KG
                    </Typography>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent sx={{ p: 2 }}>
                    <Typography
                      sx={{
                        color: "text.secondary",
                        fontSize: 11,
                      }}
                    >
                      Oda kapasitesi
                    </Typography>

                    <Typography
                      sx={{
                        mt: 0.5,
                        fontSize: 24,
                        fontWeight: 830,
                      }}
                    >
                      {roomDetails.room.capacityKg !==
                      null
                        ? `${formatNumber(
                            roomDetails.room.capacityKg
                          )} KG`
                        : "Sınırsız"}
                    </Typography>
                  </CardContent>
                </Card>
              </Box>

              {roomDetails.summary?.totalsByUnit
                ?.length > 0 && (
                <Box>
                  <Typography
                    sx={{
                      mb: 1,
                      fontSize: 12,
                      fontWeight: 760,
                      color: "text.secondary",
                    }}
                  >
                    BİRİM TOPLAMLARI
                  </Typography>

                  <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    flexWrap="wrap"
                  >
                    {roomDetails.summary.totalsByUnit.map(
                      (item) => (
                        <Chip
                          key={item.unit}
                          color="primary"
                          variant="outlined"
                          label={`${formatNumber(
                            item.quantity
                          )} ${item.unit}`}
                        />
                      )
                    )}
                  </Stack>
                </Box>
              )}

              <Box
                sx={{
                  height: 460,
                  width: "100%",
                }}
              >
                <DataGrid
                  rows={roomDetails.items || []}
                  columns={detailColumns}
                  loading={detailsLoading}
                  disableRowSelectionOnClick
                  rowHeight={58}
                  pageSizeOptions={[10, 25, 50]}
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
                      "Bu odada açık stok bulunmuyor",
                    noResultsOverlayLabel:
                      "Uygun stok kaydı bulunamadı",
                    footerRowSelected: (count) =>
                      `${count.toLocaleString()} satır seçildi`,
                    footerTotalRows:
                      "Toplam satır:",
                    MuiTablePagination: {
                      labelRowsPerPage:
                        "Sayfa başına:",
                      labelDisplayedRows: ({
                        from,
                        to,
                        count,
                      }) =>
                        `${from}-${to} / ${count}`,
                    },
                  }}
                />
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={closeDetailsDialog}>
            Kapat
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