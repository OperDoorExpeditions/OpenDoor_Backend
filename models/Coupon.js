import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    discount: {
      type: Number,
      required: true,
      min: 0
    },
    type: {
      type: String,
      required: true,
      enum: ["percentage", "fixed"]
    },
    minPurchase: {
      type: Number,
      required: true,
      min: 0
    },
    maxDiscount: {
      type: Number,
      required: true,
      min: 0
    },
    validFrom: {
      type: Date,
      required: true,
      validate: {
        validator: function(value) {
          return value < this.validTo;
        },
        message: 'Valid from date must be before valid to date'
      }
    },
    validTo: {
      type: Date,
      required: true,
      validate: {
        validator: function(value) {
          return value > this.validFrom;
        },
        message: 'Valid to date must be after valid from date'
      }
    },
    usageLimit: {
      type: Number,
      required: true,
      min: 1
    },
    usedCount: {
      type: Number,
      default: 0,
      min: 0
    },
    status: {
      type: String,
      enum: ["active", "inactive", "expired"],
      default: "active"
    },
    packages: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Package"
    }]
  },
  { timestamps: true }
);

// Add indexes for better query performance
couponSchema.index({ code: 1 });
couponSchema.index({ status: 1, validFrom: 1, validTo: 1 });
couponSchema.index({ packages: 1 });

// Add virtual for formatted coupon data
couponSchema.virtual('couponDetails').get(function() {
  return {
    id: this._id,
    code: this.code,
    discount: this.discount,
    type: this.type,
    minPurchase: this.minPurchase,
    maxDiscount: this.maxDiscount,
    validFrom: this.validFrom,
    validTo: this.validTo,
    usageLimit: this.usageLimit,
    usedCount: this.usedCount,
    status: this.status,
    remainingUses: this.usageLimit - this.usedCount,
    validity: {
      isActive: this.status === "active",
      isExpired: this.status === "expired",
      daysRemaining: Math.ceil((this.validTo - new Date()) / (1000 * 60 * 60 * 24))
    }
  };
});

// Add method to populate packages
couponSchema.methods.populatePackages = async function() {
  await this.populate({
    path: 'packages',
    select: 'name description originalPrice offerPrice location category isActive'
  });
  return this;
};

// Add method to check if coupon is valid for a specific package
couponSchema.methods.isValidForPackage = async function(packageId) {
  // First check if coupon is valid in general
  if (!this.isValid()) {
    console.log("Coupon is not valid in general:", {
      status: this.status,
      validFrom: this.validFrom,
      validTo: this.validTo,
      usedCount: this.usedCount,
      usageLimit: this.usageLimit
    });
    return false;
  }
  
  const Package = mongoose.model('Package');
  const packageData = await Package.findById(packageId);
  if (!packageData) {
    console.log("Package not found:", packageId);
    return false;
  }
  
  // Check if package is in the coupon's packages array
  const isPackageValid = this.packages.some(pkg => pkg.toString() === packageId.toString());
  if (!isPackageValid) {
    console.log("Package not in coupon's valid packages list:", {
      packageId,
      validPackages: this.packages
    });
    return false;
  }
  
  // Convert offerPrice to number and check minimum purchase
  const offerPrice = parseFloat(String(packageData.offerPrice).replace(/,/g, ''));
  const minPurchase = parseFloat(this.minPurchase);
  
  console.log("Price validation (offerPrice):", {
    offerPrice,
    minPurchase,
    isValid: offerPrice >= minPurchase
  });
  
  return offerPrice >= minPurchase;
};

// Add method to get all valid packages for this coupon
couponSchema.methods.getValidPackages = async function() {
  const Package = mongoose.model('Package');
  return await Package.find({
    _id: { $in: this.packages },
    isActive: true,
    originalPrice: { $gte: this.minPurchase }
  }).select('name description originalPrice offerPrice location category');
};

// Add pre-save hook to update status
couponSchema.pre('save', function(next) {
  const now = new Date();
  
  // Update status based on dates and usage
  if (this.validTo < now) {
    this.status = "expired";
  } else if (this.usedCount >= this.usageLimit) {
    this.status = "inactive";
  } else if (this.status === "expired" && this.validTo >= now) {
    this.status = "active";
  }
  
  next();
});

// Add method to check if coupon is valid
couponSchema.methods.isValid = function(amount) {
  const now = new Date();
  return (
    this.status === "active" &&
    this.validFrom <= now &&
    this.validTo >= now &&
    this.usedCount < this.usageLimit &&
    (!amount || amount >= this.minPurchase)
  );
};

// Add method to calculate discount
couponSchema.methods.calculateDiscount = function(amount) {
  if (!this.isValid(amount)) return 0;
  
  let discountAmount = 0;
  if (this.type === "percentage") {
    discountAmount = (amount * this.discount) / 100;
    discountAmount = Math.min(discountAmount, this.maxDiscount);
  } else {
    discountAmount = Math.min(this.discount, this.maxDiscount);
  }
  
  return discountAmount;
};

// Add toJSON transform to include virtuals
couponSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Add toObject transform to include virtuals
couponSchema.set('toObject', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

const Coupon = mongoose.model("Coupon", couponSchema);
export default Coupon; 