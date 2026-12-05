
import bcrypt from "bcrypt";
import pool from "../config/db.js";
import readline from "readline/promises";
import { stdin as input, stdout as output } from "process";

const rl = readline.createInterface({ input, output });

const createAccount = async (role) => {
    console.log(`\nCreate ${role.toUpperCase()} account`);

    const name = (await rl.question("Name: ")).trim();
    const email = (await rl.question("Email: ")).trim().toLowerCase();
    const password = await rl.question("Password (minimum 8 characters): ");

    if (!name || !email || !password) {
        throw new Error("All fields are required.");
    }

    if (name.length > 100 || email.length > 100) {
        throw new Error("Name or email exceeds the allowed length.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Invalid email address.");
    }

    if (password.length < 8 || password.length > 72) {
        throw new Error("Password must be between 8 and 72 characters.");
    }

    const [existing] = await pool.execute(
        "SELECT user_id FROM users WHERE email = ? LIMIT 1",
        [email]
    );

    if (existing.length > 0) {
        throw new Error(`An account with ${email} already exists.`);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.execute(
        `INSERT INTO users (name, email, password, role)
         VALUES (?, ?, ?, ?)`,
        [name, email, hashedPassword, role]
    );

    console.log(`${role.toUpperCase()} account created successfully.`);
};

const main = async () => {
    try {
        await createAccount("admin");
        await createAccount("canteen");

        console.log("\nBoth accounts have been created.");
    } catch (error) {
        console.error("\nAccount creation failed:", error.message);
        process.exitCode = 1;
    } finally {
        rl.close();
        await pool.end();
    }
};

main();
