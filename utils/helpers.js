import Booking from "../models/Booking.js";

export const generateBookingId = async () => {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const prefix = `TI${year}${month}`;
  
  // Find the latest booking with this prefix
  const latestBooking = await Booking.findOne({
    bookingId: new RegExp(`^${prefix}`)
  }).sort({ bookingId: -1 });

  let sequence = 1;
  if (latestBooking) {
    const lastSequence = parseInt(latestBooking.bookingId.slice(-4));
    sequence = lastSequence + 1;
  }

  return `${prefix}${String(sequence).padStart(4, '0')}`;
};