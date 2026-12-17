const express = require('express');

const path = require('path');

const crud = require('./crud/crud');

const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/ads', crud.getAllAds);
app.get('/api/ads/:id', crud.getAdById);
app.post('/api/ads', crud.createAd);
app.put('/api/ads/:id', crud.updateAd);
app.delete('/api/ads/:id', crud.deleteAd);

app.listen(PORT, function() {
    console.log(`сервер запущен: http://localhost:${PORT}`);
});
