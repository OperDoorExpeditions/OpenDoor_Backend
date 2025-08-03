import Booking from "../models/Booking.js"
import Customer from "../models/Customer.js"
import Package from "../models/Package.js"
import Notification from "../models/Notification.js"
import { getSocketIo } from "../utils/socketInstance.js"
import { generateAndUploadInvoice, sendInvoiceEmail } from './invoiceController.js';

/**
 * @desc Create a new booking (Self, Admin, or specific person)
 * @route POST /api/bookings
 */
export const createBooking = async (req, res) => {
  try {
    console.log("Received booking request:", req.body)

    let { customer, package: packageId, travelDate, amount, participants, bookedBy, advance, customPackage, addons } = req.body

    // Normalize bookedBy to match expected values
    if (bookedBy) {
      bookedBy = bookedBy.charAt(0).toUpperCase() + bookedBy.slice(1).toLowerCase() // Converts "self" → "Self"

      // Handle special cases for "Ravi Sir" and "Kuldeep Sir"
      if (bookedBy === "Ravi" || bookedBy === "Ravi sir") {
        bookedBy = "Ravi Sir"
      } else if (bookedBy === "Kuldeep" || bookedBy === "Kuldeep sir") {
        bookedBy = "Kuldeep Sir"
      }
    }

    // Validate bookedBy against allowed values
    const validBookedByValues = ["Self", "Admin", "Ravi Sir", "Kuldeep Sir"]
    if (!validBookedByValues.includes(bookedBy)) {
      console.log("Invalid booking type:", bookedBy)
      return res.status(400).json({
        success: false,
        message: `Invalid booking type. Must be one of: ${validBookedByValues.join(", ")}`,
      })
    }

    // Validate customer existence
    console.log("Checking customer existence:", customer)
    const customerExists = await Customer.findById(customer)
    if (!customerExists) {
      console.log("Customer not found:", customer)
      return res.status(404).json({ success: false, message: "Customer not found" })
    }

    // Custom package logic
    let packageExists = null;
    if (customPackage) {
      packageId = null;
    } else {
      // Validate package existence if not custom
      console.log("Checking package existence:", packageId)
      packageExists = await Package.findById(packageId)
      if (!packageExists) {
        console.log("Package not found:", packageId)
        return res.status(404).json({ success: false, message: "Package not found" })
      }
      // Validate addons if provided
      if (addons && addons.length > 0) {
        const validAddonNames = (packageExists.additionalServices || []).map(a => a.name)
        for (const addon of addons) {
          if (typeof addon !== 'object' || !addon.name || addon.price == null || addon.quantity == null || addon.total == null) {
            console.log('Invalid addon object or missing fields:', addon);
            return res.status(400).json({ success: false, message: 'Each addon must be an object with name, price, quantity, and total.' })
          }
          if (!validAddonNames.includes(addon.name)) {
            console.log('Invalid addon selected:', addon.name);
            return res.status(400).json({ success: false, message: `Invalid addon selected: ${addon.name}` })
          }
        }
      }
    }

    // Generate unique bookingId
    const bookingId = `BOOK-${Date.now()}`
    console.log("Generated bookingId:", bookingId)

    // --- Amount normalization: always store in rupees (2 decimals) ---
    if (amount > 100000) { // If amount is in paise, convert to rupees
      amount = Number((amount / 100).toFixed(2));
    } else {
      amount = Number(Number(amount).toFixed(2));
    }
    if (advance > 100000) {
      advance = Number((advance / 100).toFixed(2));
    } else {
      advance = Number(Number(advance || 0).toFixed(2));
    }
    // --- End normalization ---

    // Create booking object
    const newBooking = new Booking({
      bookingId,
      customer,
      package: packageId,
      travelDate,
      amount, // always rupees, 2 decimals
      participants,
      bookedBy,
      advance, // always rupees, 2 decimals
      customPackage: customPackage || undefined,
      addons: addons || []
    })

    console.log("Saving new booking:", newBooking)
    await newBooking.save()

    // Add booking to customer's bookings array and update totals
    customerExists.bookings.push(newBooking._id)
    customerExists.totalBookings = (customerExists.totalBookings || 0) + 1
    customerExists.totalSpent = (customerExists.totalSpent || 0) + amount
    customerExists.lastBooking = newBooking._id
    await customerExists.save()

    // Send notification to the customer
    const notification = await Notification.create({
      message: `Your booking (${newBooking.bookingId}) has been created!`,
      type: "booking",
      bookingId: newBooking._id,
      userId: newBooking.customer,
      sentBy: "System"
    });
    const io = getSocketIo();
    io.to(String(newBooking.customer)).emit("notification", notification);

    // Send notification to admin
    const adminNotification = await Notification.create({
      message: `New booking created: ${newBooking.bookingId} by ${newBooking.bookedBy}`,
      type: "booking",
      bookingId: newBooking._id,
      sentBy: "System"
    });
    io.emit("adminNotification", adminNotification);

    // Generate and send invoice if booking is confirmed and paid
    if (newBooking.status === "Confirmed" && newBooking.paymentStatus === "Paid") {
      try {
        const url = await generateAndUploadInvoice(newBooking.bookingId);
        await sendInvoiceEmail(newBooking.bookingId, url);
        console.log("Invoice generated and email sent after booking creation.");
      } catch (err) {
        console.error("Invoice/email error after booking creation:", err);
      }
    }

    console.log("Booking created successfully:", newBooking)
    res.status(201).json({ success: true, message: "Booking created successfully", data: newBooking })
  } catch (error) {
    console.error("Error creating booking:", error)
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Get all bookings by customer ID
 * @route GET /api/bookings/customer/:customerId
 */
export const getBookingsByCustomerId = async (req, res) => {
  try {
    const { customerId } = req.params

    // Fetch all bookings where the customer field matches the given customerId
    const bookings = await Booking.find({ customer: customerId }).populate("customer package").lean()

    if (bookings.length === 0) {
      return res.status(404).json({ success: false, message: "No bookings found for this customer" })
    }

    res.status(200).json({ success: true, data: bookings })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Get all bookings (Filter by bookedBy)
 * @route GET /api/bookings
 */
export const getAllBookings = async (req, res) => {
  try {
    const { bookedBy } = req.query // Query params for filtering

    const filter = {}
    const validBookedByValues = ["Self", "Admin", "Ravi Sir", "Kuldeep Sir"]

    if (bookedBy && validBookedByValues.includes(bookedBy)) {
      filter.bookedBy = bookedBy
    }

    const bookings = await Booking.find(filter).populate("customer package").lean()
    res.status(200).json({ success: true, data: bookings })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Get single booking by ID
 * @route GET /api/bookings/:id
 */
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate("customer package").lean()

    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" })

    res.status(200).json({ success: true, data: booking })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Update a booking
 * @route PUT /api/bookings/:id
 */
export const updateBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" })

    // Normalize bookedBy if provided
    if (req.body.bookedBy) {
      let bookedBy = req.body.bookedBy
      bookedBy = bookedBy.charAt(0).toUpperCase() + bookedBy.slice(1).toLowerCase()

      // Handle special cases
      if (bookedBy === "Ravi" || bookedBy === "Ravi sir") {
        req.body.bookedBy = "Ravi Sir"
      } else if (bookedBy === "Kuldeep" || bookedBy === "Kuldeep sir") {
        req.body.bookedBy = "Kuldeep Sir"
      }

      // Validate bookedBy
      const validBookedByValues = ["Self", "Admin", "Ravi Sir", "Kuldeep Sir"]
      if (!validBookedByValues.includes(req.body.bookedBy)) {
        return res.status(400).json({
          success: false,
          message: `Invalid booking type. Must be one of: ${validBookedByValues.join(", ")}`,
        })
      }
    }

    Object.assign(booking, req.body)
    await booking.save()

    res.status(200).json({ success: true, message: "Booking updated successfully", data: booking })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Delete a booking
 * @route DELETE /api/bookings/:id
 */
export const deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" })

    // Get customer before deleting booking
    const customer = await Customer.findById(booking.customer)
    if (customer) {
      // Remove booking from customer's bookings array
      customer.bookings = customer.bookings.filter(b => b.toString() !== booking._id.toString())
      
      // Update totals
      customer.totalBookings = Math.max(0, (customer.totalBookings || 0) - 1)
      customer.totalSpent = Math.max(0, (customer.totalSpent || 0) - booking.amount)
      
      // Update lastBooking if this was the last booking
      if (customer.lastBooking && customer.lastBooking.toString() === booking._id.toString()) {
        customer.lastBooking = customer.bookings[customer.bookings.length - 1] || null
      }
      
      await customer.save()
    }

    await booking.deleteOne()
    res.status(200).json({ success: true, message: "Booking deleted successfully" })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

/**
 * @desc Update booking status
 * @route PATCH /api/bookings/:id/status
 */
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body
    if (!["Pending", "Confirmed", "Cancelled", "Completed"].includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status value" })
    }

    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" })

    // If status is being changed to Cancelled, update customer totals
    if (status === "Cancelled" && booking.status !== "Cancelled") {
      const customer = await Customer.findById(booking.customer)
      if (customer) {
        customer.totalBookings = Math.max(0, (customer.totalBookings || 0) - 1)
        customer.totalSpent = Math.max(0, (customer.totalSpent || 0) - booking.amount)
        
        // Update lastBooking if this was the last booking
        if (customer.lastBooking && customer.lastBooking.toString() === booking._id.toString()) {
          customer.lastBooking = customer.bookings.find(b => b.toString() !== booking._id.toString()) || null
        }
        
        await customer.save()
      }
    }
    // If status is being changed from Cancelled to something else, update customer totals
    else if (booking.status === "Cancelled" && status !== "Cancelled") {
      const customer = await Customer.findById(booking.customer)
      if (customer) {
        customer.totalBookings = (customer.totalBookings || 0) + 1
        customer.totalSpent = (customer.totalSpent || 0) + booking.amount
        customer.lastBooking = booking._id
        await customer.save()
      }
    }

    booking.status = status
    await booking.save()

    res.status(200).json({ success: true, message: "Booking status updated successfully", data: booking })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// Add Expense to Booking
export const addExpenseToBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, description, amount } = req.body;
    if (!type || !amount) {
      return res.status(400).json({ success: false, message: "Type and amount are required" });
    }
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    booking.expenses.push({ type, description, amount });
    await booking.save();
    res.status(200).json({ success: true, data: booking.expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Booking Expenses & Profit
export const getBookingExpensesAndProfit = async (req, res) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    const totalExpenses = (booking.expenses || []).reduce((sum, e) => sum + (e.amount || 0), 0);
    const profit = (booking.amount || 0) - totalExpenses;

    res.status(200).json({
      success: true,
      data: {
        expenses: booking.expenses,
        totalExpenses,
        revenue: booking.amount,
        profit
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Overall Expense Summary
export const getOverallExpenseSummary = async (req, res) => {
  try {
    const bookings = await Booking.find();
    let totalRevenue = 0, totalExpenses = 0;

    bookings.forEach(b => {
      totalRevenue += b.amount || 0;
      totalExpenses += (b.expenses || []).reduce((sum, e) => sum + (e.amount || 0), 0);
    });

    const totalProfit = totalRevenue - totalExpenses;

    res.status(200).json({
      success: true,
      data: { totalRevenue, totalExpenses, totalProfit }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE a specific expense from a booking
export const deleteExpenseFromBooking = async (req, res) => {
  try {
    const { bookingId, expenseId } = req.params;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    const initialLength = booking.expenses.length;
    booking.expenses = booking.expenses.filter(exp => exp._id.toString() !== expenseId);
    if (booking.expenses.length === initialLength)
      return res.status(404).json({ success: false, message: "Expense not found" });

    await booking.save();
    res.status(200).json({ success: true, data: booking.expenses });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// UPDATE a specific expense for a booking
export const updateExpenseInBooking = async (req, res) => {
  try {
    const { bookingId, expenseId } = req.params;
    const { amount, description, date } = req.body;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    const expense = booking.expenses.id(expenseId);
    if (!expense) return res.status(404).json({ success: false, message: "Expense not found" });

    if (amount !== undefined) expense.amount = amount;
    if (description !== undefined) expense.description = description;
    if (date !== undefined) expense.date = date;

    await booking.save();
    res.status(200).json({ success: true, data: expense });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Collect payment for a booking
export const collectPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, method, collectedBy, notes } = req.body;

    if (!amount || !method || !collectedBy) {
      return res.status(400).json({ success: false, message: "Amount, method, and collectedBy are required." });
    }

    const booking = await Booking.findById(id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });

    // Add payment record
    if (!booking.payments) booking.payments = [];
    booking.payments.push({
      amount,
      method,
      collectedBy,
      notes,
      date: new Date()
    });

    // Update advance/remaining as per your business logic
    booking.advance = (booking.advance || 0) + Number(amount);

    // Optionally, update status if fully paid
    if (booking.advance >= booking.amount) {
      booking.status = "Confirmed";
      booking.paymentStatus = "Paid";
    }

    await booking.save();
    res.status(200).json({ success: true, data: booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
