require('dotenv').config();
const { StreamClient } = require('@stream-io/node-sdk');

// 🔍 Verificación de variables de entorno
console.log('🧩 STREAM_API_KEY:', process.env.STREAM_API_KEY);
console.log('🧩 STREAM_API_SECRET:', process.env.STREAM_API_SECRET ? '✔️ cargado' : '❌ vacío');

// ✅ Crear el cliente de Stream de forma compatible con versiones actuales
const streamClient = new StreamClient(
  process.env.STREAM_API_KEY,
  process.env.STREAM_API_SECRET
);

// 🎥 Token para profesor (publisher)
async function createPublisherToken(userId) {
  console.log(`🎥 Generando token de PUBLISHER para usuario ${userId}`);
  const expiration = Math.floor(Date.now() / 1000) + 60 * 60; // 1 hora (en segundos)
  return streamClient.createToken(userId, expiration);
}

// 👀 Token para alumno (viewer)
async function createViewerToken(userId) {
  console.log(`👀 Generando token de VIEWER para usuario ${userId}`);
  const expiration = Math.floor(Date.now() / 1000) + 60 * 60;
  return streamClient.createToken(userId, expiration);
}

module.exports = { createPublisherToken, createViewerToken };
