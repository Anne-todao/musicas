const pool = require('../Config/db');

exports.getAllMusicas = async (req, res) => {
    const text = 'SELECT id, nome, artista, album, genero, ano_lancamento, url_arquivo FROM musicas ORDER BY id';
    const result = await pool.query(text);
    return result.rows;
};

exports.getMusicaById = async (id) => {
    const text = 'SELECT id, nome, artista, album, genero, ano_lancamento, url_arquivo FROM musicas WHERE id = $1';
    const values = [id];
    const result = await pool.query(text, values);
    return result.rows[0];
};

exports.GetMusicaByName = async (nome) => {
    const text = 'SELECT id, nome, artista, album, genero, ano_lancamento, url_arquivo FROM musicas WHERE nome ILIKE $1';
    const values = [`%${nome}%`];
    const result = await pool.query(text, values);
    return result.rows;
};

exports.createMusica = async ({ nome, artista, album, genero, ano_lancamento, url_arquivo }) => {
    const text = 'INSERT INTO musicas (nome, artista, album, genero, ano_lancamento, url_arquivo) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *';
    const values = [nome, artista, album, genero, ano_lancamento, url_arquivo];
    const result = await pool.query(text, values);
    return result.rows[0];
};

exports.updateMusica = async (id, nome, artista, album, genero, ano_lancamento, url_arquivo ) => {
    const text = 'UPDATE musicas SET nome = $1, artista = $2, album = $3, genero = $4, ano_lancamento = $5, url_arquivo = $6 WHERE id = $7 RETURNING *';
    const values = [nome, artista, album, genero, ano_lancamento, url_arquivo, id];
    const result = await pool.query(text, values);
    return result.rows[0];
};

exports.deleteMusica = async (id) => {
    const text = 'DELETE FROM musicas WHERE id = $1 RETURNING *';
    const values = [id];
    const result = await pool.query(text, values);
    return result.rows[0];
};
