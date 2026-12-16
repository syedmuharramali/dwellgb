// services/storage.js — ImageKit.io storage for all uploads
const ImageKit = require('@imagekit/nodejs');
const { toFile } = require('@imagekit/nodejs'); 
const sharp = require('sharp');
const env = require('../config/env');

const imagekit = new ImageKit({
  publicKey: env.IMAGEKIT_PUBLIC_KEY,
  privateKey: env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
  timeout: 5 * 60 * 1000, 
  maxRetries:1
});

// ================================================================
// PUBLIC IMAGES (listings, avatars) — visible to everyone
// ================================================================

async function saveImage(buffer, type) {
  // Compress + convert to WebP for listings and avatars
  const processed = await sharp(buffer)
    .rotate()                                    // EXIF orientation respect karein
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  
const result = await imagekit.files.upload({
  file: await toFile(processed, `${type}_${Date.now()}.webp`),
  fileName: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.webp`,
  folder: `/dwellgb/${type}s`,
});
  return { url: result.url, fileId: result.fileId };
}
async function removeFile(fileId) {
  if (!fileId) return;
  try {
    // Naya SDK: imagekit.files.delete() use hota hai
    await imagekit.files.delete(fileId);
  } catch (err) {
    console.error('ImageKit delete failed:', err.message);
  }
}

// ================================================================
// PRIVATE DOCUMENTS (CNIC, selfie) — admin-only, signed URLs only
// ================================================================

async function processDocument(buffer) {
  try {
    return await sharp(buffer)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch (err) {
    console.error('processDocument failed:', err.message);
    throw new Error('Could not process the uploaded document. Try a different photo.');
  }
}

async function saveDocument(buffer, userId, kind) {
  // Naya SDK: imagekit.files.upload() use hota hai
const result = await imagekit.files.upload({
  file: await toFile(buffer, `${userId}_${kind}_${Date.now()}.webp`),
  fileName: `${userId}_${kind}_${Date.now()}.webp`,
  folder: '/dwellgb/private',
  isPrivateFile: true,
});
  return result.filePath;
}

async function removeDocument(filePath) {
  if (!filePath) return;
  try {
    // Naye SDK mein filePath se direct delete nahi hota.
    // Aapko pehle fileId nikalna hoga (agar aapne saveDocument mein fileId store kiya hai).
    // Agar sirf filePath hai, toh ImageKit ke REST API ya bulk delete ka intezar karna hoga.
    // Filhal ke liye, yeh function fileId ke baghair kaam nahi karega.
    console.warn('removeDocument: filePath se delete karna naye SDK mein direct support nahi hai. fileId store karein.');
  } catch (err) {
    console.error('ImageKit document delete failed:', err.message);
  }
}

function documentPath(filePath) {
  if (!filePath) return null;
  try {
    // Naya SDK: helper.buildSrc() waise hi kaam karta hai
    return imagekit.helper.buildSrc({
      urlEndpoint: env.IMAGEKIT_URL_ENDPOINT,
      src: filePath,
      signed: true,
      expiresIn: 900,
    });
  } catch (err) {
    console.error('ImageKit signed URL failed:', err.message);
    return null;
  }
}

module.exports = {
  saveImage,
  removeFile,
  processDocument,
  saveDocument,
  removeDocument,
  documentPath,
};