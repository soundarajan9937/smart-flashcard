import express from 'express';
import { getProfile, updateProfile, resetMyData } from '../controllers/profileController.js';

const router = express.Router();

router.route('/').get(getProfile).put(updateProfile);
router.delete('/reset-data', resetMyData);

export default router;
