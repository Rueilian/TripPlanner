import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createAttraction,
  getAttractions,
  getAttractionById,
  updateAttraction,
  deleteAttraction,
  searchAttractions,
} from '../controllers/attractionController';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Search attractions (must come before :id route)
router.get('/search', searchAttractions);

// Create attraction
router.post('/', createAttraction);

// Get all attractions (with pagination and filters)
router.get('/', getAttractions);

// Get single attraction
router.get('/:id', getAttractionById);

// Update attraction
router.patch('/:id', updateAttraction);

// Delete attraction
router.delete('/:id', deleteAttraction);

export default router;
