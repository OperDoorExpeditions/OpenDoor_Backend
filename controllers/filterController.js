const Filter = require("../modal/filterModel");

// Create Filter
exports.createFilter = async (req, res) => {
  try {
    const { budgetRange, duration, activities, destination } = req.body;
    const filter = new Filter({ budgetRange, duration, activities, destination });
    await filter.save();
    res.status(201).json({ message: "Filter created successfully", filter });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Filters by Destination
exports.getFiltersByDestination = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const filters = await Filter.find({ destination: destinationId });
    res.json(filters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
