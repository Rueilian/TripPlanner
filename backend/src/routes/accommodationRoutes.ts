import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createAccommodation,
  getAccommodations,
  getAccommodationById,
  updateAccommodation,
  deleteAccommodation,
  searchAccommodations,
} from '../controllers/accommodationController';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Search accommodations (must come before :id route)
router.get('/search', searchAccommodations);

// Create accommodation
router.post('/', createAccommodation);

// Get all accommodations (with pagination and filters)
router.get('/', getAccommodations);

// Get single accommodation
router.get('/:id', getAccommodationById);

// Update accommodation
router.patch('/:id', updateAccommodation);

// Delete accommodation
router.delete('/:id', deleteAccommodation);

export default router;
