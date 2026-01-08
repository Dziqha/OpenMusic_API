const multer = require("multer");
const path = require("path");
const {PutObjectCommand,GetObjectCommand} = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const { s3Storage } = require("../configs/aws_config");


const uploadCover = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 512000 },
  abortOnLimit: false,
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) callback(null, true);
    else callback(new Error("File harus berupa image!"), false);
  },
}).single("cover");

async function uploadToS3Storage(file, albumId) {
  const ext = path.extname(file.originalname);
  const fileKey = `covers/${albumId}-${Date.now()}${ext}`;

  const uploadParams = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
    Body: file.buffer,
    ContentType: file.mimetype,
  };

  await s3Storage.send(new PutObjectCommand(uploadParams));
  return fileKey; 
}

async function getCoverUrl(fileKey) {
  const command = new GetObjectCommand({
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: fileKey,
  });

  return await getSignedUrl(s3Storage, command, { expiresIn: 3600 });
}

module.exports = { uploadCover, uploadToS3Storage, getCoverUrl };
