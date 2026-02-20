import { Types } from 'mongoose';

export type UserRole = 'engineer' | 'client';

export type ProjectStatus = 'active' | 'completed' | 'on-hold';

export type MaterialType = 'basic' | 'standard' | 'premium';

export type ConstructionPhase = 'foundation' | 'structure' | 'plaster' | 'finishing';

export type PaymentStatus = 'paid' | 'pending';

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICostBreakdown {
  cement: number;
  steel: number;
  bricks: number;
  sand: number;
  labor: number;
  other: number;
}

export interface IProject {
  _id: Types.ObjectId;
  name: string;
  location: string;
  plotSize: number;
  floors: number;
  materialType: MaterialType;
  estimatedCost: number;
  costBreakdown: ICostBreakdown;
  currentPhase: ConstructionPhase;
  progressPercentage: number;
  status: ProjectStatus;
  images: string[];
  publicToken: string;
  engineerId: Types.ObjectId;
  clientId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPayment {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  amount: number;
  paymentDate: Date;
  status: PaymentStatus;
  dueDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IActivityLog {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  action: string;
  timestamp: Date;
}

// Extended types with populated fields
export interface IProjectWithRelations extends Omit<IProject, 'engineerId' | 'clientId'> {
  engineerId: IUser;
  clientId?: IUser;
  payments?: IPayment[];
  activityLogs?: IActivityLog[];
}

export interface IPaymentWithProject extends Omit<IPayment, 'projectId'> {
  projectId: IProject;
}

export interface IActivityLogWithUser extends Omit<IActivityLog, 'userId'> {
  userId: IUser;
}

// Form data types
export interface CreateProjectInput {
  name: string;
  location: string;
  plotSize: number;
  floors: number;
  materialType: MaterialType;
  clientId?: string;
}

export interface UpdateProjectInput {
  name?: string;
  location?: string;
  status?: ProjectStatus;
  currentPhase?: ConstructionPhase;
}

export interface CreatePaymentInput {
  amount: number;
  paymentDate: Date;
  status: PaymentStatus;
  dueDate?: Date;
  notes?: string;
}

export interface SignupInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

// Dashboard metrics types
export interface DashboardMetrics {
  activeProjectsCount: number;
  totalEstimatedCost: number;
  pendingPayments: number;
  averageProgress: number;
}

// Chart data types
export interface CostChartData {
  material: string;
  cost: number;
}
