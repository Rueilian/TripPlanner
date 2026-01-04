import { Router, Request, Response } from 'express';
import mapsService from '../services/mapsService';
import { verifyAuth } from '../middleware/auth';

const router = Router();

/**
 * POST /api/maps/geocode
 * 地址轉座標 或 座標轉地址
 */
router.post('/geocode', verifyAuth, async (req: Request, res: Response) => {
  try {
    const { address, lat, lng } = req.body;

    if (address) {
      // 地址轉座標
      const result = await mapsService.geocodeAddress(address);
      res.json(result);
    } else if (lat !== undefined && lng !== undefined) {
      // 座標轉地址
      const address = await mapsService.reverseGeocode(lat, lng);
      res.json({ address });
    } else {
      res.status(400).json({ error: '必須提供 address 或 lat/lng' });
    }
  } catch (error: any) {
    console.error('Geocode endpoint error:', error);
    res.status(500).json({ error: error.message || '地理編碼失敗' });
  }
});

/**
 * POST /api/maps/directions
 * 計算路線、距離和時間
 */
router.post('/directions', verifyAuth, async (req: Request, res: Response) => {
  try {
    const { origin, destination, mode } = req.body;

    if (!origin || !destination) {
      return res.status(400).json({ error: '必須提供 origin 和 destination' });
    }

    const result = await mapsService.getDirections(origin, destination, mode || 'driving');
    res.json(result);
  } catch (error: any) {
    console.error('Directions endpoint error:', error);
    res.status(500).json({ error: error.message || '路線計算失敗' });
  }
});

/**
 * GET /api/maps/places/search
 * 搜尋地點
 */
router.get('/places/search', verifyAuth, async (req: Request, res: Response) => {
  try {
    const { query, lat, lng, radius } = req.query;

    if (!query) {
      return res.status(400).json({ error: '必須提供 query 參數' });
    }

    const results = await mapsService.searchPlaces(
      query as string,
      lat ? parseFloat(lat as string) : undefined,
      lng ? parseFloat(lng as string) : undefined,
      radius ? parseInt(radius as string) : 5000
    );

    res.json(results);
  } catch (error: any) {
    console.error('Places search endpoint error:', error);
    res.status(500).json({ error: error.message || '地點搜尋失敗' });
  }
});

export default router;
