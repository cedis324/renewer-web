import mongoose from 'mongoose';

const ApplicationRequestSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    grade: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    roomType: { type: String, required: true },
    guardianPhone: { type: String, default: '' },
    specialNeeds: { type: String, default: '' },
    preference: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'application_requests' },
);

const ApplicationRequest =
  mongoose.models.ApplicationRequest ||
  mongoose.model('ApplicationRequest', ApplicationRequestSchema);

export default ApplicationRequest;
