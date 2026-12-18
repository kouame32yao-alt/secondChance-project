const express = require('express');
const connectToDatabase = require('./db');

const router = express.Router();
const COLLECTION_NAME = 'secondChanceItems';

// GET /api/secondchance/search : Filtrer par catégorie (et recherche optionnelle)
router.get('/api/secondchance/search', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const query = {};

    // Filtrage par catégorie
    if (req.query.category && req.query.category.trim() !== '') {
      query.category = { $regex: new RegExp(req.query.category.trim(), 'i') };
    }

    // Filtrage optionnel par état (condition)
    if (req.query.condition && req.query.condition.trim() !== '') {
      query.condition = { $regex: new RegExp(req.query.condition.trim(), 'i') };
    }

    // Recherche optionnelle par mot-clé dans le nom ou la description
    if (req.query.q && req.query.q.trim() !== '') {
      const keywordRegex = new RegExp(req.query.q.trim(), 'i');
      query.$or = [
        { name: { $regex: keywordRegex } },
        { description: { $regex: keywordRegex } }
      ];
    }

    const items = await db.collection(COLLECTION_NAME).find(query).toArray();
    return res.status(200).json(items);
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
