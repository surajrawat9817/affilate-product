import crypto from "node:crypto";

import { query } from "../config/db.js";

const hashPassword = (password, salt) =>
  crypto.scryptSync(password, salt, 64).toString("hex");

const mapAdminRow = (row, includeSecrets = false) => ({
  id: String(row.id),
  adminId: row.adminId,
  lastLoginAt: row.lastLoginAt,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
  ...(includeSecrets
    ? {
        passwordHash: row.passwordHash,
        passwordSalt: row.passwordSalt,
      }
    : {}),
});

const adminSelect = (includeSecrets = false) => `
  id,
  admin_id AS "adminId",
  last_login_at AS "lastLoginAt",
  created_at AS "createdAt",
  updated_at AS "updatedAt"
  ${
    includeSecrets
      ? `,
  password_hash AS "passwordHash",
  password_salt AS "passwordSalt"`
      : ""
  }
`;

export const getAdminById = async (id, { includeSecrets = false } = {}) => {
  const { rows } = await query(
    `
      SELECT ${adminSelect(includeSecrets)}
      FROM admin_users
      WHERE id = $1
    `,
    [id],
  );

  return rows[0] ? mapAdminRow(rows[0], includeSecrets) : null;
};

export const getAdminByAdminId = async (adminId, { includeSecrets = false } = {}) => {
  const { rows } = await query(
    `
      SELECT ${adminSelect(includeSecrets)}
      FROM admin_users
      WHERE admin_id = $1
    `,
    [adminId.toLowerCase()],
  );

  return rows[0] ? mapAdminRow(rows[0], includeSecrets) : null;
};

export const compareAdminPassword = (admin, candidatePassword) => {
  if (!admin?.passwordHash || !admin?.passwordSalt) {
    return false;
  }

  const candidateHash = hashPassword(candidatePassword, admin.passwordSalt);

  return crypto.timingSafeEqual(
    Buffer.from(candidateHash, "hex"),
    Buffer.from(admin.passwordHash, "hex"),
  );
};

export const createAdminRecord = async ({ adminId, password }) => {
  const passwordSalt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, passwordSalt);

  const { rows } = await query(
    `
      INSERT INTO admin_users (
        admin_id,
        password_hash,
        password_salt,
        created_at,
        updated_at
      )
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING ${adminSelect()}
    `,
    [adminId.toLowerCase(), passwordHash, passwordSalt],
  );

  return mapAdminRow(rows[0]);
};

export const updateAdminPassword = async (id, password) => {
  const passwordSalt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(password, passwordSalt);

  await query(
    `
      UPDATE admin_users
      SET password_hash = $2,
          password_salt = $3,
          updated_at = NOW()
      WHERE id = $1
    `,
    [id, passwordHash, passwordSalt],
  );
};

export const updateAdminLastLogin = async (id) => {
  const { rows } = await query(
    `
      UPDATE admin_users
      SET last_login_at = NOW(),
          updated_at = NOW()
      WHERE id = $1
      RETURNING ${adminSelect()}
    `,
    [id],
  );

  return rows[0] ? mapAdminRow(rows[0]) : null;
};

