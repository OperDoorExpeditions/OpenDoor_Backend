import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with debugging
try {
  console.log('Initializing Cloudinary configuration...');
  
  const config = {
    cloud_name: "dwy4ywisc",
    api_key: "538155951647634",
    api_secret: "-m8cQ3s-SKKlMdgXCcEY2ZZQYjQ"
  };
  
  console.log('Configuration object:', {
    cloud_name: config.cloud_name,
    api_key: config.api_key,
    api_secret: '***' // Hide secret in logs
  });

  cloudinary.config(config);
  
  // Verify configuration
  const testConfig = cloudinary.config();
  console.log('Cloudinary configuration verified:', {
    cloud_name: testConfig.cloud_name,
    api_key: testConfig.api_key,
    has_api_secret: !!testConfig.api_secret
  });
} catch (error) {
  console.error('Error configuring Cloudinary:', error);
  throw error;
}

// Function to handle file upload
export const uploadImage = async (file) => {
  try {
    if (!file) {
      console.error('No file provided to uploadImage');
      throw new Error('No file provided');
    }

    // Debug file information
    console.log('File details:', {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path
    });

    // Verify Cloudinary config before upload
    const currentConfig = cloudinary.config();
    console.log('Cloudinary config before upload:', {
      cloud_name: currentConfig.cloud_name,
      api_key: currentConfig.api_key,
      has_api_secret: !!currentConfig.api_secret
    });

    // Prepare upload options with explicit credentials
    const uploadOptions = {
      folder: 'customer_avatars',
      resource_type: 'auto',
      use_filename: true,
      unique_filename: true,
      cloud_name: "dwy4ywisc",
      api_key: "538155951647634",
      api_secret: "-m8cQ3s-SKKlMdgXCcEY2ZZQYjQ"
    };
    console.log('Upload options:', {
      ...uploadOptions,
      api_secret: '***' // Hide secret in logs
    });

    // Attempt upload with explicit credentials
    console.log('Starting Cloudinary upload...');
    const result = await cloudinary.uploader.upload(file.path, uploadOptions);
    console.log('Upload successful:', {
      public_id: result.public_id,
      url: result.secure_url,
      format: result.format,
      size: result.bytes
    });

    return result.secure_url;
  } catch (error) {
    console.error('Detailed Cloudinary Upload Error:', {
      message: error.message,
      code: error.http_code,
      name: error.name,
      stack: error.stack
    });
    throw new Error(`Image upload failed: ${error.message}`);
  }
};

// Export configured cloudinary instance
export default cloudinary; 