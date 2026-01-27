/**
 * Create PRO user account
 */
import { Pool } from "pg";
import * as dotenv from "dotenv";
import * as bcrypt from "bcryptjs";
import { resolve } from "path";

// Load from the app root .env
dotenv.config({ path: resolve(__dirname, "../.env") });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function main() {
  const email = "monsterauction@aol.com";
  const password = "Nicole-1984";
  const name = "Admin User";

  console.log("=== Creating PRO User Account ===\n");
  console.log(`Email: ${email}`);
  console.log(`Tier: PRO`);

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    console.log("Password hashed successfully");

    // Check if user exists
    const existing = await pool.query(
      'SELECT id, email, "subscriptionTier" FROM "User" WHERE email = $1',
      [email]
    );

    if (existing.rows.length > 0) {
      // Update existing user
      await pool.query(
        `UPDATE "User" SET
          password = $2,
          "subscriptionTier" = 'PRO',
          "emailVerified" = NOW(),
          "updatedAt" = NOW()
        WHERE email = $1`,
        [email, hashedPassword]
      );
      console.log(`\n✓ Updated existing user to PRO tier`);
    } else {
      // Create new user
      await pool.query(
        `INSERT INTO "User" (
          id, email, name, password, "subscriptionTier", "emailVerified",
          role, "createdAt", "updatedAt", "lastActive"
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, 'PRO', NOW(), 'USER', NOW(), NOW(), NOW()
        )`,
        [email, name, hashedPassword]
      );
      console.log(`\n✓ Created new PRO user`);
    }

    // Verify
    const user = await pool.query(
      'SELECT id, email, name, "subscriptionTier", "emailVerified", role FROM "User" WHERE email = $1',
      [email]
    );

    console.log("\n=== User Details ===");
    console.log(user.rows[0]);

    console.log("\n=== Login Credentials ===");
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log(`Tier: PRO (access to all 5000+ Bibles)`);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    await pool.end();
  }
}

main();
