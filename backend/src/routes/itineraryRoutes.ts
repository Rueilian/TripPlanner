import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  createItinerary,
  getItineraries,
  getItineraryById,
  updateItinerary,
  deleteItinerary,
  addAttractionToItinerary,
  addAccommodationToItinerary,
  removeAttractionFromItinerary,
  removeAccommodationFromItinerary,
  addTransportToItinerary,
  removeTransportFromItinerary,
} from '../controllers/itineraryController';

const router = Router();

// All routes require authentication
router.use(requireAuth);

// Itinerary CRUD
router.post('/', createItinerary);
router.get('/', getItineraries);
router.get('/:id', getItineraryById);
router.patch('/:id', updateItinerary);
router.delete('/:id', deleteItinerary);

// Add/remove attractions
router.post('/:itineraryId/attractions/:attractionId', addAttractionToItinerary);
router.delete('/:itineraryId/attractions/:attractionId', removeAttractionFromItinerary);

// Add/remove accommodations
router.post('/:itineraryId/accommodations/:accommodationId', addAccommodationToItinerary);
router.delete('/:itineraryId/accommodations/:accommodationId', removeAccommodationFromItinerary);

// Add/remove transports
router.post('/:itineraryId/transports', addTransportToItinerary);
router.delete('/:itineraryId/transports/:transportId', removeTransportFromItinerary);

export default router;
