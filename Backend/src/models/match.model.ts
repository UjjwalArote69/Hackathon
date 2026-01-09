import mongoose, { Schema, Document } from "mongoose";

export type MatchStatus = "pending" | "accepted" | "rejected";

export interface IMatch extends Document {
  needId: mongoose.Types.ObjectId;
  resourceId: mongoose.Types.ObjectId;
  score: number;
  status: MatchStatus;
  createdAt: Date;
  updatedAt: Date;
}

const matchSchema = new Schema<IMatch>(
  {
    needId: {
      type: Schema.Types.ObjectId,
      ref: "Need",
      required: true,
      index: true
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: "Resource",
      required: true,
      index: true
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 1
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
      index: true
    }
  },
  { timestamps: true, collection: "matches" }
);

matchSchema.index({ needId: 1, status: 1 });
matchSchema.index({ resourceId: 1, status: 1 });
matchSchema.index({ createdAt: -1 });
matchSchema.index({ needId: 1, resourceId: 1 }, { unique: true });

export const Match = mongoose.model<IMatch>("Match", matchSchema);
