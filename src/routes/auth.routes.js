import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../../plugins/prisma.js";

export default async function authRoutes(fastify, opts) {
    // USER SIGNUP (CREATE ACCOUNT)
    fastify.post("/create-account", async (req, res) => {
        const { fullName, dob, email, password, avatar } = req.body;

        try {
            // Validate input
            if (!fullName || !dob || !email || !password || !avatar) {
                return res
                    .code(400)
                    .send({ success: false, message: "All fields are required." });
            }

            // Check if user already exists
            const existingUser = await prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                return res
                    .code(409)
                    .send({ success: false, message: "Email already registered." });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Create user
            const user = await prisma.user.create({
                data: {
                    name: fullName,
                    email,
                    avatar,
                    password: hashedPassword,
                    dob: new Date(dob),
                },
            });

            // Generate JWT token
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            // Respond with success
            return res.code(201).send({
                success: true,
                message: "Account created successfully.",
                data: {
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        avatar: user.avatar,
                        dob: user.dob,
                    },
                    token,
                },
            });
        } catch (error) {
            console.error(error);
            return res.code(500).send({
                success: false,
                message: "Internal server error.",
            });
        }
    });

    // USER LOGIN
    fastify.post("/login", async (req, res) => {
        const { email, password } = req.body;

        try {
            // Validate input
            if (!email || !password) {
                return res.code(400).send({
                    success: false,
                    message: "Email and password are required.",
                });
            }

            // Find user
            const user = await prisma.user.findUnique({ where: { email } });
            if (!user) {
                return res
                    .code(401)
                    .send({ success: false, message: "Invalid credentials." });
            }

            // Verify password
            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                return res
                    .code(401)
                    .send({ success: false, message: "Invalid credentials." });
            }

            // Generate JWT token
            const token = jwt.sign(
                { userId: user.id, email: user.email },
                process.env.JWT_SECRET,
                { expiresIn: "7d" }
            );

            // Respond with success
            return res.code(200).send({
                success: true,
                message: "Login successful.",
                data: {
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        avatar: user.avatar,
                        dob: user.dob,
                    },
                    token,
                },
            });
        } catch (error) {
            console.error(error);
            return res.code(500).send({
                success: false,
                message: "Internal server error.",
            });
        }
    });

    fastify.post("/continue-with-google", async (req, res) => {
        const { email, name, avatar, dob, method } = req.body;

        try {
            if (!email || !name || !method) {
                return res
                    .code(400)
                    .send({ success: false, message: "Missing required fields." });
            }

            if (method === "signup") {
                // Check if user already exists
                const existingUser = await prisma.user.findUnique({ where: { email } });

                if (existingUser) {
                    return res
                        .code(409)
                        .send({ success: false, message: "Email already registered." });
                }

                // Create a Google-based account
                const user = await prisma.user.create({
                    data: {
                        name,
                        email,
                        avatar,
                        dob: dob ? new Date(dob) : new Date(), // fallback if dob missing
                        isGoogle: true,
                        password: null,
                    },
                });

                // Generate JWT
                const token = jwt.sign(
                    { userId: user.id, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: "7d" }
                );

                return res.code(201).send({
                    success: true,
                    message: "Account created successfully with Google.",
                    data: {
                        user: {
                            id: user.id,
                            name: user.name,
                            email: user.email,
                            avatar: user.avatar,
                            dob: user.dob,
                            isGoogle: user.isGoogle,
                        },
                        token,
                    },
                });
            }

            else if (method === "login") {
                // Check if user exists
                const user = await prisma.user.findUnique({ where: { email } });

                if (!user) {
                    return res
                        .code(404)
                        .send({ success: false, message: "Account not found." });
                }

                // If user registered via password, reject Google login
                if (!user.isGoogle) {
                    return res.code(403).send({
                        success: false,
                        message:
                            "You have signed up with a password. Please continue with password login.",
                    });
                }

                // Generate JWT
                const token = jwt.sign(
                    { userId: user.id, email: user.email },
                    process.env.JWT_SECRET,
                    { expiresIn: "7d" }
                );

                return res.code(200).send({
                    success: true,
                    message: "Login successful via Google.",
                    data: {
                        user: {
                            id: user.id,
                            name: user.name,
                            email: user.email,
                            avatar: user.avatar,
                            dob: user.dob,
                            isGoogle: user.isGoogle,
                        },
                        token,
                    },
                });
            }

            else {
                return res
                    .code(400)
                    .send({ success: false, message: "Invalid method. Must be 'signup' or 'login'." });
            }
        } catch (error) {
            console.error(error);
            return res.code(500).send({
                success: false,
                message: "Internal server error.",
            });
        }
    });

}
