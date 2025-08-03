import mongoose from "mongoose";
import Customer from "../models/Customer.js";
import Booking from "../models/Booking.js";

// TODO: Update this to your actual MongoDB connection string
const MONGODB_URI = "mongodb+srv://adarsh00761:yba81TcPM85YGMUs@cluster0.0nhmn.mongodb.net/Trippy?retryWrites=true&w=majority&appName=Cluster0";

async function fixCustomerBookings() {
  await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log("Connected to MongoDB");

  const bookings = await Booking.find({});
  let fixedCount = 0;
  for (const booking of bookings) {
    if (booking.customer) {
      const customer = await Customer.findById(booking.customer);
      if (customer) {
        // If booking not already in customer's bookings array, add it
        if (!customer.bookings.some(bid => bid.toString() === booking._id.toString())) {
          customer.bookings.push(booking._id);
          await customer.save();
          fixedCount++;
          console.log(`Added booking ${booking._id} to customer ${customer._id}`);
        }
      }
    }
  }
  console.log(`Done fixing customer bookings! Total fixed: ${fixedCount}`);
  await mongoose.disconnect();
}

fixCustomerBookings().catch(err => {
  console.error("Error fixing customer bookings:", err);
  process.exit(1);
}); 