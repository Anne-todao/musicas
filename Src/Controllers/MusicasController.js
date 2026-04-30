const musicaModel = require('../Models/MusicasModel');

exports.getAll = async (req, res) => {
    try{
        const musicas = await musicaModel.getAllMusicas();
        res.json(musicas);
    }catch (error) {
        console.error('Erro ao obter músicas:', error);
        return res.status(500).json({ error: 'Erro ao obter músicas' });
    }
};

exports.getByName = async (req, res) => {
    const { filtro } = req.query;
    try {
        const musicas = await musicaModel.GetMusicaByName(filtro);
        if (musicas.length === 0) {
            return res.status(404).json({ error: 'Nenhuma música encontrada com esse nome' });
        }
        res.json(musicas);
    } catch (error) {
        console.error('Erro ao buscar música por nome:', error);
        return res.status(500).json({ error: 'Erro ao buscar música por nome' });
    }
};

exports.getById = async (req, res) => {
    const { id } = req.params;
    try {
        const musica = await musicaModel.getMusicaById(id);
        if (!musica) {
            return res.status(404).json({ error: 'Música não encontrada' });
        }
        res.json(musica);
    } catch (error) {
        console.error('Erro ao buscar música por ID:', error);
        return res.status(500).json({ error: 'Erro ao buscar música por ID' });
    }
};

exports.create = async (req, res) => {
    const { nome, artista, album, genero, ano_lancamento, url_arquivo } = req.body;

    // Definir campos opcionais como null se vazios
    const data = {
        nome,
        artista,
        album: album || null,
        genero: genero || null,
        ano_lancamento,
        url_arquivo
    };

    if (!nome || !artista || !ano_lancamento || !url_arquivo) {
        return res.status(400).json({ error: 'Nome, artista, ano de lançamento e URL do arquivo são obrigatórios' });
    }

    try {
        const novaMusica = await musicaModel.createMusica(data);
        res.status(201).json(novaMusica);
    } catch (error) {
        console.error('Erro ao criar música:', error);
        return res.status(500).json({ error: 'Erro ao criar música' });
    }
};

exports.update= async (req, res) => {
    const id  = req.params.id;
    const { nome, artista, album, genero, ano_lancamento, url_arquivo } = req.body;


    try {
        const musicaAtualizada = await musicaModel.updateMusica(id, nome, artista, album, genero, ano_lancamento, url_arquivo);
        if (!musicaAtualizada) {
            return res.status(404).json({ error: 'Música não encontrada' });
        }
        res.json(musicaAtualizada);
    } catch (error) {
        console.error('Erro ao atualizar música:', error);
        return res.status(500).json({ error: 'Erro ao atualizar música' });
    }
};

exports.delete = async (req, res) => {
    const { id } = req.params;
    try {
        const musicaDeletada = await musicaModel.deleteMusica(id);
        if (!musicaDeletada) {
            return res.status(404).json({ error: 'Música não encontrada' });
        }
        res.json({ message: 'Música deletada com sucesso' });
    } catch (error) {
        console.error('Erro ao deletar música:', error);
        return res.status(500).json({ error: 'Erro ao deletar música' });
    }
};