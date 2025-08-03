import mongoose from 'mongoose';
import Package from '../models/Package.js';
import dotenv from 'dotenv';

dotenv.config();

// Location mapping object
const locationMapping = {
  // Example mappings - you should update these with your actual locations
  'Manali': {
    city: 'Manali',
    state: 'Himachal Pradesh',
    region: 'North India'
  },
  'Leh': {
    city: 'Leh',
    state: 'Ladakh',
    region: 'North India'
  },
  'Rishikesh': {
    city: 'Rishikesh',
    state: 'Uttarakhand',
    region: 'North India'
  },
  'Goa': {
    city: 'Goa',
    state: 'Goa',
    region: 'West India'
  },
  'Kerala': {
    city: 'Kochi',
    state: 'Kerala',
    region: 'South India'
  },
  'Darjeeling': {
    city: 'Darjeeling',
    state: 'West Bengal',
    region: 'East India'
  }
  // Add more mappings as needed
};

async function updatePackageLocations() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all packages
    const packages = await Package.find({});
    console.log(`Found ${packages.length} packages to update`);

    let updatedCount = 0;
    let skippedCount = 0;

    // Update each package
    for (const pkg of packages) {
      const location = pkg.location.trim();
      
      if (locationMapping[location]) {
        const { city, state, region } = locationMapping[location];
        
        await Package.findByIdAndUpdate(pkg._id, {
          city,
          state,
          region
        });
        
        console.log(`Updated package: ${pkg.name} with location: ${location}`);
        updatedCount++;
      } else {
        console.log(`Skipped package: ${pkg.name} - No mapping found for location: ${location}`);
        skippedCount++;
      }
    }

    console.log('\nUpdate Summary:');
    console.log(`Total packages processed: ${packages.length}`);
    console.log(`Successfully updated: ${updatedCount}`);
    console.log(`Skipped: ${skippedCount}`);

  } catch (error) {
    console.error('Error updating packages:', error);
  } finally {
    // Close MongoDB connection
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

// Run the update script
updatePackageLocations(); 