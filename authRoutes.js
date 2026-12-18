const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectToDatabase = require('./db');

const router = express.Router();
const USERS_COLLECTION = 'users';
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_second_chance';

// POST /api/auth/register : Inscription utilisateur
router.post('/api/auth/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const db = await connectToDatabase();
    const existingUser = await db.collection(USERS_COLLECTION).findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: 'Cet utilisateur existe déjà' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
      name: name || '',
      email,
      password: hashedPassword,
      createdAt: new Date()
    };

    const result = await db.collection(USERS_COLLECTION).insertOne(newUser);
    return res.status(201).json({
      id: result.insertedId,
      name: newUser.name,
      email: newUser.email
    });
  } catch (e) {
    return next(e);
  }
});

// POST /api/auth/login : Connexion utilisateur
router.post('/api/auth/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const db = await connectToDatabase();
    const user = await db.collection(USERS_COLLECTION).findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Identifiants invalides' });
    }

    const token = jwt.sign(
      { userId: user._id.toString(), email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (e) {
    return next(e);
  }
});

// PUT /api/auth/user : Mise à jour des informations utilisateur
router.put('/api/auth/user', async (req, res, next) => {
  try {
    const { email, name, newEmail } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email actuel requis pour la mise à jour' });
    }

    const db = await connectToDatabase();
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (newEmail !== undefined) updateFields.email = newEmail;
    updateFields.updatedAt = new Date();

    const result = await db.collection(USERS_COLLECTION).findOneAndUpdate(
      { email },
      { $set: updateFields },
      { returnDocument: 'after' }
    );

    const updatedUser = result && result.value ? result.value : result;
    if (!updatedUser) {
      return res.status(404).json({ error: 'Utilisateur introuvable' });
    }

    return res.status(200).json({
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email
    });
  } catch (e) {
    return next(e);
  }
});

module.exports = router;
