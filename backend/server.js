const express = require("express");
const path = require("path");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    application: "TAÇ Soğuk Depo",
    time: new Date().toISOString(),
  });
});

function parseOptionalNumber(value) {
  if (value === "" || value === null || value === undefined) {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : NaN;
}

function parseReportDate(value, endOfDay = false) {
  if (!value) return null;

  const text = String(value).trim();
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(text);

  const date = dateOnly
    ? new Date(`${text}T${endOfDay ? "23:59:59.999" : "00:00:00"}`)
    : new Date(text);

  return Number.isNaN(date.getTime()) ? null : date;
}

function createTotalsByUnit(items, quantityField) {
  const totals = new Map();

  for (const item of items) {
    const unit = item.unit || item.product?.unit || "BİRİMSİZ";
    const quantity = Number(item[quantityField] || 0);

    totals.set(unit, (totals.get(unit) || 0) + quantity);
  }

  return Array.from(totals.entries())
    .map(([unit, quantity]) => ({ unit, quantity }))
    .sort((a, b) => a.unit.localeCompare(b.unit, "tr"));
}

async function getOpenStockRows(filters = {}) {
  const where = {
    type: "ENTRY",
  };

  if (filters.customerId) {
    where.customerId = Number(filters.customerId);
  }

  if (filters.productId) {
    where.productId = Number(filters.productId);
  }

  if (filters.roomId) {
    where.roomId = Number(filters.roomId);
  }

  const entries = await prisma.stockTransaction.findMany({
    where,
    include: {
      customer: true,
      product: true,
      room: true,
    },
    orderBy: [
      { date: "asc" },
      { receiptNo: "asc" },
    ],
  });

  if (entries.length === 0) {
    return [];
  }

  const receiptNumbers = entries.map(
    (entry) => entry.receiptNo
  );

  const exits = await prisma.stockTransaction.findMany({
    where: {
      type: "EXIT",
      sourceReceiptNo: {
        in: receiptNumbers,
      },
    },
  });

  const exitsBySource = new Map();

  for (const exit of exits) {
    const sourceReceiptNo = Number(exit.sourceReceiptNo);

    const current = exitsBySource.get(sourceReceiptNo) || {
      quantity: 0,
      netKg: 0,
    };

    current.quantity += Number(exit.quantity || 0);
    current.netKg += Number(exit.netKg || 0);

    exitsBySource.set(sourceReceiptNo, current);
  }

  let result = entries
    .map((entry) => {
      const exited = exitsBySource.get(entry.receiptNo) || {
        quantity: 0,
        netKg: 0,
      };

      return {
        ...entry,
        exitedQuantity: exited.quantity,
        exitedKg: exited.netKg,
        remainingQuantity: Math.max(
          0,
          Number(entry.quantity || 0) - exited.quantity
        ),
        remainingKg: Math.max(
          0,
          Number(entry.netKg || 0) - exited.netKg
        ),
      };
    })
    .filter(
      (entry) =>
        entry.remainingQuantity > 0 ||
        entry.remainingKg > 0
    );

  const query = String(filters.q || "")
    .trim()
    .toLocaleLowerCase("tr-TR");

  if (query) {
    result = result.filter((entry) => {
      const searchText = [
        entry.receiptNo,
        entry.customer?.name,
        entry.customer?.phone,
        entry.customer?.address,
        entry.product?.name,
        entry.product?.barcode,
        entry.room?.name,
        entry.plate,
        entry.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("tr-TR");

      return searchText.includes(query);
    });
  }

  return result;
}

async function getRoomCurrentKg(roomId) {
  const rows = await prisma.stockTransaction.findMany({
    where: {
      roomId: Number(roomId),
    },
    select: {
      type: true,
      netKg: true,
    },
  });

  return rows.reduce((total, row) => {
    const kg = Number(row.netKg || 0);

    return row.type === "ENTRY"
      ? total + kg
      : total - kg;
  }, 0);
}

/* =====================================================
   SIRADAKİ FİŞ NUMARASI
===================================================== */

app.get("/api/next-receipt-no", async (req, res) => {
  try {
    const last = await prisma.stockTransaction.findFirst({
      orderBy: {
        receiptNo: "desc",
      },
    });

    res.json({
      receiptNo: last ? last.receiptNo + 1 : 100001,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Sıradaki fiş numarası alınamadı",
    });
  }
});

/* =====================================================
   FİŞ NUMARASI KONTROLÜ
===================================================== */

app.get(
  "/api/check-receipt-no/:receiptNo",
  async (req, res) => {
    try {
      const receiptNo = Number(req.params.receiptNo);

      if (
        !Number.isInteger(receiptNo) ||
        receiptNo <= 0
      ) {
        return res.status(400).json({
          message: "Geçerli bir fiş numarası gir",
        });
      }

      const transaction =
        await prisma.stockTransaction.findUnique({
          where: {
            receiptNo,
          },
          select: {
            id: true,
            type: true,
            receiptNo: true,
            date: true,
            customer: {
              select: {
                id: true,
                name: true,
              },
            },
            product: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        });

      res.json({
        available: !transaction,
        transaction: transaction || null,
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Fiş numarası kontrol edilemedi",
      });
    }
  }
);

/* =====================================================
   MÜŞTERİLER
===================================================== */

app.get("/api/customers/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();

    const customers = await prisma.customer.findMany({
      where: {
        isActive: true,
        OR: [
          {
            name: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            phone: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            address: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            note: {
              contains: q,
              mode: "insensitive",
            },
          },
        ],
      },
      orderBy: {
        id: "desc",
      },
      take: 20,
    });

    res.json(customers);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Müşteri araması yapılamadı",
    });
  }
});

app.get("/api/customers", async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    res.json(customers);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Müşteriler getirilemedi",
    });
  }
});

app.post("/api/customers", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    if (!name) {
      return res.status(400).json({
        message: "Müşteri adı zorunlu",
      });
    }

    const customer = await prisma.customer.create({
      data: {
        name,
        phone: req.body.phone
          ? String(req.body.phone).trim()
          : null,
        address: req.body.address
          ? String(req.body.address).trim()
          : null,
        note: req.body.note
          ? String(req.body.note).trim()
          : null,
        isActive: true,
      },
    });

    res.status(201).json(customer);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Müşteri eklenemedi",
    });
  }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body.name || "").trim();

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz müşteri numarası",
      });
    }

    if (!name) {
      return res.status(400).json({
        message: "Müşteri adı zorunlu",
      });
    }

    const existingCustomer =
      await prisma.customer.findUnique({
        where: {
          id,
        },
      });

    if (!existingCustomer) {
      return res.status(404).json({
        message: "Müşteri bulunamadı",
      });
    }

    const customer = await prisma.customer.update({
      where: {
        id,
      },
      data: {
        name,
        phone: req.body.phone
          ? String(req.body.phone).trim()
          : null,
        address: req.body.address
          ? String(req.body.address).trim()
          : null,
        note: req.body.note
          ? String(req.body.note).trim()
          : null,
      },
    });

    res.json(customer);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Müşteri güncellenemedi",
    });
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz müşteri numarası",
      });
    }

    const customer = await prisma.customer.findUnique({
      where: {
        id,
      },
      include: {
        transactions: {
          select: {
            id: true,
          },
          take: 1,
        },
        entries: {
          select: {
            id: true,
          },
          take: 1,
        },
        exits: {
          select: {
            id: true,
          },
          take: 1,
        },
      },
    });

    if (!customer) {
      return res.status(404).json({
        message: "Müşteri bulunamadı",
      });
    }

    const hasHistory =
      customer.transactions.length > 0 ||
      customer.entries.length > 0 ||
      customer.exits.length > 0;

    if (hasHistory) {
      await prisma.customer.update({
        where: {
          id,
        },
        data: {
          isActive: false,
        },
      });

      return res.json({
        message:
          "Müşterinin geçmiş stok hareketleri bulunduğu için tamamen silinmedi. Müşteri pasife alındı.",
        passive: true,
      });
    }

    await prisma.customer.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Müşteri tamamen silindi.",
      passive: false,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Müşteri silinemedi",
    });
  }
});

/* =====================================================
   ÜRÜNLER
===================================================== */

app.get("/api/products/search", async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();

    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          {
            name: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            barcode: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            unit: {
              contains: q,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: q,
              mode: "insensitive",
            },
          },
        ],
      },
      orderBy: {
        id: "desc",
      },
      take: 20,
    });

    res.json(products);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Ürün araması yapılamadı",
    });
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    res.json(products);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Ürünler getirilemedi",
    });
  }
});

app.post("/api/products", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    const unit = String(req.body.unit || "")
      .trim()
      .toLocaleUpperCase("tr-TR");

    const purchasePrice = Number(
      req.body.purchasePrice || 0
    );

    const salePrice = Number(
      req.body.salePrice || 0
    );

    if (!name) {
      return res.status(400).json({
        message: "Ürün adı zorunlu",
      });
    }

    if (!unit) {
      return res.status(400).json({
        message: "Ürün birimi zorunlu",
      });
    }

    if (
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      !Number.isFinite(salePrice) ||
      salePrice < 0
    ) {
      return res.status(400).json({
        message: "Ürün fiyatları geçersiz",
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        barcode: req.body.barcode
          ? String(req.body.barcode).trim()
          : null,
        unit,
        purchasePrice,
        salePrice,
        description: req.body.description
          ? String(req.body.description).trim()
          : null,
        isActive: true,
      },
    });

    res.status(201).json(product);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Ürün eklenemedi",
    });
  }
});

app.put("/api/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body.name || "").trim();

    const unit = String(req.body.unit || "")
      .trim()
      .toLocaleUpperCase("tr-TR");

    const purchasePrice = Number(
      req.body.purchasePrice || 0
    );

    const salePrice = Number(
      req.body.salePrice || 0
    );

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz ürün numarası",
      });
    }

    if (!name) {
      return res.status(400).json({
        message: "Ürün adı zorunlu",
      });
    }

    if (!unit) {
      return res.status(400).json({
        message: "Ürün birimi zorunlu",
      });
    }

    if (
      !Number.isFinite(purchasePrice) ||
      purchasePrice < 0 ||
      !Number.isFinite(salePrice) ||
      salePrice < 0
    ) {
      return res.status(400).json({
        message: "Ürün fiyatları geçersiz",
      });
    }

    const existingProduct =
      await prisma.product.findUnique({
        where: {
          id,
        },
      });

    if (!existingProduct) {
      return res.status(404).json({
        message: "Ürün bulunamadı",
      });
    }

    const product = await prisma.product.update({
      where: {
        id,
      },
      data: {
        name,
        barcode: req.body.barcode
          ? String(req.body.barcode).trim()
          : null,
        unit,
        purchasePrice,
        salePrice,
        description: req.body.description
          ? String(req.body.description).trim()
          : null,
      },
    });

    res.json(product);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Ürün güncellenemedi",
    });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz ürün numarası",
      });
    }

    const product = await prisma.product.findUnique({
      where: {
        id,
      },
      include: {
        transactions: {
          select: {
            id: true,
          },
          take: 1,
        },
        entryItems: {
          select: {
            id: true,
          },
          take: 1,
        },
        exitItems: {
          select: {
            id: true,
          },
          take: 1,
        },
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Ürün bulunamadı",
      });
    }

    const hasHistory =
      product.transactions.length > 0 ||
      product.entryItems.length > 0 ||
      product.exitItems.length > 0;

    if (hasHistory) {
      await prisma.product.update({
        where: {
          id,
        },
        data: {
          isActive: false,
        },
      });

      return res.json({
        message:
          "Ürünün geçmiş stok hareketleri bulunduğu için tamamen silinmedi. Ürün pasife alındı.",
        passive: true,
      });
    }

    await prisma.product.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Ürün tamamen silindi.",
      passive: false,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Ürün silinemedi",
    });
  }
});

/* =====================================================
   DEPOLAR / ODALAR
===================================================== */

app.get("/api/rooms", async (req, res) => {
  try {
    const includeInactive =
      req.query.includeInactive === "true";

    const rooms = await prisma.room.findMany({
      where: includeInactive
        ? undefined
        : {
            isActive: true,
          },
      orderBy: {
        id: "desc",
      },
    });

    res.json(rooms);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Depolar getirilemedi",
    });
  }
});

app.get("/api/rooms/summary", async (req, res) => {
  try {
    const rooms = await prisma.room.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        id: "desc",
      },
    });

    const result = await Promise.all(
      rooms.map(async (room) => {
        const currentKg = Math.max(
          0,
          await getRoomCurrentKg(room.id)
        );

        const capacityKg =
          room.capacityKg === null
            ? null
            : Number(room.capacityKg);

        const emptyCapacityKg =
          capacityKg === null
            ? null
            : capacityKg - currentKg;

        const occupancyRate =
          capacityKg && capacityKg > 0
            ? (currentKg / capacityKg) * 100
            : null;

        return {
          ...room,
          currentKg,
          emptyCapacityKg,
          occupancyRate,
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Depo doluluk bilgileri getirilemedi",
    });
  }
});

app.get(
  "/api/rooms/:id/open-stocks",
  async (req, res) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Geçersiz depo/oda numarası",
        });
      }

      const room = await prisma.room.findUnique({
        where: {
          id,
        },
      });

      if (!room) {
        return res.status(404).json({
          message: "Depo/Oda bulunamadı",
        });
      }

      const items = await getOpenStockRows({
        roomId: id,
      });

      res.json({
        room,
        items,
        summary: {
          openReceiptCount: items.length,
          remainingKg: items.reduce(
            (total, item) =>
              total + Number(item.remainingKg || 0),
            0
          ),
          totalsByUnit: createTotalsByUnit(
            items,
            "remainingQuantity"
          ),
        },
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Oda stokları getirilemedi",
      });
    }
  }
);

app.post("/api/rooms", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    const description = String(
      req.body.description || ""
    ).trim();

    const capacityKg = parseOptionalNumber(
      req.body.capacityKg
    );

    if (!name) {
      return res.status(400).json({
        message: "Depo/Oda adı zorunlu",
      });
    }

    if (
      Number.isNaN(capacityKg) ||
      (capacityKg !== null && capacityKg <= 0)
    ) {
      return res.status(400).json({
        message: "Kapasite sıfırdan büyük olmalı",
      });
    }

    const sameNameRoom = await prisma.room.findFirst({
      where: {
        isActive: true,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if (sameNameRoom) {
      return res.status(400).json({
        message:
          "Bu isimde aktif bir depo/oda zaten bulunuyor",
      });
    }

    const room = await prisma.room.create({
      data: {
        name,
        capacityKg,
        description: description || null,
        isActive: true,
      },
    });

    res.status(201).json(room);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Depo/Oda eklenemedi",
    });
  }
});

app.put("/api/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const name = String(req.body.name || "").trim();

    const description = String(
      req.body.description || ""
    ).trim();

    const capacityKg = parseOptionalNumber(
      req.body.capacityKg
    );

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz depo/oda numarası",
      });
    }

    if (!name) {
      return res.status(400).json({
        message: "Depo/Oda adı zorunlu",
      });
    }

    if (
      Number.isNaN(capacityKg) ||
      (capacityKg !== null && capacityKg <= 0)
    ) {
      return res.status(400).json({
        message: "Kapasite sıfırdan büyük olmalı",
      });
    }

    const existingRoom = await prisma.room.findUnique({
      where: {
        id,
      },
    });

    if (!existingRoom) {
      return res.status(404).json({
        message: "Depo/Oda bulunamadı",
      });
    }

    const sameNameRoom = await prisma.room.findFirst({
      where: {
        id: {
          not: id,
        },
        isActive: true,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if (sameNameRoom) {
      return res.status(400).json({
        message:
          "Bu isimde başka bir aktif depo/oda bulunuyor",
      });
    }

    const room = await prisma.room.update({
      where: {
        id,
      },
      data: {
        name,
        capacityKg,
        description: description || null,
      },
    });

    res.json(room);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Depo/Oda güncellenemedi",
    });
  }
});

app.delete("/api/rooms/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Geçersiz depo/oda numarası",
      });
    }

    const room = await prisma.room.findUnique({
      where: {
        id,
      },
    });

    if (!room) {
      return res.status(404).json({
        message: "Depo/Oda bulunamadı",
      });
    }

    const openStocks = await getOpenStockRows({
      roomId: id,
    });

    if (openStocks.length > 0) {
      return res.status(400).json({
        message:
          "Bu odanın içinde hâlâ açık stok bulunduğu için silinemez.",
      });
    }

    const [
      transactionCount,
      entryItemCount,
      exitItemCount,
    ] = await Promise.all([
      prisma.stockTransaction.count({
        where: {
          roomId: id,
        },
      }),
      prisma.stockEntryItem.count({
        where: {
          roomId: id,
        },
      }),
      prisma.stockExitItem.count({
        where: {
          roomId: id,
        },
      }),
    ]);

    const hasHistory =
      transactionCount > 0 ||
      entryItemCount > 0 ||
      exitItemCount > 0;

    if (hasHistory) {
      await prisma.room.update({
        where: {
          id,
        },
        data: {
          isActive: false,
        },
      });

      return res.json({
        message:
          "Odanın geçmiş stok hareketleri bulunduğu için tamamen silinmedi. Oda pasife alındı.",
        passive: true,
      });
    }

    await prisma.room.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Depo/Oda tamamen silindi.",
      passive: false,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Depo/Oda silinemedi",
    });
  }
});

/* =====================================================
   STOK DURUMU
===================================================== */

app.get("/api/stocks/open", async (req, res) => {
  try {
    const customerId = req.query.customerId
      ? Number(req.query.customerId)
      : null;

    const productId = req.query.productId
      ? Number(req.query.productId)
      : null;

    const roomId = req.query.roomId
      ? Number(req.query.roomId)
      : null;

    const items = await getOpenStockRows({
      customerId,
      productId,
      roomId,
      q: req.query.q,
    });

    res.json({
      items,
      summary: {
        openReceiptCount: items.length,

        remainingKg: items.reduce(
          (total, item) =>
            total + Number(item.remainingKg || 0),
          0
        ),

        totalsByUnit: createTotalsByUnit(
          items,
          "remainingQuantity"
        ),

        customerCount: new Set(
          items.map((item) => item.customerId)
        ).size,

        productCount: new Set(
          items.map((item) => item.productId)
        ).size,

        roomCount: new Set(
          items
            .map((item) => item.roomId)
            .filter((id) => id !== null)
        ).size,
      },
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Stok durumu getirilemedi",
    });
  }
});

/* Eski sayfalarla uyumluluk */
app.get("/api/stocks", async (req, res) => {
  try {
    const items = await getOpenStockRows({
      q: req.query.q,
    });

    res.json(items);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Stoklar getirilemedi",
    });
  }
});

/* =====================================================
   RAPORLAMA
===================================================== */

app.get(
  "/api/reports/transactions",
  async (req, res) => {
    try {
      const where = {};

      if (["ENTRY", "EXIT"].includes(req.query.type)) {
        where.type = req.query.type;
      }

      if (req.query.customerId) {
        where.customerId = Number(
          req.query.customerId
        );
      }

      if (req.query.productId) {
        where.productId = Number(
          req.query.productId
        );
      }

      if (req.query.roomId) {
        where.roomId = Number(req.query.roomId);
      }

      const fromDate = parseReportDate(
        req.query.from,
        false
      );

      const toDate = parseReportDate(
        req.query.to,
        true
      );

      if (req.query.from && !fromDate) {
        return res.status(400).json({
          message: "Başlangıç tarihi geçersiz",
        });
      }

      if (req.query.to && !toDate) {
        return res.status(400).json({
          message: "Bitiş tarihi geçersiz",
        });
      }

      if (fromDate || toDate) {
        where.date = {};

        if (fromDate) {
          where.date.gte = fromDate;
        }

        if (toDate) {
          where.date.lte = toDate;
        }
      }

      let transactions =
        await prisma.stockTransaction.findMany({
          where,
          include: {
            customer: true,
            product: true,
            room: true,
          },
          orderBy: [
            {
              date: "desc",
            },
            {
              id: "desc",
            },
          ],
        });

      const query = String(req.query.q || "")
        .trim()
        .toLocaleLowerCase("tr-TR");

      if (query) {
        transactions = transactions.filter((row) => {
          const searchText = [
            row.receiptNo,
            row.sourceReceiptNo,
            row.customer?.name,
            row.customer?.phone,
            row.product?.name,
            row.product?.barcode,
            row.room?.name,
            row.plate,
            row.description,
          ]
            .filter(Boolean)
            .join(" ")
            .toLocaleLowerCase("tr-TR");

          return searchText.includes(query);
        });
      }

      const entries = transactions.filter(
        (row) => row.type === "ENTRY"
      );

      const exits = transactions.filter(
        (row) => row.type === "EXIT"
      );

      const entryKg = entries.reduce(
        (total, row) =>
          total + Number(row.netKg || 0),
        0
      );

      const exitKg = exits.reduce(
        (total, row) =>
          total + Number(row.netKg || 0),
        0
      );

      res.json({
        transactions,
        summary: {
          transactionCount: transactions.length,
          entryCount: entries.length,
          exitCount: exits.length,
          entryKg,
          exitKg,
          netKg: entryKg - exitKg,

          entryTotal: entries.reduce(
            (total, row) =>
              total + Number(row.totalPrice || 0),
            0
          ),

          exitTotal: exits.reduce(
            (total, row) =>
              total + Number(row.totalPrice || 0),
            0
          ),

          entryTotalsByUnit: createTotalsByUnit(
            entries,
            "quantity"
          ),

          exitTotalsByUnit: createTotalsByUnit(
            exits,
            "quantity"
          ),
        },
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Rapor oluşturulamadı",
      });
    }
  }
);

/* =====================================================
   YEDEKLEME
===================================================== */

app.get("/api/backup/summary", async (req, res) => {
  try {
    const [
      customerCount,
      productCount,
      roomCount,
      transactionCount,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.product.count(),
      prisma.room.count(),
      prisma.stockTransaction.count(),
    ]);

    res.json({
      customerCount,
      productCount,
      roomCount,
      transactionCount,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Yedek özeti hazırlanamadı",
    });
  }
});

app.get("/api/backup/export", async (req, res) => {
  try {
    const [
      customers,
      products,
      rooms,
      stockTransactions,
      stockEntries,
      stockEntryItems,
      stockExits,
      stockExitItems,
    ] = await Promise.all([
      prisma.customer.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.product.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.room.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.stockTransaction.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.stockEntry.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.stockEntryItem.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.stockExit.findMany({
        orderBy: {
          id: "asc",
        },
      }),

      prisma.stockExitItem.findMany({
        orderBy: {
          id: "asc",
        },
      }),
    ]);

    const exportedAt = new Date();

    const timestamp = exportedAt
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);

    const backup = {
      app: "TAÇ SOĞUK DEPO",
      schemaVersion: 1,
      exportedAt: exportedAt.toISOString(),
      data: {
        customers,
        products,
        rooms,
        stockTransactions,
        stockEntries,
        stockEntryItems,
        stockExits,
        stockExitItems,
      },
    };

    res.setHeader(
      "Content-Type",
      "application/json; charset=utf-8"
    );

    res.setHeader(
      "Content-Disposition",
      `attachment; filename="soguk-depo-yedek-${timestamp}.json"`
    );

    res.status(200).send(
      JSON.stringify(backup, null, 2)
    );
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Yedek dosyası oluşturulamadı",
    });
  }
});

/* =====================================================
   STOK HAREKETLERİ
===================================================== */

app.get(
  "/api/stock-transactions/receipt/:receiptNo",
  async (req, res) => {
    try {
      const receiptNo = Number(req.params.receiptNo);

      if (
        !Number.isInteger(receiptNo) ||
        receiptNo <= 0
      ) {
        return res.status(400).json({
          message: "Geçerli bir fiş numarası gir",
        });
      }

      const row =
        await prisma.stockTransaction.findUnique({
          where: {
            receiptNo,
          },
          include: {
            customer: true,
            product: true,
            room: true,
          },
        });

      if (!row) {
        return res.status(404).json({
          message: "Fiş bulunamadı",
        });
      }

      if (row.type !== "ENTRY") {
        return res.json(row);
      }

      const exits =
        await prisma.stockTransaction.findMany({
          where: {
            type: "EXIT",
            sourceReceiptNo: row.receiptNo,
          },
        });

      const exitedQuantity = exits.reduce(
        (sum, exit) =>
          sum + Number(exit.quantity || 0),
        0
      );

      const exitedKg = exits.reduce(
        (sum, exit) =>
          sum + Number(exit.netKg || 0),
        0
      );

      res.json({
        ...row,
        remainingQuantity: Math.max(
          0,
          Number(row.quantity || 0) -
            exitedQuantity
        ),
        remainingKg: Math.max(
          0,
          Number(row.netKg || 0) - exitedKg
        ),
      });
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Fiş aranırken hata oluştu",
      });
    }
  }
);

app.get(
  "/api/customer-open-stocks/:customerId",
  async (req, res) => {
    try {
      const customerId = Number(
        req.params.customerId
      );

      if (
        !Number.isInteger(customerId) ||
        customerId <= 0
      ) {
        return res.status(400).json({
          message: "Geçersiz müşteri numarası",
        });
      }

      const result = await getOpenStockRows({
        customerId,
      });

      res.json(result);
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message: "Açık stoklar getirilemedi",
      });
    }
  }
);

app.get(
  "/api/stock-transactions",
  async (req, res) => {
    try {
      const rows =
        await prisma.stockTransaction.findMany({
          include: {
            customer: true,
            product: true,
            room: true,
          },
          orderBy: {
            id: "desc",
          },
        });

      res.json(rows);
    } catch (err) {
      console.error(err);

      res.status(500).json({
        message:
          "Stok hareketleri getirilemedi",
      });
    }
  }
);

app.post(
  "/api/stock-transactions",
  async (req, res) => {
    try {
      const type = req.body.type;
      const receiptNo = Number(req.body.receiptNo);

      let customerId = Number(
        req.body.customerId
      );

      let productId = Number(
        req.body.productId
      );

      let roomId = req.body.roomId
        ? Number(req.body.roomId)
        : null;

      const quantity = Number(
        req.body.quantity || 0
      );

      const netKg = Number(
        req.body.netKg || 0
      );

      const unitPrice = Number(
        req.body.unitPrice || 0
      );

      const sourceReceiptNo =
        req.body.sourceReceiptNo
          ? Number(req.body.sourceReceiptNo)
          : null;

      const transactionDate = req.body.date
        ? new Date(req.body.date)
        : new Date();

      if (
        Number.isNaN(transactionDate.getTime())
      ) {
        return res.status(400).json({
          message: "Geçersiz tarih ve saat",
        });
      }

      if (
        !Number.isInteger(receiptNo) ||
        receiptNo <= 0
      ) {
        return res.status(400).json({
          message: "Fiş numarası zorunlu",
        });
      }

      if (
        !["ENTRY", "EXIT"].includes(type)
      ) {
        return res.status(400).json({
          message:
            "Geçersiz stok hareketi türü",
        });
      }

      if (!customerId) {
        return res.status(400).json({
          message: "Müşteri zorunlu",
        });
      }

      if (!productId) {
        return res.status(400).json({
          message: "Ürün zorunlu",
        });
      }

      if (
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          message:
            "Miktar sıfırdan büyük olmalı",
        });
      }

      if (
        !Number.isFinite(netKg) ||
        netKg < 0
      ) {
        return res.status(400).json({
          message: "Net KG geçersiz",
        });
      }

      if (
        !Number.isFinite(unitPrice) ||
        unitPrice < 0
      ) {
        return res.status(400).json({
          message: "Birim fiyat geçersiz",
        });
      }

      if (
        type === "ENTRY" &&
        !roomId
      ) {
        return res.status(400).json({
          message:
            "Mal girişinde depo/oda zorunlu",
        });
      }

      if (
        type === "EXIT" &&
        !sourceReceiptNo
      ) {
        return res.status(400).json({
          message:
            "Çıkış işleminde giriş fişi zorunlu",
        });
      }

      const existingReceipt =
        await prisma.stockTransaction.findUnique({
          where: {
            receiptNo,
          },
        });

      if (existingReceipt) {
        return res.status(400).json({
          message:
            "Bu fiş numarası zaten kullanılmış",
        });
      }

      let customer =
        await prisma.customer.findUnique({
          where: {
            id: customerId,
          },
        });

      let product =
        await prisma.product.findUnique({
          where: {
            id: productId,
          },
        });

      if (!customer) {
        return res.status(400).json({
          message: "Müşteri bulunamadı",
        });
      }

      if (!product) {
        return res.status(400).json({
          message: "Ürün bulunamadı",
        });
      }

      let capacityWarning = null;

      if (type === "ENTRY") {
        if (!customer.isActive) {
          return res.status(400).json({
            message: "Müşteri pasif durumda",
          });
        }

        if (!product.isActive) {
          return res.status(400).json({
            message: "Ürün pasif durumda",
          });
        }

        const room =
          await prisma.room.findUnique({
            where: {
              id: roomId,
            },
          });

        if (!room || !room.isActive) {
          return res.status(400).json({
            message:
              "Depo/Oda bulunamadı veya pasif durumda",
          });
        }

        if (
          room.capacityKg &&
          netKg > 0
        ) {
          const currentKg = Math.max(
            0,
            await getRoomCurrentKg(room.id)
          );

          const newTotalKg =
            currentKg + netKg;

          if (
            newTotalKg >
            Number(room.capacityKg)
          ) {
            capacityWarning =
              `${room.name} kapasitesi ` +
              `${(
                newTotalKg -
                Number(room.capacityKg)
              ).toLocaleString("tr-TR")} ` +
              `KG aşılacaktır.`;
          }
        }
      }

      if (type === "EXIT") {
        const sourceEntry =
          await prisma.stockTransaction.findUnique({
            where: {
              receiptNo: sourceReceiptNo,
            },
            include: {
              customer: true,
              product: true,
              room: true,
            },
          });

        if (
          !sourceEntry ||
          sourceEntry.type !== "ENTRY"
        ) {
          return res.status(400).json({
            message:
              "Geçerli bir giriş fişi bulunamadı",
          });
        }

        const previousExits =
          await prisma.stockTransaction.findMany({
            where: {
              type: "EXIT",
              sourceReceiptNo,
            },
          });

        const exitedQuantity =
          previousExits.reduce(
            (sum, exit) =>
              sum +
              Number(exit.quantity || 0),
            0
          );

        const exitedKg =
          previousExits.reduce(
            (sum, exit) =>
              sum + Number(exit.netKg || 0),
            0
          );

        const remainingQuantity =
          Number(sourceEntry.quantity || 0) -
          exitedQuantity;

        const remainingKg =
          Number(sourceEntry.netKg || 0) -
          exitedKg;

        if (
          remainingQuantity <= 0 &&
          remainingKg <= 0
        ) {
          return res.status(400).json({
            message:
              "Bu giriş fişinde çıkartılabilecek stok kalmamıştır",
          });
        }

        if (
          quantity > remainingQuantity
        ) {
          return res.status(400).json({
            message:
              `Çıkış miktarı kalan miktardan ` +
              `büyük olamaz. Kalan: ` +
              `${remainingQuantity}`,
          });
        }

        const sourceUnit =
          sourceEntry.unit ||
          sourceEntry.product?.unit ||
          "";

        if (
          sourceUnit === "KG" &&
          (
            netKg <= 0 ||
            netKg > remainingKg
          )
        ) {
          return res.status(400).json({
            message:
              `Çıkış KG değeri geçersiz. ` +
              `Kalan KG: ${remainingKg}`,
          });
        }

        if (
          sourceUnit !== "KG" &&
          netKg > 0 &&
          netKg > remainingKg
        ) {
          return res.status(400).json({
            message:
              `Çıkış KG değeri kalan KG'den ` +
              `büyük olamaz. Kalan KG: ` +
              `${remainingKg}`,
          });
        }

        customerId =
          sourceEntry.customerId;

        productId =
          sourceEntry.productId;

        roomId =
          sourceEntry.roomId;

        customer =
          sourceEntry.customer;

        product =
          sourceEntry.product;

        if (!customer || !product) {
          return res.status(400).json({
            message:
              "Giriş fişine bağlı müşteri veya ürün bulunamadı",
          });
        }
      }

      const unit =
        product.unit || null;

      const calculationAmount =
        unit === "KG"
          ? netKg || quantity
          : quantity;

      const totalPrice =
        calculationAmount * unitPrice;

      const row =
        await prisma.stockTransaction.create({
          data: {
            type,
            receiptNo,
            date: transactionDate,
            sourceReceiptNo,
            customerId,
            productId,
            roomId,
            plate:
              req.body.plate || null,
            caseType:
              req.body.caseType || null,
            quantity,
            unit,
            netKg,
            unitPrice,
            totalPrice,
            description:
              req.body.description || null,
          },
          include: {
            customer: true,
            product: true,
            room: true,
          },
        });

      res.status(201).json({
        ...row,
        warning: capacityWarning,
      });
    } catch (err) {
      console.error(err);

      if (err.code === "P2002") {
        return res.status(400).json({
          message:
            "Bu fiş numarası zaten kullanılmış",
        });
      }

      res.status(500).json({
        message:
          "Kayıt sırasında hata oluştu",
      });
    }
  }
);

/* =====================================================
   FRONTEND VE ÜRETİM SUNUCUSU
===================================================== */

const FRONTEND_DIST = path.join(
  __dirname,
  "../frontend/dist"
);

app.use(
  express.static(FRONTEND_DIST, {
    index: false,
    maxAge: "1d",
  })
);

/*
  React Router adresleri doğrudan açıldığında
  frontend index.html dosyasını gönder.
*/
app.use((req, res, next) => {
  if (
    req.method !== "GET" ||
    req.path.startsWith("/api/")
  ) {
    return next();
  }

  return res.sendFile(
    path.join(FRONTEND_DIST, "index.html")
  );
});

/*
  Tanımlanmamış API adresleri için JSON hata cevabı.
*/
app.use((req, res) => {
  res.status(404).json({
    message: "İstenen adres bulunamadı",
  });
});

const PORT = Number(process.env.PORT || 5001);
const HOST = process.env.HOST || "127.0.0.1";

const server = app.listen(PORT, HOST, () => {
  console.log(
    `TAÇ Soğuk Depo çalışıyor: http://${HOST}:${PORT}`
  );
});

async function shutdown(signal) {
  console.log(`${signal} alındı. Sunucu kapatılıyor...`);

  server.close(async () => {
    try {
      await prisma.$disconnect();
    } finally {
      process.exit(0);
    }
  });

  setTimeout(() => {
    process.exit(1);
  }, 10000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

