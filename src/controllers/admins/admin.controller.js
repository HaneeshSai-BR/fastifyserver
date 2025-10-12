import prisma from "../../plugins/prisma.js";
import { errorHandler } from "../../utils/errorHandler.js";

export const registerCafe = async (req, res) => {
  try {
    const {
      name,
      tags,
      images,
      description,
      startTime,
      endTime,
      latitude,
      longitude,
      bookingPrice,
      city,
      state,
      pincode,
    } = req.body;

    const lastCafe = await prisma.cafe.findFirst({
      orderBy: {
        createdAt: "desc",
      },
    });

    const lastNumber = lastCafe?.cafeId?.split("_")[2] || "0";
    const newNumber = (parseInt(lastNumber, 10) + 1)
      .toString()
      .padStart(4, "0");
    const newCafeId = `SKED_CAFE_${newNumber}`;

    await prisma.cafe.create({
      data: {
        cafeId: newCafeId,
        name,
        tags,
        images,
        description,
        startTime,
        endTime,
        latitude,
        longitude,
        bookingPrice,
        city,
        state,
        pincode,
      },
    });

    return res.code(201).send({
      message: "Cafe Registered.",
    });
  } catch (error) {
    errorHandler(error, res);
  }
};
