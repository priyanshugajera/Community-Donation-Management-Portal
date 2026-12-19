import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  donorName: { type: String, required: [true, 'Donor name is required'], trim: true, maxlength: 100 },
  item: { type: String, required: [true, 'Donation item is required'], trim: true, maxlength: 120 },
  quantity: { type: Number, required: true, min: [1, 'Quantity must be greater than zero'], validate: { validator: Number.isInteger, message: 'Quantity must be a whole number' } },
  donationDate: { type: Date, required: true },
  status: { type: String, enum: ['Pending', 'Distributed'], default: 'Pending' }
}, { timestamps: true });

export default mongoose.model('Donation', donationSchema);
