import pg from "pg";

import { env } from "./env.js";
import { schemaSql } from "./schema.js";

const { Pool, types } = pg;

types.setTypeParser(20, (value) => Number.parseInt(value, 10));

let pool;

const createPool = () => {
  const ssl = env.databaseSsl ? { rejectUnauthorized: false } : false;

  if (env.databaseUrl) {
    return new Pool({
      connectionString: env.databaseUrl,
      ssl,
    });
  }

  return new Pool({
    host: env.databaseHost,
    port: env.databasePort,
    database: env.databaseName,
    user: env.databaseUser,
    password: env.databasePassword,
    ssl,
  });
};

export const query = async (text, params = []) => {
  if (!pool) {
    throw new Error("Database pool has not been initialized.");
  }

  return pool.query(text, params);
};

export const withTransaction = async (callback) => {
  if (!pool) {
    throw new Error("Database pool has not been initialized.");
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const connectDatabase = async () => {
  pool = createPool();

  await pool.query("SELECT 1");
  await pool.query(schemaSql);
};

export const closeDatabase = async () => {
  if (pool) {
    await pool.end();
  }
};
