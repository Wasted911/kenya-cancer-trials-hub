const { Router } = require('express');
const { runSync } = require('../services/sync.service');

const router = Router();

// POST /api/v1/sync/trigger
// Requires Authorization: Bearer <ADMIN_KEY>
router.post('/trigger', async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_KEY}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Run asynchronously so we don't block the request if it takes 30s
    runSync().catch(err => console.error('Background sync failed:', err));
    res.status(202).json({ message: 'Sync triggered in background' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
