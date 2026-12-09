const multer = require("multer");
const path = require("path");
const fs = require("fs");

const dir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(dir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, dir),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${path.extname(file.originalname).toLowerCase()}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3 MB
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WEBP images are allowed"));
  },
});

// Optional single image in field "image". Plain JSON requests pass through untouched.
exports.uploadImage = (req, res, next) =>
  upload.single("image")(req, res, (err) => {
    if (err)
      return res.status(400).json({
        message: err.code === "LIMIT_FILE_SIZE" ? "Image must be smaller than 3 MB" : err.message,
      });
    next();
  });

// delete an uploaded file (seed images are never deleted)
exports.removeImage = (imagePath) => {
  if (!imagePath || !imagePath.startsWith("/uploads/") || imagePath.startsWith("/uploads/seed/")) return;
  fs.unlink(path.join(__dirname, "..", imagePath), () => {});
};
