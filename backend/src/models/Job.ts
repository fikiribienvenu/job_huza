import mongoose, { Document, Schema } from 'mongoose';

export type JobStatus = 'draft' | 'published' | 'closed';

export interface IJob extends Document {
  hrId: mongoose.Types.ObjectId;
  title: string;
  company: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship' | 'remote';
  category: string;
  description: string;
  requirements: string[];
  niceToHave: string[];
  skills: string[];
  experienceYears: number;
  educationLevel: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency: string;
  status: JobStatus;
  applicationDeadline?: Date;
  applicantCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const JobSchema = new Schema<IJob>(
  {
    hrId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'remote'],
      default: 'full-time',
    },
    category: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    niceToHave: [{ type: String }],
    skills: [{ type: String }],
    experienceYears: { type: Number, default: 0 },
    educationLevel: { type: String, default: 'Any' },
    salaryMin: { type: Number },
    salaryMax: { type: Number },
    salaryCurrency: { type: String, default: 'RWF' },
    status: { type: String, enum: ['draft', 'published', 'closed'], default: 'draft' },
    applicationDeadline: { type: Date },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

JobSchema.index({ status: 1, createdAt: -1 });
JobSchema.index({ hrId: 1 });
JobSchema.index({ title: 'text', description: 'text', skills: 'text' });

export default mongoose.model<IJob>('Job', JobSchema);
