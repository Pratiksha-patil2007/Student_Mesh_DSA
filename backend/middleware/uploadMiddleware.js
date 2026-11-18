
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary");

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isPDF = file.mimetype === "application/pdf";
    const isImage = file.mimetype.startsWith("image/");

    return {
      folder: "studentmesh/chat-attachments",
      resource_type: isPDF ? "raw" : "image",
      public_id: `${Date.now()}-${file.originalname.replace(
        /[^a-zA-Z0-9.-]/g,
        "_"
      )}`,
    };
  },
});

const fileFilter = (req, file, callback) => {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(
      new Error("Only PDF, JPG, PNG and WEBP files are allowed."),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});

module.exports = upload;
