import { signToken } from "../plugins/jwt.js";
import prisma from "../plugins/prisma.js";
import { errorHandler } from "../utils/errorHandler.js";

export const createAccount = async (req, res) => {
  try {
    const {
      fullName,
      dob,
      occupation,
      avatar,
      phone,
      email,
      mainCity,
      workStyle,
      interests,
    } = req.body;

    const lastUser = await prisma.user.findFirst({
      orderBy: {
        createdAt: "desc",
      },
    });

    const lastNumber = lastUser?.userId?.split("_")[2] || "0";
    const newNumber = (parseInt(lastNumber, 10) + 1)
      .toString()
      .padStart(4, "0");
    const newUserId = `SKED_USER_${newNumber}`;

    const newUser = await prisma.user.create({
      data: {
        userId: newUserId,
        fullName,
        dob,
        occupation,
        avatar,
        phone,
        email,
        mainCity,
        workStyle,
        interests,
      },
    });

    const token = signToken({
      userid: newUserId,
      fullName,
      id: newUser.id,
      phone,
      email,
    });

    return res.code(201).send({
      user: {
        fullName,
        phone,
        avatar,
        email,
        userId: newUserId,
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
    const { phone, email } = req.body;

    if (!phone && !email) {
      return res.status(400).json({
        success: false,
        message: "Please provide either phone or email.",
      });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ phone }, { email }],
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const token = signToken({
      userid: user.userId,
      fullName: user.fullName,
      id: user.id,
      phone: user.phone,
      email: user.email,
    });

    return res.code(201).send({
      user: {
        fullName: user.fullName,
        phone: user.phone,
        avatar: user.avatar,
        email: user.email,
        userId: user.userId,
      },
      token,
      message: "Login Successfull",
    });
  } catch (error) {
    errorHandler(error, res);
  }
};
