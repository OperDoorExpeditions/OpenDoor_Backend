import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bodyParser from "body-parser";
import morgan from "morgan";
import cloudinary from "./config/cloudinary.js";
import { createServer } from 'http';
import { Server } from 'socket.io';
import packageRoutes from "./routes/packageRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import charDhamRoutes from "./routes/charDhamRoutes.js";
import Customer from "./models/Customer.js";
// import leadRoutes from "./routes/leadRoutes.js"; // Move this import below
import guideRoutes from "./routes/guideRoutes.js";
import adRoutes from "./routes/adRoutes.js";
import offerRoutes from "./routes/offerRoutes.js";
import couponRoutes from "./routes/couponRoutes.js"; // Import coupon routes
import paymentRoutes from "./routes/paymentRoutes.js"; // Import payment routes
import compression from "compression";
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import blogRoutes from './routes/blogRoutes.js';
import invoiceRoutes from "./routes/invoiceRoutes.js"; // Import invoice routes
import { setSocketIo } from "./utils/socketInstance.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import vendorRoutes from "./routes/vendorRoutes.js";

//fdgg

console.log("Account SID:", process.env.TWILIO_ACCOUNT_SID);
console.log("Auth Token:", process.env.TWILIO_AUTH_TOKEN);

// Express App Initialization
const app = express();
app.use(express.json());
const httpServer = createServer(app);
app.use(compression());

// Socket.io Configuration
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:3000", "https://trippyindia.com"], // Add your frontend URLs
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"]
  }
});
setSocketIo(io);

io.on("Connection", (socket) => {
  const userId = socket.handshake.query.userId;
  console.log(`Socket connected for user ${userId} with socket ID: ${socket.id}`);
  // Join a room based on userId
  if(userId) {
    socket.join(userId);
    console.log(`Socket ${socket.id} joined room for user ${userId}`);
  }});

  const sendPush = (userId, title, message, type) => {
    const token = getToken(userId);
    if (!token) {
      console.error(`No token found for user ${userId}`);
      return;
    }
    // Assuming you have a function to send push notifications
    // sendPushNotification(token, title, message, type); 
    axios.post('https://fcm.googleapis.com/fcm/send', {
      to: token,
      notification: {
        title: title,
        body: message,
      },
      data: {
        type: type,
        userId: userId,
      },
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `key=${process.env.FCM_SERVER_KEY}`,
      },
    })}
    

// Socket.io Connection Handler
io.on('connection', (socket) => {
  console.log('✅ Client connected:', socket.id);

  // Handle new lead
  socket.on('newLead', (lead) => {
    console.log('📥 New lead received:', lead);
    // Broadcast to all connected clients except sender
    socket.broadcast.emit('leadCreated', lead);
  });



  // Handle disconnection
  socket.on('disconnect', () => {
    console.log('❌ Client disconnected:', socket.id);
  });
});

// Middleware
app.use(cors());
app.use(express.json()); // JSON request body support
app.use(express.urlencoded({ extended: true })); // Form data support
app.use(morgan("dev")); // Logger middleware

// Serve static files from the uploads directory
app.use('/uploads', express.static('uploads'));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log("✅ Connected to MongoDB");
    
    // Drop the old email index if it exists
    try {
      await Customer.collection.dropIndex("email_1");
      console.log("Dropped old email index");
    } catch (error) {
      // Index doesn't exist, which is fine
      console.log("No old email index to drop");
    }
  })
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// API Routes
app.use("/api/admin", adminRoutes);
// Routes

// Import leadRoutes after io is defined to avoid circular dependency
import leadRoutes from "./routes/leadRoutes.js";
app.use("/api/leads", leadRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/char-dham", charDhamRoutes);
app.use("/api/guides", guideRoutes);
app.use("/api/ads", adRoutes);
app.use("/api/offers", offerRoutes);
app.use("/api/coupons", couponRoutes); // Add coupon routes
app.use("/api/payments", paymentRoutes); // Add payment routes
app.use("/api/invoices", invoiceRoutes); // Add invoice routes
app.use('/api/v1/jobs', jobRoutes);
app.use('/api/v1/applications', applicationRoutes);
app.use('/api/v1/blogs', blogRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/notifications", notificationRoutes);

// Root Route
app.get("/", (req, res) => {
  res.send("🚀 API is Running...");
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error("❌ Error:", err);
  res.status(500).json({ success: false, error: err.message });
});

// Server Port
const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
