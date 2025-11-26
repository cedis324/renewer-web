import mongoose from 'mongoose';

const CheckinRequestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    name: { type: String, required: true },
    room: { type: String, required: true },
    type: { type: String, required: true },
    date: { type: String, required: true },
    reason: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'checkin_requests' },
);

const CheckinRequest =
  mongoose.models.CheckinRequest || mongoose.model('CheckinRequest', CheckinRequestSchema);

export default CheckinRequest;
