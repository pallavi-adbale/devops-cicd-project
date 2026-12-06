const express = require('express');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('<h1>Success! Jenkins + Docker CI/CD Pipeline is Live!</h1>');
});

app.get('/health', (req, res) => {
  res.status(200).send('Healthy');
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
