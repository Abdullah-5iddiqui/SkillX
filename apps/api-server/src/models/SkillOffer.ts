import mongoose, { Document, Schema, Types } from "mongoose";
import { CampusHub, CampusHubSchema } from "@skillx/shared-contracts";

export interface ISkillOffer extends Document {
  tutor: Types.ObjectId;
  skill: string;
  description?: string;
  campusHub: CampusHub;
  availableTime: string;
  durationHours: number;
  tokenCost: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const skillOfferSchema = new Schema<ISkillOffer>(
  {
    tutor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    skill: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },
    campusHub: {
      type: String,
      required: true,
      enum: CampusHubSchema.options
    },
    availableTime: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    durationHours: {
      type: Number,
      required: true,
      min: 1,
      max: 3,
      default: 1
    },
    tokenCost: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      default: 1
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  { timestamps: true }
);

export const SkillOffer = mongoose.model<ISkillOffer>("SkillOffer", skillOfferSchema);
