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

// Create attraction
export const createAttraction = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { title, description, address, country, latitude, longitude, category, rating, notes } = req.body;

    // Validate required fields
    if (!title || !address || !country || latitude === undefined || longitude === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const attraction = await prisma.attraction.create({
      data: {
        userId,
        title,
        description: description || null,
        address,
        country,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        category: category || 'other',
        rating: rating ? parseFloat(rating) : null,
        notes: notes || null,
      },
    });

    res.status(201).json(attraction);
  } catch (error: any) {
    console.error('Create attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to create attraction' });
  }
};

// Get all attractions for user
export const getAttractions = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { page = 1, limit = 10, category, country } = req.query;

    const pageNum = parseInt(page as string) || 1;
    const limitNum = parseInt(limit as string) || 10;
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (category) where.category = category;
    if (country) where.country = country;

    const [attractions, total] = await Promise.all([
      prisma.attraction.findMany({
        where,
        skip,
        take: limitNum,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.attraction.count({ where }),
    ]);

    res.json({
      data: attractions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error: any) {
    console.error('Get attractions error:', error);
    res.status(500).json({ error: error.message || 'Failed to get attractions' });
  }
};

// Get attraction by ID
export const getAttractionById = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const attraction = await prisma.attraction.findUnique({
      where: { id: parseInt(id) },
    });

    if (!attraction || attraction.userId !== userId) {
      return res.status(404).json({ error: 'Attraction not found' });
    }

    res.json(attraction);
  } catch (error: any) {
    console.error('Get attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to get attraction' });
  }
};

// Update attraction
export const updateAttraction = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;
    const { title, description, address, country, latitude, longitude, category, rating, notes } = req.body;

    const attraction = await prisma.attraction.findUnique({
      where: { id: parseInt(id) },
    });

    if (!attraction || attraction.userId !== userId) {
      return res.status(404).json({ error: 'Attraction not found' });
    }

    const updated = await prisma.attraction.update({
      where: { id: parseInt(id) },
      data: {
        title: title || attraction.title,
        description: description !== undefined ? description : attraction.description,
        address: address || attraction.address,
        country: country || attraction.country,
        latitude: latitude !== undefined ? parseFloat(latitude) : attraction.latitude,
        longitude: longitude !== undefined ? parseFloat(longitude) : attraction.longitude,
        category: category || attraction.category,
        rating: rating !== undefined ? parseFloat(rating) : attraction.rating,
        notes: notes !== undefined ? notes : attraction.notes,
      },
    });

    res.json(updated);
  } catch (error: any) {
    console.error('Update attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to update attraction' });
  }
};

// Delete attraction
export const deleteAttraction = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { id } = req.params;

    const attraction = await prisma.attraction.findUnique({
      where: { id: parseInt(id) },
    });

    if (!attraction || attraction.userId !== userId) {
      return res.status(404).json({ error: 'Attraction not found' });
    }

    await prisma.attraction.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Attraction deleted successfully' });
  } catch (error: any) {
    console.error('Delete attraction error:', error);
    res.status(500).json({ error: error.message || 'Failed to delete attraction' });
  }
};

// Search attractions (basic string search)
export const searchAttractions = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const query = q.trim().toLowerCase();

    const attractions = await prisma.attraction.findMany({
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

    res.json(attractions);
  } catch (error: any) {
    console.error('Search attractions error:', error);
    res.status(500).json({ error: error.message || 'Failed to search attractions' });
  }
};
