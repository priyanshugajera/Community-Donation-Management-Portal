import { Router } from 'express';
import mongoose from 'mongoose';
import Donation from '../models/Donation.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const donations = await Donation.find().sort({ donationDate: -1, createdAt: -1 });
    res.json({ success: true, data: donations });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { donorName, item, quantity, donationDate } = req.body;
    if (!donorName?.trim() || !item?.trim() || !donationDate || quantity === undefined || quantity === '') {
      return res.status(400).json({ success: false, message: 'Please complete all required fields.' });
    }
    if (!Number.isInteger(Number(quantity)) || Number(quantity) <= 0) {
      return res.status(400).json({ success: false, message: 'Quantity must be a whole number greater than zero.' });
    }
    const donation = await Donation.create({ donorName, item, quantity: Number(quantity), donationDate });
    res.status(201).json({ success: true, message: 'Donation recorded successfully.', data: donation });
  } catch (error) { next(error); }
});

router.patch('/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid donation ID.' });
    const { status } = req.body;
    if (!['Pending', 'Distributed'].includes(status)) return res.status(400).json({ success: false, message: 'Status must be Pending or Distributed.' });
    const donation = await Donation.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true });
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found.' });
    res.json({ success: true, message: `Donation marked ${status.toLowerCase()}.`, data: donation });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid donation ID.' });
    const donation = await Donation.findByIdAndDelete(req.params.id);
    if (!donation) return res.status(404).json({ success: false, message: 'Donation not found.' });
    res.json({ success: true, message: 'Donation deleted successfully.' });
  } catch (error) { next(error); }
});

export default router;
