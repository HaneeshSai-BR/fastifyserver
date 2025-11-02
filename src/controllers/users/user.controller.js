import prisma from "../../plugins/prisma.js";
import { errorHandler } from "../../utils/errorHandler.js";

const createParkingSpot = async (req, res) => {
  try {
    const { name, address, area, parkingType, parkingSize, vehicleTypes, longitude, latitude, images, amenities, rentPerDay, rentPerHour } = req.body

  } catch (error) {
    errorHandler(error, res)
  }
}