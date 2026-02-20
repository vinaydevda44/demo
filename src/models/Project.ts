import mongoose, { Schema, Model } from 'mongoose';
import { IProject } from '@/types';

const CostBreakdownSchema = new Schema(
  {
    cement: { type: Number, required: true },
    steel: { type: Number, required: true },
    bricks: { type: Number, required: true },
    sand: { type: Number, required: true },
    labor: { type: Number, required: true },
    other: { type: Number, required: true },
  },
  { _id: false }
);

const ProjectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
    },
    plotSize: {
      type: Number,
      required: [true, 'Plot size is required'],
      min: [1, 'Plot size must be greater than 0'],
    },
    floors: {
      type: Number,
      required: [true, 'Number of floors is required'],
      min: [1, 'At least 1 floor required'],
      max: [10, 'Maximum 10 floors allowed'],
    },
    materialType: {
      type: String,
      enum: ['basic', 'standard', 'premium'],
      required: [true, 'Material type is required'],
    },
    estimatedCost: {
      type: Number,
      required: true,
      min: 0,
    },
    costBreakdown: {
      type: CostBreakdownSchema,
      required: true,
    },
    currentPhase: {
      type: String,
      enum: ['foundation', 'structure', 'plaster', 'finishing'],
      default: 'foundation',
    },
    progressPercentage: {
      type: Number,
      default: 25,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'on-hold'],
      default: 'active',
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: function (v: string[]) {
          return v.length <= 20;
        },
        message: 'Maximum 20 images per project',
      },
    },
    publicToken: {
      type: String,
      required: true,
      unique: true,
    },
    engineerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
ProjectSchema.index({ engineerId: 1 });
ProjectSchema.index({ clientId: 1 });
ProjectSchema.index({ publicToken: 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ engineerId: 1, status: 1 });

const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);

export default Project;
