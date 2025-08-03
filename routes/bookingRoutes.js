import express from "express";
import {
  createBooking,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  updateBookingStatus,
  getBookingsByCustomerId,
  addExpenseToBooking,
  getBookingExpensesAndProfit,
  getOverallExpenseSummary,
  deleteExpenseFromBooking,
  updateExpenseInBooking,
  collectPayment,
} from "../controllers/bookingController.js";

const router = express.Router();

// Booking Routes
router.post("/create", createBooking);
router.get("/", getAllBookings); // ?bookedBy=Self  or ?bookedBy=Admin
router.get("/:id", getBookingById);
// Route to get bookings by customer ID
router.get("/customer/:customerId", getBookingsByCustomerId);
router.put("/:id", updateBooking);
router.delete("/:id", deleteBooking);
router.patch("/:id/status", updateBookingStatus);
router.post("/:id/expenses", addExpenseToBooking);
router.get("/:id/expenses", getBookingExpensesAndProfit);
router.get("/summary/overall", getOverallExpenseSummary);
router.delete("/:bookingId/expenses/:expenseId", deleteExpenseFromBooking);
router.put("/:bookingId/expenses/:expenseId", updateExpenseInBooking);
router.post("/:id/collect-payment", collectPayment);

export default router;
