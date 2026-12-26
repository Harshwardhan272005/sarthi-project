const db = require("../config/db");
const bcrypt = require("bcryptjs");

const register = async (req, res) => {
    try {
        let {
            fullName,
            email,
            phoneNumber,
            password,
            confirmPassword
        } = req.body;

        // Check empty fields
        if (
            !fullName ||
            !email ||
            !phoneNumber ||
            !password ||
            !confirmPassword
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Clean user input
        fullName = fullName.trim();
        email = email.trim().toLowerCase();
        phoneNumber = phoneNumber.trim();

        if (!fullName) {
            return res.status(400).json({
                message: "Name is required"
            });
        }

        // Validate email
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            return res.status(400).json({
                message: "Invalid email address"
            });
        }

        // Validate phone number
        if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
            return res.status(400).json({
                message: "Invalid phone number"
            });
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters"
            });
        }

        // Match passwords
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: "Passwords do not match"
            });
        }

        // Check existing user
        const [existingUser] = await db.query(
            "SELECT id FROM users WHERE email = ? OR phone_number = ?",
            [email, phoneNumber]
        );

        if (existingUser.length > 0) {
            return res.status(409).json({
                message: "Email or phone already registered"
            });
        }

        // Encrypt password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save user in database
        await db.query(
            `INSERT INTO users
            (full_name, email, phone_number, password)
            VALUES (?, ?, ?, ?)`,
            [
                fullName,
                email,
                phoneNumber,
                hashedPassword
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful"
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                message: "User already registered"
            });
        }

        console.log(error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { register };