import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const getUserId = (req: Request): number => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    throw new Error('Not authenticated');
  }
  return userId;
};

// Create itinerary
export const createItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { title, description, startDate, endDate } = req.body;

    if (!title || !startDate || !endDate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const itinerary = await prisma.itinerary.create({
      data: {
        userId,
        title,
        description: description || null,
        startDate,
        endDate,
      },
      include: {
        attractions: true,
        accommodations: true,
        transports: true,
      },
    });

    res.status(201).json(itinerary);
  } catch (error: any) {
    console.error('Create itinerary error:', error);
    res.status(500).json({ error: error.message || 'Failed to create itinerary' });
  }
};

// Get all itineraries for user
export const getItineraries = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);

    const itineraries = await prisma.itinerary.findMany({
      where: { userId },
      include: {
        attractions: { include: { attraction: true } },
        accommodations: { include: { accommodation: true } },
        transports: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(itineraries);
  } catch (error: any) {
    console.error('Get itineraries error:', error);
    res.status(500).json({ error: error.message || 'Failed to get itineraries' });
  }
};

// Get itinerary by ID
export const getItineraryById = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(id) },
      include: {
        attractions: { 
          include: { attraction: true },
          orderBy: [{ dayIndex: 'asc' }, { orderIndex: 'asc' }],
        },
        accommodations: { 
          include: { accommodation: true },
          orderBy: [{ dayIndex: 'asc' }, { orderIndex: 'asc' }],
        },
        transports: {
          orderBy: [{ dayIndex: 'asc' }, { orderIndex: 'asc' }],
        },
      },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    res.json(itinerary);
  } catch (error: any) {
    console.error('Get itinerary error:', error);
    res.status(500).json({ error: error.message || 'Failed to get itinerary' });
  }
};

// Update itinerary
export const updateItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const { title, description, startDate, endDate } = req.body;

    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(id) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    const updated = await prisma.itinerary.update({
      where: { id: parseInt(id) },
      data: {
        title: title || itinerary.title,
        description: description !== undefined ? description : itinerary.description,
        startDate: startDate || itinerary.startDate,
        endDate: endDate || itinerary.endDate,
      },
      include: {
        attractions: { include: { attraction: true } },
        accommodations: { include: { accommodation: true } },
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Update itinerary error:', error);
    res.status(500).json({ error: error.message || 'Failed to update itinerary' });
  }
};

// Delete itinerary
export const deleteItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(id) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    await prisma.itinerary.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Itinerary deleted successfully' });
  } catch (error: any) {
    console.error('Delete itinerary error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete itinerary' });
  }
};

// Add attraction to itinerary
export const addAttractionToItinerary = async (req: Request, res: Response) => {
  try {
    let userId;
    try {
      userId = getUserId(req);
    } catch (authErr) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { itineraryId, attractionId } = req.params;
    const { dayIndex, orderIndex, startTime, expectedDuration, notes } = req.body;

    console.log('Add attraction request:', { itineraryId, attractionId, dayIndex, orderIndex, startTime, expectedDuration, notes });

    // Verify itinerary belongs to user
    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(itineraryId) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    // Verify attraction belongs to user
    const attraction = await prisma.attraction.findUnique({
      where: { id: parseInt(attractionId) },
    });

    if (!attraction || attraction.userId !== userId) {
      return res.status(404).json({ error: 'Attraction not found' });
    }

    const itineraryAttraction = await prisma.itineraryAttraction.create({
      data: {
        itineraryId: parseInt(itineraryId),
        attractionId: parseInt(attractionId),
        dayIndex: parseInt(dayIndex),
        orderIndex: parseInt(orderIndex),
        startTime: startTime || null,
        expectedDuration: expectedDuration || null,
        notes: notes || null,
      },
      include: { attraction: true },
    });

    res.status(201).json(itineraryAttraction);
  } catch (error: any) {
    console.error('Add attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to add attraction' });
  }
};

// Add accommodation to itinerary
export const addAccommodationToItinerary = async (req: Request, res: Response) => {
  try {
    let userId;
    try {
      userId = getUserId(req);
    } catch (authErr) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { itineraryId, accommodationId } = req.params;
    const { dayIndex, orderIndex, startTime, accommodationPurpose, notes, pricePerNight } = req.body;

    // Verify itinerary belongs to user
    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(itineraryId) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    // Verify accommodation belongs to user
    const accommodation = await prisma.accommodation.findUnique({
      where: { id: parseInt(accommodationId) },
    });

    if (!accommodation || accommodation.userId !== userId) {
      return res.status(404).json({ error: 'Accommodation not found' });
    }

    const itineraryAccommodation = await prisma.itineraryAccommodation.create({
      data: {
        itineraryId: parseInt(itineraryId),
        accommodationId: parseInt(accommodationId),
        dayIndex: parseInt(dayIndex),
        orderIndex: parseInt(orderIndex),
        startTime: startTime || null,
        accommodationPurpose: accommodationPurpose || 'check-in',
        notes: notes || null,
        pricePerNight: pricePerNight ? parseFloat(pricePerNight) : null,
      },
      include: { accommodation: true },
    });

    res.status(201).json(itineraryAccommodation);
  } catch (error: any) {
    console.error('Add accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to add accommodation' });
  }
};

// Remove attraction from itinerary
export const removeAttractionFromItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { itineraryId, attractionId } = req.params;

    const itineraryAttraction = await prisma.itineraryAttraction.findFirst({
      where: {
        itineraryId: parseInt(itineraryId),
        attractionId: parseInt(attractionId),
        itinerary: { userId },
      },
    });

    if (!itineraryAttraction) {
      return res.status(404).json({ error: 'Itinerary attraction not found' });
    }

    await prisma.itineraryAttraction.delete({
      where: { id: itineraryAttraction.id },
    });

    res.json({ message: 'Attraction removed from itinerary' });
  } catch (error: any) {
    console.error('Remove attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to remove attraction' });
  }
};

// Remove accommodation from itinerary
export const removeAccommodationFromItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { itineraryId, accommodationId } = req.params;

    const itineraryAccommodation = await prisma.itineraryAccommodation.findFirst({
      where: {
        itineraryId: parseInt(itineraryId),
        accommodationId: parseInt(accommodationId),
        itinerary: { userId },
      },
    });

    if (!itineraryAccommodation) {
      return res.status(404).json({ error: 'Itinerary accommodation not found' });
    }

    await prisma.itineraryAccommodation.delete({
      where: { id: itineraryAccommodation.id },
    });

    res.json({ message: 'Accommodation removed from itinerary' });
  } catch (error: any) {
    console.error('Remove accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to remove accommodation' });
  }
};

// Add transport to itinerary
export const addTransportToItinerary = async (req: Request, res: Response) => {
  try {
    let userId;
    try {
      userId = getUserId(req);
    } catch (authErr) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { itineraryId } = req.params;
    const { dayIndex, orderIndex, fromLatitude, fromLongitude, toLatitude, toLongitude, transportMode, estimatedDuration, estimatedCost, notes } = req.body;

    // Verify itinerary belongs to user
    const itinerary = await prisma.itinerary.findUnique({
      where: { id: parseInt(itineraryId) },
    });

    if (!itinerary || itinerary.userId !== userId) {
      return res.status(404).json({ error: 'Itinerary not found' });
    }

    const transport = await prisma.itineraryTransport.create({
      data: {
        itineraryId: parseInt(itineraryId),
        dayIndex: parseInt(dayIndex),
        orderIndex: parseInt(orderIndex) || 1,
        fromLatitude: fromLatitude ? parseFloat(fromLatitude) : 0,
        fromLongitude: fromLongitude ? parseFloat(fromLongitude) : 0,
        toLatitude: toLatitude ? parseFloat(toLatitude) : 0,
        toLongitude: toLongitude ? parseFloat(toLongitude) : 0,
        transportMode,
        estimatedDuration: estimatedDuration || null,
        estimatedCost: estimatedCost ? parseFloat(estimatedCost) : null,
        notes: notes || null,
      },
    });

    res.status(201).json(transport);
  } catch (error: any) {
    console.error('Add transport error:', error);
    res.status(500).json({ error: error.message || 'Failed to add transport' });
  }
};;

// Remove transport from itinerary
export const removeTransportFromItinerary = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { itineraryId, transportId } = req.params;

    const transport = await prisma.itineraryTransport.findFirst({
      where: {
        id: parseInt(transportId),
        itineraryId: parseInt(itineraryId),
        itinerary: { userId },
      },
    });

    if (!transport) {
      return res.status(404).json({ error: 'Transport not found' });
    }

    await prisma.itineraryTransport.delete({
      where: { id: parseInt(transportId) },
    });

    res.json({ message: 'Transport removed from itinerary' });
  } catch (error: any) {
    console.error('Remove transport error:', error);
    res.status(500).json({ error: error.message || 'Failed to remove transport' });
  }
};
