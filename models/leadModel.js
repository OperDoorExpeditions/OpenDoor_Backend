// models/leadModel.js
import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    firstName: { type: String,  },
    lastName: String,
    email: String,
    phone: { type: String,  },
    countryCode: { type: String,  },
    packageType: { type: String,  }, // "1dham", "2dham", "4dham"
    travelers: { type: Number, },
    message: {type:String},
    tripType: [{type:String}]
  },
  { timestamps: true }
);

leadSchema.index({ email: 1 });
leadSchema.index({ phone: 1 });

export default mongoose.model("Lead", leadSchema);
