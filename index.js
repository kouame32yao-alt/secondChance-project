const natural = require('natural');
const express = require('express');
const app = express();
const port = process.env.PORT || 3060;

app.use(express.json());

// Exemple d'utilisation du package natural (tokenization)
const tokenizer = new natural.WordTokenizer();
console.log('Tokens test :', tokenizer.tokenize('Second chance backend service'));

app.get('/', (req, res) => {
  res.status(200).json({ message: 'Serveur index.js actif avec natural' });
});

app.listen(port, () => {
  console.log(`Serveur démarré sur le port ${port}`);
});
