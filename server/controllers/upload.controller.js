const uploadImage = require("../utils/uploadImage");

const uploadFile = async (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }
  try {
    const uploadedUrls = [];
    for (const file of req.files) {
      const uploadedUrl = await uploadImage(file.buffer);
      uploadedUrls.push(uploadedUrl);
    }
    return res.json({
      message: "Files uploaded successfully",
      urls: uploadedUrls,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = { uploadFile };
