const Destination = require("../modal/destinationModel");

// Create Destination
exports.createDestination = async (req, res) => {
  try {
    const { name, category, region } = req.body;
    const destination = new Destination({ name, category, region });
    await destination.save();
    res.status(201).json({ message: "Destination created successfully", destination });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Destinations
exports.getDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find().populate("category region");
    res.json(destinations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
