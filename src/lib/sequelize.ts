// src/lib/sequelize.ts
import { Sequelize } from "sequelize";

if (!process.env.DATABASE_URL) {
  throw new Error("Missing environment variable DATABASE_URL (set it in .env.local)");
}

declare global {
  // keep a single instance across HMR in development
  // eslint-disable-next-line no-var
  var __sequelizeInstance: Sequelize | undefined;
}

const connectionString = process.env.DATABASE_URL;

// Attempt to create the Sequelize instance — Sequelize will require the 'pg' package
let sequelize: Sequelize;

try {
  sequelize =
    global.__sequelizeInstance ??
    new Sequelize(connectionString, {
      dialect: "postgres",
      protocol: "postgres",
      logging: false,
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
    });

  if (process.env.NODE_ENV !== "production") {
    global.__sequelizeInstance = sequelize;
  }
} catch (err: unknown) {
  // Provide a friendly message when 'pg' is missing
  const message =
    (err instanceof Error && err.message) ||
    String(err) ||
    "Unknown error creating Sequelize instance";
  if (message.includes("Please install pg")) {
    throw new Error(
      "Sequelize couldn't find the 'pg' (Postgres) driver. Install it with: npm install pg pg-hstore\nOriginal error: " +
        message
    );
  }
  throw err;
}

export default sequelize;