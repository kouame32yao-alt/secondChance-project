const express = require('express');
const cors = require('cors');
const connectToDatabase = require('./db');
const secondChanceItemsRoutes = require('./secondChanceItemsRoutes');
const searchRoutes = require('./searchRoutes');

const app = express();
const port = process.env.PORT || 3060;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connexion initiale à la base de données au démarrage
connectToDatabase()
  .then(() => {
    console.log('Connecté à MongoDB avec succès');
  })
  .catch((err) => {
    console.error('Erreur de connexion à MongoDB :', err);
  });

// Montage des routes de l'API
app.use('/', secondChanceItemsRoutes);
app.use('/', searchRoutes);

// Route de vérification simple
app.get('/', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'secondChance-backend' });
});

// Middleware global de gestion d'erreurs
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erreur interne du serveur' });
});

app.listen(port, () => {
  console.log(`Serveur démarré sur le port ${port}`);
});

module.exports = app;
