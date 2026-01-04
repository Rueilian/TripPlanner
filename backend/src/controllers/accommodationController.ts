import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Get authenticated user ID from session
const getUserId = (req: Request): number => {
  const userId = (req.session as any)?.userId;
  if (!userId) {
    throw new Error('Not authenticated');
  }
  return userId;
};

// Create accommodation
export const createAccommodation = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { title, description, address, country, latitude, longitude, roomType, pricePerNight, rating, notes } = req.body;

    // Validate required fields
    if (!title || !address || !country || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const accommodation = await prisma.accommodation.create({
      data: {
        userId,
        title,
        description: description || null,
        address,
        country,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        roomType: roomType || 'hotel',
        pricePerNight: pricePerNight ? parseFloat(pricePerNight) : null,
        rating: rating ? parseFloat(rating) : null,
        notes: notes || null,
      },
    });

    res.status(201).json(accommodation);
  } catch (error: any) {
    console.error('Create accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to create accommodation' });
  }
};

// Get all accommodations for user
export const getAccommodations = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { page = 1, limit = 10, roomType, country } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (roomType) where.roomType = roomType;
    if (country) where.country = country;

    const [accommodations, total] = await Promise.all([
      prisma.accommodation.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.accommodation.count({ where }),
    ]);

    res.json({
      data: accommodations,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Get accommodations error:', error);
    res.status(500).json({ error: error.message || 'Failed to get accommodations' });
  }
};

// Get accommodation by ID
export const getAccommodationById = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const accommodation = await prisma.accommodation.findUnique({
      where: { id: parseInt(id) },
    });

    if (!accommodation || accommodation.userId !== userId) {
      return res.status(404).json({ error: 'Accommodation not found' });
    }

    res.json(accommodation);
  } catch (error: any) {
    console.error('Get accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to get accommodation' });
  }
};

// Update accommodation
export const updateAccommodation = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const { title, description, address, country, latitude, longitude, roomType, pricePerNight, rating, notes } = req.body;

    const accommodation = await prisma.accommodation.findUnique({
      where: { id: parseInt(id) },
    });

    if (!accommodation || accommodation.userId !== userId) {
      return res.status(404).json({ error: 'Accommodation not found' });
    }

    const updated = await prisma.accommodation.update({
      where: { id: parseInt(id) },
      data: {
        title: title || accommodation.title,
        description: description !== undefined ? description : accommodation.description,
        address: address || accommodation.address,
        country: country || accommodation.country,
        latitude: latitude !== undefined ? parseFloat(latitude) : accommodation.latitude,
        longitude: longitude !== undefined ? parseFloat(longitude) : accommodation.longitude,
        roomType: roomType || accommodation.roomType,
        pricePerNight: pricePerNight !== undefined ? parseFloat(pricePerNight) : accommodation.pricePerNight,
        rating: rating !== undefined ? parseFloat(rating) : accommodation.rating,
        notes: notes !== undefined ? notes : accommodation.notes,
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Update accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to update accommodation' });
  }
};

// Delete accommodation
export const deleteAccommodation = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const accommodation = await prisma.accommodation.findUnique({
      where: { id: parseInt(id) },
    });

    if (!accommodation || accommodation.userId !== userId) {
      return res.status(404).json({ error: 'Accommodation not found' });
    }

    await prisma.accommodation.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Accommodation deleted successfully' });
  } catch (error: any) {
    console.error('Delete accommodation error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete accommodation' });
  }
};

// Search accommodations (basic string search)
export const searchAccommodations = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const query = q.trim().toLowerCase();

    const accommodations = await prisma.accommodation.findMany({
      where: {
        userId,
        OR: [
          { title: { contains: query } },
          { description: { contains: query } },
          { address: { contains: query } },
          { country: { contains: query } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(accommodations);
  } catch (error: any) {
    console.error('Search accommodations error:', error);
    res.status(500).json({ error: error.message || 'Failed to search accommodations' });
  }
};
