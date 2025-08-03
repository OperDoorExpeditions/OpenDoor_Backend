import jwt from "jsonwebtoken";

export const protect = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: "No token, authorization denied" 
      });
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Check if user is admin
      if (decoded.role !== "admin") {
        return res.status(403).json({ 
          success: false, 
          message: "Access denied. Admin only." 
        });
      }

      // Add user from payload
      req.user = decoded;
      next();
    } catch (error) {
      res.status(401).json({ 
        success: false, 
        message: "Token is not valid" 
      });
    }
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: "Server Error" 
    });
  }
}; 