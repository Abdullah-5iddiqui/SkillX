import mongoose, { Document, Schema } from "mongoose";
import { Department, DepartmentSchema, CampusHub, CampusHubSchema } from "@skillx/shared-contracts";

export interface IUser extends Document {
  email: string;
  name: string;
  username?: string;
  avatarUrl?: string;
  department: Department;
  bio?: string;
  skillsToTeach: string[];
  skillsToLearn: string[];
  skillExperiences?: { skill: string; experience: string }[];
  tokenBalance: number;
  escrowBalance: number;
  rating: number;
  reviewCount: number;
  campusHubPreference?: CampusHub;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      unique: true
    },
    avatarUrl: {
      type: String,
      default: ""
    },
    department: {
      type: String,
      required: true,
      enum: DepartmentSchema.options,
      index: true
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 300,
      default: ""
    },
    skillsToTeach: {
      type: [String],
      default: []
    },
    skillsToLearn: {
      type: [String],
      default: []
    },
    skillExperiences: {
      type: [
        {
          skill: { type: String, required: true, trim: true },
          experience: { type: String, required: true, trim: true }
        }
      ],
      default: []
    },
    tokenBalance: {
      type: Number,
      required: true,
      default: 5,
      min: 0
    },
    escrowBalance: {
      type: Number,
      required: true,
      default: 0,
      min: 0
    },
    rating: {
      type: Number,
      default: 5.0
    },
    reviewCount: {
      type: Number,
      default: 0
    },
    campusHubPreference: {
      type: String,
      enum: CampusHubSchema.options,
      required: false
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

userSchema.index(
  {
    skillsToTeach: "text",
    skillsToLearn: "text",
    name: "text",
    bio: "text"
  },
  {
    weights: {
      skillsToTeach: 10,
      skillsToLearn: 5,
      name: 3,
      bio: 1
    },
    name: "UserTextSearchIndex"
  }
);

export const User = mongoose.model<IUser>("User", userSchema);
