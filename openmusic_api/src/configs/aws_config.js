const { S3Client, ListBucketsCommand } = require("@aws-sdk/client-s3");

const s3Storage = new S3Client({
  region: process.env.AWS_REGION, 
  endpoint: process.env.AWS_ENDPOINT, 
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID, 
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});


async function connect() {
  try {
    const buckets = await s3Storage.send(new ListBucketsCommand({}));
    console.log(
      "Connection successful. Buckets:",
      buckets.Buckets.map((b) => b.Name)
    );
  } catch (err) {
    console.error("Connection failed:", err.message);
  }
}

module.exports = { s3Storage, connect };