const cloudinary = require('cloudinary').v2;
const env = require('./env');

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

async function uploadToCloudinary(filePath, folder = 'quickkart') {
  if (!isCloudinaryConfigured) {
    return null;
  }
  const result = await cloudinary.uploader.upload(filePath, {
    folder,
    resource_type: 'image',
  });
  return result.secure_url;
}

module.exports = { cloudinary, isCloudinaryConfigured, uploadToCloudinary };
