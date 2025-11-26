import mongoose from 'mongoose';

const OvernightRequestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    name: { type: String, required: true },
    room: { type: String, required: true },
    destination: { type: String, required: true },
    contact: { type: String, default: '' },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    reason: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'overnight_requests' },
);

const OvernightRequest =
  mongoose.models.OvernightRequest || mongoose.model('OvernightRequest', OvernightRequestSchema);

export default OvernightRequest;
