import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Storage } from "@google-cloud/storage";

import { env } from "../config/env.js";

const backendRoot = fileURLToPath(new URL("../../", import.meta.url));
const uploadsRoot = path.resolve(backendRoot, env.uploadsDir);
const storageClient = env.gcsBucket
  ? new Storage({
      ...(env.gcsProjectId ? { projectId: env.gcsProjectId } : {}),
    })
  : null;

const gcsBucket = storageClient?.bucket(env.gcsBucket);

const getFileExtension = (originalname, mimetype) => {
  const providedExtension = path.extname(originalname);

  if (providedExtension) {
    return providedExtension;
  }

  if (mimetype === "image/png") {
    return ".png";
  }

  if (mimetype === "image/webp") {
    return ".webp";
  }

  return ".jpg";
};

const normalizePublicUrl = (storagePath) => {
  if (env.gcsPublicBaseUrl) {
    return `${env.gcsPublicBaseUrl.replace(/\/$/, "")}/${storagePath}`;
  }

  return `https://storage.googleapis.com/${env.gcsBucket}/${storagePath}`;
};

export const uploadImage = async ({ buffer, mimetype, originalname }) => {
  const extension = getFileExtension(originalname, mimetype);
  const filename = `${Date.now()}-${crypto.randomUUID()}${extension}`;

  if (gcsBucket) {
    const file = gcsBucket.file(`products/${filename}`);

    await file.save(buffer, {
      contentType: mimetype,
      resumable: false,
      metadata: {
        cacheControl: "public, max-age=31536000, immutable",
      },
    });

    await file.makePublic().catch(() => undefined);

    return {
      image: normalizePublicUrl(`products/${filename}`),
      storagePath: `products/${filename}`,
      storageProvider: "gcs",
    };
  }

  await fs.mkdir(uploadsRoot, { recursive: true });
  await fs.writeFile(path.resolve(uploadsRoot, filename), buffer);

  return {
    image: `${env.backendUrl.replace(/\/$/, "")}/uploads/${filename}`,
    storagePath: filename,
    storageProvider: "local",
  };
};

export const deleteImage = async ({ storageProvider, storagePath }) => {
  if (!storagePath || !storageProvider) {
    return;
  }

  if (storageProvider === "gcs" && gcsBucket) {
    await gcsBucket.file(storagePath).delete({ ignoreNotFound: true }).catch(() => undefined);
    return;
  }

  if (storageProvider === "local") {
    await fs
      .unlink(path.resolve(uploadsRoot, storagePath))
      .catch(() => undefined);
  }
};

