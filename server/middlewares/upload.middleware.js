const multer = require("multer");
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

const uploadHandle = (req, res, next) => {
    if(req.files && req.files.length > 0) next();
    else res.status(400).json({ message: "No files uploaded" });
};

module.exports = { upload, uploadHandle }