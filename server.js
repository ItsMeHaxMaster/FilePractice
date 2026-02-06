import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 3000;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UPLOADS_DIR = path.join(__dirname, "uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log('Az "uploads" mappa letrehozva.');
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, `${uniqueSuffix}-${safeName}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith("image/")) {
    return cb(new Error("Csak kepfajlok engedelyezettek."));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

app.use("/uploads", express.static(UPLOADS_DIR));
app.use(express.static(__dirname));
app.use(express.json());

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      status: "error",
      message: "Nincs fajl kivalasztva!",
    });
  }

  res.status(201).json({
    status: "success",
    message: "Fajl sikeresen feltoltve",
    data: {
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
      size: req.file.size,
      uploadedAt: new Date().toISOString(),
    },
  });
});

app.get("/files", async (req, res) => {
  try {
    const entries = await fs.promises.readdir(UPLOADS_DIR, {
      withFileTypes: true,
    });

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const fileList = await Promise.all(
      entries
        .filter((entry) => entry.isFile())
        .map(async (entry) => {
          const filePath = path.join(UPLOADS_DIR, entry.name);
          const stats = await fs.promises.stat(filePath);

          return {
            name: entry.name,
            url: `${baseUrl}/uploads/${entry.name}`,
            uploadedAt: stats.mtime.toISOString(),
          };
        }),
    );

    res.json(fileList);
  } catch (error) {
    res.status(500).json({
      status: "error",
      message: "Nem sikerult beolvasni a mappat.",
    });
  }
});

app.delete("/files/:filename", async (req, res) => {
  const safeName = path.basename(req.params.filename);
  const filePath = path.join(UPLOADS_DIR, safeName);

  try {
    await fs.promises.stat(filePath);
    await fs.promises.unlink(filePath);

    res.json({
      status: "success",
      message: "Fajl torolve",
      data: { filename: safeName },
    });
  } catch (error) {
    if (error.code === "ENOENT") {
      return res.status(404).json({
        status: "error",
        message: "A fajl nem talalhato.",
      });
    }

    res.status(500).json({
      status: "error",
      message: "Nem sikerult torolni a fajlt.",
    });
  }
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        status: "error",
        message: "A fajl tul nagy. Maximum 5 MB engedelyezett.",
      });
    }
  }

  if (err) {
    return res.status(400).json({
      status: "error",
      message: err.message || "Ismeretlen hiba tortent.",
    });
  }

  next();
});

app.listen(PORT, () => {
  console.log(`A szerver fut: http://localhost:${PORT}`);
  console.log(`Feltoltes (POST): http://localhost:${PORT}/upload`);
  console.log(`Fajlok listaja (GET): http://localhost:${PORT}/files`);
});
