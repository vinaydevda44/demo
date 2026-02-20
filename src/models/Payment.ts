import mongoose, { Schema, Model } from 'mongoose';
import { IPayment } from '@/types';

const PaymentSchema = new Schema<IPayment>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [1, 'Amount must be greater than 0'],
    },
    paymentDate: {
      type: Date,
      required: [true, 'Payment date is required'],
    },
    status: {
      type: String,
      enum: ['paid', 'pending'],
      required: [true, 'Payment status is required'],
    },
    dueDate: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
PaymentSchema.index({ projectId: 1 });
PaymentSchema.index({ status: 1 });
PaymentSchema.index({ projectId: 1, status: 1 });

// Validation: If status is pending, dueDate should be present
PaymentSchema.pre('save', function (next) {
  if (this.status === 'pending' && !this.dueDate) {
    next(new Error('Due date required for pending payments'));
  } else {
    next();
  }
});

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);

export default Payment;
