// API Base URL
const API_BASE = '/musicas';

// Elementos do DOM
const musicForm = document.getElementById('musicForm');
const formMessage = document.getElementById('formMessage');
const queryType = document.getElementById('queryType');
const queryParamsContainer = document.getElementById('queryParamsContainer');
const idInput = document.getElementById('idInput');
const filterInput = document.getElementById('filterInput');
const eventId = document.getElementById('musicId'); // Ajustado para musicId conforme o HTML
const filterText = document.getElementById('filterText');
const queryBtn = document.getElementById('queryBtn');
const queryResults = document.getElementById('queryResults');

// ===== FORMULÁRIO DE CADASTRO =====
musicForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(musicForm);
    
    // Mapeamento corrigido para bater com os names do HTML e chaves do Controller
    const data = {
        nome: formData.get('titulo'),      // Pegando name="titulo" do HTML
        artista: formData.get('Artist'),  // Pegando name="Artist" do HTML
        album: formData.get('album'),
        genero: formData.get('genero'),
        ano_lancamento: formData.get('data'), // Enviando a string AAAA-MM-DD diretamente
        url_arquivo: formData.get('url') || null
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
        // Exibe o nome retornado pelo servidor
        showFormMessage(`Música "${musica.nome}" cadastrada com sucesso!`, 'success');
        musicForm.reset();
    } catch (error) {
        showFormMessage(`Erro: ${error.message}`, 'error');
    }
});

// ===== CONTROLE DE TIPO DE CONSULTA =====
queryType.addEventListener('change', (e) => {
    const selectedType = e.target.value;

    idInput.style.display = 'none';
    filterInput.style.display = 'none';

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
                const id = eventId.value.trim();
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
        const musicas = Array.isArray(data) ? data : [data];

        if (musicas.length === 0 || !musicas[0]) {
            queryResults.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📭</div>
                    <div class="empty-state-text">Nenhuma música encontrada</div>
                </div>
            `;
            return;
        }

        displayMusicas(musicas);
    } catch (error) {
        queryResults.innerHTML = `<div class="message error">Erro: ${error.message}</div>`;
    }
});

// ===== FUNÇÃO PARA EXIBIR MÚSICAS =====
function displayMusicas(musicas) {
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
                            <span class="event-detail-label">Album</span>
                            <span class="event-detail-value">${musica.album}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">Genero</span>
                            <span class="event-detail-value">${musica.genero}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">Lançamento</span>
                            <span class="event-detail-value">${formatDate(musica.ano_lancamento)}</span>
                        </div>
                        <div class="event-detail-item">
                            <span class="event-detail-label">URL</span>
                            <span class="event-detail-value">${musica.url_arquivo || 'N/A'}</span>
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="btn-edit" data-event-id="${musica.id}">Editar</button>
                        <button class="btn-delete" data-event-id="${musica.id}">Deletar</button>
                    </div>
                </div>
            </div>
        `;
    });

    queryResults.innerHTML = html;
    attachEventActions();
}

// ===== FUNÇÕES AUXILIARES =====
function attachEventActions() {
    document.querySelectorAll('.btn-edit').forEach(button => {
        button.addEventListener('click', () => openEditModal(button.dataset.eventId));
    });

    document.querySelectorAll('.btn-delete').forEach(button => {
        button.addEventListener('click', () => deleteMusica(button.dataset.eventId));
    });
}

// Elementos do Modal
const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editMessage = document.getElementById('editMessage');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const editEventId = document.getElementById('editEventId');
const editNome = document.getElementById('editNome');
const editArtista = document.getElementById('editArtista');
const editAlbum = document.getElementById('editAlbum');
const editGenero = document.getElementById('editGenero');
const editAnoLancamento = document.getElementById('editAno'); // Ajustado para editAno conforme HTML
const editUrlArquivo = document.getElementById('editUrl'); // Ajustado para editUrl conforme HTML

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
            editEventId.value = musica.id;
            editNome.value = musica.nome || '';
            editArtista.value = musica.artista || '';
            editAlbum.value = musica.album || '';
            editGenero.value = musica.genero || '';
            // Formata a data para o input (YYYY-MM-DD)
            editAnoLancamento.value = musica.ano_lancamento ? musica.ano_lancamento.split('T')[0] : '';
            editUrlArquivo.value = musica.url_arquivo || '';
            showEditMessage('', '');
            editModal.classList.add('active');
        })
        .catch(error => {
            alert(`Erro: ${error.message}`);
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
    if (event.target === editModal) closeEditModal();
});

editForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const id = editEventId.value;
    let anoValor = editAnoLancamento.value;


    if (anoValor.length === 4 && !anoValor.includes('-')) {
        anoValor = `${anoValor}-01-01`;
    }

    const data = {
        nome: editNome.value,
        artista: editArtista.value,
        album: editAlbum.value,
        genero: editGenero.value,
        ano_lancamento: anoValor, 
        url_arquivo: editUrlArquivo.value
    };

    try {
        showEditMessage('Salvando...', 'loading');

        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao atualizar música');
        }

        showEditMessage('Música atualizada com sucesso!', 'success');
        setTimeout(() => {
            closeEditModal();
            refreshCurrentQuery();
        }, 700);
    } catch (error) {
        showEditMessage(`Erro: ${error.message}`, 'error');
    }
});
async function deleteMusica(id) {
    if (!confirm('Deseja realmente deletar esta música?')) return;

    try {
        const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao deletar música');
        }

        refreshCurrentQuery();
    } catch (error) {
        alert(`Erro: ${error.message}`);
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
    // Adiciona compensação de fuso horário para não retroceder um dia
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    return date.toLocaleDateString('pt-BR');
}

// Inicialização
idInput.style.display = 'none';
filterInput.style.display = 'none';