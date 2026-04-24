require('dotenv').config();
const express = require('express');
const path = require('path');
const MusicaRoutes = require('./Src/Routes/MusicasRoute');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos (public)
app.use(express.static('public'));

// Rotas
app.use('/musicas', MusicaRoutes);

// Rota de teste
app.get('/', (req, res) => {
    res.json({ message: 'API Musicas rodando com sucesso!' });
});

// Tratamento de erros 404
app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    //site para teste: 
    console.log(`Servidor rodando em http://localhost:${PORT}`);

    //Banco de dadoos:
    console.log(`Banco de dados rodando em http://localhost:${PORT}/musicas`)
});
