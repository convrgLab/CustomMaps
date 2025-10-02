import { Router } from 'express';
import { prisma } from '../db';
import { requireAuth, AuthReq } from '../middleware/auth';
import { devMaps, getNextMapId } from '../sharedData';

const router = Router();

router.get('/', requireAuth, async (req: AuthReq, res, next) => {
  try {
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const { page = '1', limit = '20', search = '' } = req.query as any;
      let filteredMaps = devMaps.filter(map => map.userId === req.user!.id);
      
      if (search) {
        filteredMaps = filteredMaps.filter(map => 
          map.title.toLowerCase().includes(search.toLowerCase()) ||
          (map.description && map.description.toLowerCase().includes(search.toLowerCase()))
        );
      }
      
      const skip = (parseInt(page) - 1) * parseInt(limit);
      const data = filteredMaps.slice(skip, skip + parseInt(limit));
      const total = filteredMaps.length;
      
      return res.json({ 
        data, 
        pagination: { 
          page: parseInt(page), 
          limit: parseInt(limit), 
          total, 
          totalPages: Math.ceil(total / parseInt(limit)) 
        }
      });
    }
    
    const { page = '1', limit = '20', search = '', sort = 'createdAt', order = 'desc' } = req.query as any;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const where: any = { userId: req.user!.id };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } }
      ];
    }
    const [data, total] = await Promise.all([
      prisma.map.findMany({ where, skip, take: parseInt(limit), orderBy: { [sort]: order } as any }),
      prisma.map.count({ where })
    ]);
    res.json({ data, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) }});
  } catch (e) { next(e); }
});

router.get('/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const map = devMaps.find(m => m.id === req.params.id && m.userId === req.user!.id);
      if (!map) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
      return res.json(map);
    }
    
    const map = await prisma.map.findFirst({ where: { id: req.params.id, userId: req.user!.id } });
    if (!map) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
    res.json(map);
  } catch (e) { next(e); }
});

router.post('/', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { title, description, tags = [], style = 'light' } = req.body || {};
    if (!title) return res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Title required' }});
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const map = {
        id: getNextMapId(),
        title,
        description,
        tags,
        style,
        userId: req.user!.id,
        pinCount: 0,
        isPublic: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      devMaps.push(map);
      return res.json(map);
    }
    
    const map = await prisma.map.create({ data: { title, description, tags, style, userId: req.user!.id } });
    res.json(map);
  } catch (e) { next(e); }
});

router.patch('/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { id } = req.params;
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const mapIndex = devMaps.findIndex(map => map.id === id && map.userId === req.user!.id);
      if (mapIndex === -1) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
      }
      
      const updatedMap = {
        ...devMaps[mapIndex],
        ...req.body,
        updatedAt: new Date().toISOString()
      };
      devMaps[mapIndex] = updatedMap;
      return res.json(updatedMap);
    }
    
    const owner = await prisma.map.findFirst({ where: { id, userId: req.user!.id } });
    if (!owner) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
    const map = await prisma.map.update({ where: { id }, data: { ...req.body } });
    res.json(map);
  } catch (e) { next(e); }
});

router.delete('/:id', requireAuth, async (req: AuthReq, res, next) => {
  try {
    const { id } = req.params;
    
    // Dev mode: use in-memory storage
    if (process.env.NODE_ENV === 'development') {
      const mapIndex = devMaps.findIndex(map => map.id === id && map.userId === req.user!.id);
      if (mapIndex === -1) {
        return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
      }
      
      devMaps.splice(mapIndex, 1);
      return res.json({ ok: true });
    }
    
    const owner = await prisma.map.findFirst({ where: { id, userId: req.user!.id } });
    if (!owner) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Map not found' }});
    await prisma.map.delete({ where: { id } });
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default router;


