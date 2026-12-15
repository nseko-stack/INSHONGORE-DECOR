import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const createAdmin = async () => {
  const name = process.env.ADMIN_NAME || "INSHONGORE Admin";
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD in the environment before creating an admin."
    );
  }

  const passwordHash =
    await bcrypt.hash(password, 10);
  const { default: pool } = await import("../src/config/database");

  try {
    await pool.query(
      `
      INSERT INTO admins (
        name,
        email,
        password_hash
      )
      VALUES ($1, $2, $3)
      `,
      [name, email, passwordHash]
    );

    console.log("Admin created successfully");
  } finally {
    await pool.end();
  }
};

createAdmin().catch((error) => {
  console.error("Failed to create admin:", error);
  process.exitCode = 1;
});
