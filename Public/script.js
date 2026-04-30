// API Base URL
const API_BASE = '/musicas';

// Elementos do DOM
const musicForm = document.getElementById('musicForm');
const formMessage = document.getElementById('formMessage');
const queryType = document.getElementById('queryType');
const queryParamsContainer = document.getElementById('queryParamsContainer');
const idInput = document.getElementById('idInput');
const filterInput = document.getElementById('filterInput');
const musicId = document.getElementById('musicId');
const filterText = document.getElementById('filterText');
const queryBtn = document.getElementById('queryBtn');
const queryResults = document.getElementById('queryResults');

// ===== FORMULÁRIO DE CADASTRO =====
musicForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(musicForm);
    const data = {
        nome: formData.get('nome'),
        artista: formData.get('artista'),
        album: formData.get('album'),
        genero: formData.get('genero'),
        ano_lancamento: formData.get('ano_lancamento'),
        url_arquivo: formData.get('url_arquivo')
    };

    try {
        showFormMessage('Enviando...', 'loading');

        const response = await fetch(API_BASE, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao cadastrar música');
        }

        const musica = await response.json();
        showFormMessage(`Música, "${musica.nome}", cadastrada com sucesso!`, 'success');
        musicForm.reset();
    } catch (error) {
        showFormMessage(`Erro: ${error.message}`, 'error');
    }
});

// ===== CONTROLE DE TIPO DE CONSULTA =====
queryType.addEventListener('change', (e) => {
    const selectedType = e.target.value;

    // Esconder todos os inputs
    idInput.style.display = 'none';
    filterInput.style.display = 'none';

    // Mostrar input apropriado
    if (selectedType === 'getById') {
        idInput.style.display = 'flex';
    } else if (selectedType === 'getByFilter') {
        filterInput.style.display = 'flex';
    }
});

// ===== EXECUÇÃO DE CONSULTAS =====
queryBtn.addEventListener('click', async () => {
    const selectedType = queryType.value;

    try {
        queryResults.innerHTML = '<div class="message loading">Carregando...</div>';

        let url = API_BASE;

        switch (selectedType) {
            case 'getAll':
                url = API_BASE;
                break;
            case 'getById':
                const id = musicId.value.trim();
                if (!id) {
                    queryResults.innerHTML = '<div class="message error">Por favor, digite um ID</div>';
                    return;
                }
                url = `${API_BASE}/${id}`;
                break;
            case 'getByFilter':
                const filtro = filterText.value.trim();
                if (!filtro) {
                    queryResults.innerHTML = '<div class="message error">Por favor, digite um filtro</div>';
                    return;
                }
                url = `${API_BASE}/buscar?filtro=${encodeURIComponent(filtro)}`;
                break;
         }

        const response = await fetch(url);

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro na consulta');
        }

        const data = await response.json();

        // Tratar resposta (pode ser array ou objeto único)
        const musicas = Array.isArray(data) ? data : [data];

        if (musicas.length === 0) {
            queryResults.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <div class="empty-state-text">Nenhuma música encontrada</div>
                </div>
            `;
            return;
        }

        displayMusics(musicas);
    } catch (error) {
        queryResults.innerHTML = `<div class="message error">Erro: ${error.message}</div>`;
    }
});

// ===== FUNÇÃO PARA EXIBIR MÚSICAS =====
function displayMusics(musicas) {
    let html = `<div class="results-title">📋 Resultados (${musicas.length})</div>`;

    musicas.forEach(musica => {
        html += `
            <div class="event-card">
                <div class="event-info">
                    <div class="event-title">${musica.nome}</div>
                    <div class="event-detail">
                        <div class="event-detail-item">
                            <span class="event-detail-label">ID</span>
                            <span class="event-detail-value">${musica.id}</span>
                        </div>
                         <div class="event-detail-item">
                            <span class="event-detail-label">Artista</span>
                            <span class="event-detail-value">${musica.artista}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">Álbum</span>
                            <span class="event-detail-value">${musica.album || 'N/A'}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">Gênero</span>
                            <span class="event-detail-value">${musica.genero || 'N/A'}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">Lançamento</span>
                            <span class="event-detail-value">${formatDate(musica.ano_lancamento)}</span>
                        </div>
                    </div>
                    ${musica.url_arquivo ? `<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--border-color); font-size: 0.85em;"><a href="${musica.url_arquivo}" target="_blank">🔗 Link do Arquivo</a></div>` : ''}
                    <div class="event-actions">
                        <button class="btn-edit" data-music-id="${musica.id}">Editar</button>
                        <button class="btn-delete" data-music-id="${musica.id}">Deletar</button>
                    </div>
                </div>
            </div>
        `;
    });

    queryResults.innerHTML = html;
    attachMusicActions();
}

// ===== FUNÇÕES AUXILIARES =====
function attachMusicActions() {
    document.querySelectorAll('.btn-edit').forEach(button => {
        button.addEventListener('click', () => openEditModal(button.dataset.musicId));
    });

    document.querySelectorAll('.btn-delete').forEach(button => {
         button.addEventListener('click', () => deleteMusic(button.dataset.musicId));
    });
}

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editMessage = document.getElementById('editMessage');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editMusicId = document.getElementById('editMusicId');
const editNome = document.getElementById('editNome');
const editArtista = document.getElementById('editArtista');
const editAlbum = document.getElementById('editAlbum');
const editGenero = document.getElementById('editGenero');
const editAnoLancamento = document.getElementById('editAnoLancamento');
const editUrlArquivo = document.getElementById('editUrlArquivo');

function openEditModal(id) {
    fetch(`${API_BASE}/${id}`)
        .then(async response => {
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Erro ao carregar música');
            }
            return response.json();
        })
        .then(musica => {
            editMusicId.value = musica.id;
            editNome.value = musica.nome || '';
            editArtista.value = musica.artista || '';
            editAlbum.value = musica.album || '';
            editGenero.value = musica.genero || '';
            editAnoLancamento.value = musica.ano_lancamento ? musica.ano_lancamento.split('T')[0] : '';
            editUrlArquivo.value = musica.url_arquivo || '';
            showEditMessage('', '');
            editModal.classList.add('active');
        })
        .catch(error => {
            queryResults.innerHTML = `<div class="message error">Erro: ${error.message}</div>`;
        });
}

function closeEditModal() {
    editModal.classList.remove('active');
}

function showEditMessage(message, type) {
    editMessage.textContent = message;
    editMessage.className = `message ${type}`;
}

closeModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);
editModal.addEventListener('click', (event) => {
    if (event.target === editModal) {
        closeEditModal();
    }
});

editForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = editMusicId.value;
    const data = {
        nome: editNome.value,
        artista: editArtista.value,
        album: editAlbum.value || null,
        genero: editGenero.value || null,
        ano_lancamento: editAnoLancamento.value,
        url_arquivo: editUrlArquivo.value || null
    };

    try {
        showEditMessage('Salvando...', 'loading');

        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao atualizar música');
        }

        await response.json();
        showEditMessage('Música atualizada com sucesso!', 'success');
        setTimeout(() => {
            closeEditModal();
            refreshCurrentQuery();
             }, 700);
    } catch (error) {
        showEditMessage(`Erro: ${error.message}`, 'error');
    }
});

async function deleteMusic(id) {
    if (!confirm('Deseja realmente deletar esta música?')) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao deletar música');
        }

        await response.json();
        refreshCurrentQuery();
    } catch (error) {
        queryResults.innerHTML = `<div class="message error">Erro: ${error.message}</div>`;
    }
}

function refreshCurrentQuery() {
    queryBtn.click();
}

function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `message ${type}`;
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

// Inicializar com input oculto
idInput.style.display = 'none';
filterInput.style.display = 'none';