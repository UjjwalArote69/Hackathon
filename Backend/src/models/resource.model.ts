import mongoose, { Schema, Document } from "mongoose";

export interface IResource extends Document {
  resourceType: string;
  quantity: number;
  ngoId: mongoose.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<IResource>(
  {
    resourceType: {
      type: String,
      required: true,
      enum: [
        "water",
        "food",
        "medical_supplies",
        "blankets",
        "tents",
        "generators",
        "fuel",
        "vehicles",
        "volunteers",
        "shelter",
        "clothing",
        "sanitation",
        "other"
      ]
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 1000000
    },
    ngoId: {
      type: Schema.Types.ObjectId,
      ref: "NGO",
      required: true,
      index: true
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  { timestamps: true, collection: "resources" }
);

resourceSchema.index({ ngoId: 1, isActive: 1 });
resourceSchema.index({ resourceType: 1, isActive: 1 });

export const Resource = mongoose.model<IResource>(
  "Resource",
  resourceSchema
);
