import mongoose, { Schema, Document } from "mongoose";

export type Urgency = "low" | "medium" | "high";

export interface INeed extends Document {
  resourceType: string;
  quantity: number;
  urgency: Urgency;
  ngoId: mongoose.Types.ObjectId;
  deadline?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const needSchema = new Schema<INeed>(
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
    urgency: {
      type: String,
      enum: ["low", "medium", "high"],
      default: "medium",
      required: true,
      index: true
    },
    ngoId: {
      type: Schema.Types.ObjectId,
      ref: "NGO",
      required: true,
      index: true
    },
    deadline: {
      type: Date
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  { timestamps: true, collection: "needs" }
);

needSchema.index({ ngoId: 1, isActive: 1 });
needSchema.index({ resourceType: 1, isActive: 1 });
needSchema.index({ urgency: 1, isActive: 1 });

export const Need = mongoose.model<INeed>("Need", needSchema);
