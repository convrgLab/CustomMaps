import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, AuthReq } from '../middleware/auth';
import { devPins, getNextPinId, updateMapPinCount } from '../sharedData';

const router = Router();

router.get('/maps/:mapId/pins', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { mapId } = req.params;
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      // Check if map exists and belongs to user (simplified check)
      const pins = devPins.filter(pin => pin.mapId === mapId);
      return res.json({ data: pins });
    }
    
    const owner = await prisma.map.findFirst({ where: { id: mapId, userId: req.user!.id } });
    if (!owner) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
    const { category, tags, search } = req.query as any;
    const where: any = { mapId };
    if (category) where.category = { in: String(category).split(',') };
    if (tags) where.tags = { hasSome: String(tags).split(',') };
    if (search) where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { address: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
    const pins = await prisma.pin.findMany({ where });
    res.json({ data: pins });
  } catch (e) { next(e); }
});

router.get('/pins/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const pin = await prisma.pin.findUnique({ where: { id: req.params.id } });
    if (!pin) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Pin not found' }});
    const owns = await prisma.map.findFirst({ where: { id: pin.mapId, userId: req.user!.id } });
    if (!owns) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Not allowed' }});
    res.json(pin);
  } catch (e) { next(e); }
});

router.post('/maps/:mapId/pins', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { mapId } = req.params;
    const { name, category = 'custom', lat = 0, lng = 0, address, tags = [], rating, images = [], description } = req.body || {};
    if (!name) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Name required' }});
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const pin = {
        id: getNextPinId(),
        mapId,
        name,
        category,
        lat,
        lng,
        address,
        tags,
        rating,
        images,
        description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      devPins.push(pin);
      
      // Update the map's pin count
      updateMapPinCount(mapId);
      
      return res.json(pin);
    }
    
    const map = await prisma.map.findFirst({ where: { id: mapId, userId: req.user!.id } });
    if (!map) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
    const pin = await prisma.pin.create({ data: { mapId, name, category: category as any, lat, lng, address, tags, rating, images, description, location: Buffer.from('') } });
    res.json(pin);
  } catch (e) { next(e); }
});

router.patch('/pins/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { id } = req.params;
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const pinIndex = devPins.findIndex(pin => pin.id === id);
      if (pinIndex === -1) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Pin not found' }});
      }
      
      const updatedPin = {
        ...devPins[pinIndex],
        ...req.body,
        updatedAt: new Date().toISOString()
      };
      devPins[pinIndex] = updatedPin;
      
      // Update the map's pin count
      updateMapPinCount(updatedPin.mapId);
      
      return res.json(updatedPin);
    }
    
    const existing = await prisma.pin.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Pin not found' }});
    const owns = await prisma.map.findFirst({ where: { id: existing.mapId, userId: req.user!.id } });
    if (!owns) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Not allowed' }});
    const pin = await prisma.pin.update({ where: { id }, data: { ...req.body } });
    res.json(pin);
  } catch (e) { next(e); }
});

router.delete('/pins/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { id } = req.params;
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const pinIndex = devPins.findIndex(pin => pin.id === id);
      if (pinIndex === -1) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Pin not found' }});
      }
      
      const mapId = devPins[pinIndex].mapId;
      devPins.splice(pinIndex, 1);
      
      // Update the map's pin count
      updateMapPinCount(mapId);
      
      return res.json({ ok: true });
    }
    
    const pin = await prisma.pin.findUnique({ where: { id } });
    if (!pin) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Pin not found' }});
    const owns = await prisma.map.findFirst({ where: { id: pin.mapId, userId: req.user!.id } });
    if (!owns) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Not allowed' }});
    await prisma.pin.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;


