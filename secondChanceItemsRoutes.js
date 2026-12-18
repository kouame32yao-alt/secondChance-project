const express = require('express');
const multer = require('multer');
const { ObjectId } = require('mongodb');
const connectToDatabase = require('./db');

const router = express.Router();
const upload = multer({ dest: 'uploads/' });
const COLLECTION_NAME = 'secondChanceItems';

// GET /api/secondchance/items : Récupérer tous les éléments
router.get('/api/secondchance/items', async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const query = {};
    if (req.query.category) query.category = req.query.category;
    if (req.query.condition) query.condition = req.query.condition;

    const items = await db.collection(COLLECTION_NAME).find(query).toArray();
    return res.status(200).json(items);
  } catch (e) {
    return next(e);
  }
});

// GET /api/secondchance/items/:id : Récupérer un élément par son ID
router.get('/api/secondchance/items/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID invalide' });
    }

    const db = await connectToDatabase();
    const item = await db.collection(COLLECTION_NAME).findOne({ _id: new ObjectId(id) });

    if (!item) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }
    return res.status(200).json(item);
  } catch (e) {
    return next(e);
  }
});

// POST /api/secondchance/items : Créer un élément avec upload.single('file')
router.post('/api/secondchance/items', upload.single('file'), async (req, res, next) => {
  try {
    const db = await connectToDatabase();
    const newItem = {
      name: req.body.name,
      category: req.body.category,
      condition: req.body.condition,
      description: req.body.description,
      image: req.file ? req.file.filename : null,
      createdAt: new Date()
    };

    const result = await db.collection(COLLECTION_NAME).insertOne(newItem);
    return res.status(201).json({ ...newItem, _id: result.insertedId });
  } catch (e) {
    return next(e);
  }
});

// DELETE /api/secondchance/items/:id : Supprimer un élément par son ID
router.delete('/api/secondchance/items/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID invalide' });
    }

    const db = await connectToDatabase();
    const result = await db.collection(COLLECTION_NAME).deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Élément introuvable' });
    }
    return res.status(200).json({ message: 'Élément supprimé', id });
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
