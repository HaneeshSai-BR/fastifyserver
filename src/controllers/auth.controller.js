import { signToken } from "../plugins/jwt.js";
import prisma from "../plugins/prisma.js";
import { errorHandler } from "../utils/errorHandler.js";
import bcrypt from "bcrypt";

export const createAccount = async (req, res) => {
  try {
    const {
      username,
      avatar,
      phone,
      email,
      password,
    } = req.body;

    // Convert SALT_ROUNDS to number, default to 10 if not set
    const saltRounds = parseInt(process.env.SALT_ROUNDS) || 10;
    const hashedPass = await bcrypt.hash(password, saltRounds);

    const newUser = await prisma.users.create({
      data: {
        username,
        avatar,
        phone,
        email,
        password: hashedPass,
      },
    });

    const token = signToken({
      username,
      id: newUser.id,
      phone,
      email,
    });

    return res.code(201).send({
      user: {
        username,
        phone,
        avatar,
        email,
      },
      token,
      message: "Account Created Successfully",
    });
  } catch (error) {
    errorHandler(error, res);
  }
};

export const login = async (req, res) => {
  try {
    const { phone, email, password } = req.body;

    if (!phone && !email) {
      return res.code(400).send({
        success: false,
        message: "Please provide either phone or email.",
      });
    }

    if (!password) {
      return res.code(400).send({
        success: false,
        message: "Password is required.",
      });
    }

    const user = await prisma.users.findFirst({
      where: {
        OR: [{ phone }, { email }],
      },
    });

    if (!user) {
      return res.code(404).send({
        success: false,
        message: "User not found.",
      });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.code(401).send({
        success: false,
        message: "Invalid credentials.",
      });
    }

    const token = signToken({
      username: user.username,
      id: user.id,
      phone: user.phone,
      email: user.email,
    });

    return res.code(200).send({
      user: {
        username: user.username,
        phone: user.phone,
        avatar: user.avatar,
        email: user.email,
      },
      token,
      message: "Login Successful",
    });
  } catch (error) {
    errorHandler(error, res);
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { email, username, avatar, googleId } = req.body;

    // Validate required fields
    if (!email || !googleId) {
      return res.code(400).send({
        success: false,
        message: "Email and Google ID are required.",
      });
    }

    // Check if user exists with this email or googleId
    let user = await prisma.users.findFirst({
      where: {
        OR: [
          { email },
          { googleId }
        ],
      },
    });

    // If user exists but doesn't have googleId, link the account
    if (user && !user.googleId) {
      user = await prisma.users.update({
        where: { id: user.id },
        data: {
          googleId,
          avatar: avatar || user.avatar, // Update avatar if provided
        },
      });
    }

    // If user doesn't exist, create new user
    if (!user) {
      user = await prisma.users.create({
        data: {
          email,
          username: username || email.split('@')[0], // Use email prefix if no username
          avatar: avatar || null,
          googleId,
          password: null, // No password for Google auth users
          phone: null, // Optional, can be added later
        },
      });
    }

    // Generate token
    const token = signToken({
      username: user.username,
      id: user.id,
      phone: user.phone,
      email: user.email,
    });

    return res.code(200).send({
      user: {
        username: user.username,
        phone: user.phone,
        avatar: user.avatar,
        email: user.email,
      },
      token,
      message: user.googleId === googleId && user.email === email
        ? "Login Successful"
        : "Account Created Successfully",
    });
  } catch (error) {
    errorHandler(error, res);
  }
};