import { config } from "dotenv";

config();
import pkg from "pg";

console.log("🔍 Checking DATABASE_URL...");
console.log(process.env.DATABASE_URL?.substring(0, 20) + "..."); // Security ke liye partial

const { Client } = pkg;

const database = new Client({
  connectionString: process.env.DATABASE_URL, // ✅ Sirf yeh chahiye!
  ssl: {
    require: true, // Neon requires SSL
  },
});

try {
  await database.connect();
  console.log(`✅ Connected to database successfully`);
} catch (error) {
  console.error(`❌ Database connection failed: ${error.message}`);
  process.exit(1);
}

export default database;
