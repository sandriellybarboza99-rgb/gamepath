// detalhes.js

const API_KEY = '5427533b5baf4eea9ff733dd0e17b673';
const BASE_URL = 'https://api.rawg.io/api';

// --- ELEMENTOS DO DOM ---
const tituloJogo = document.getElementById('titulo-jogo');
const imagemJogo = document.getElementById('imagem-jogo');
const generoJogo = document.getElementById('genero-jogo');
const plataformaJogo = document.getElementById('plataforma-jogo');
const lancamentoJogo = document.getElementById('lancamento-jogo');
const descricaoJogo = document.getElementById('descricao-jogo');
const screenshotsContainer = document.getElementById('screenshots-container');
const btnFavorito = document.getElementById('btn-favorito');
const btnVoltar = document.getElementById('btn-voltar'); // <--- NOME ALTERADO!

// Variáveis de Estado
let myFavorites = [];
let currentGameId = null;

// --- FUNÇÕES DE ARMAZENAMENTO LOCAL ---

function loadFavorites() {
    // Carrega a lista de IDs de favoritos
    myFavorites = JSON.parse(localStorage.getItem('myGameFavorites')) || [];
}

function saveFavorites() {
    // Salva a lista de IDs de favoritos
    localStorage.setItem('myGameFavorites', JSON.stringify(myFavorites));
}

// --- FUNÇÕES DE LÓGICA ---

// Obtém o ID do jogo da URL (Query Parameter)
function getGameIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

// Atualiza o texto e a classe do botão Favoritar
function updateFavoriteButtonState() {
    if (currentGameId && myFavorites.includes(currentGameId)) {
        btnFavorito.textContent = 'Remover dos Favoritos';
        btnFavorito.classList.add('is-favorite');
    } else {
        btnFavorito.textContent = 'Adicionar aos Favoritos';
        btnFavorito.classList.remove('is-favorite');
    }
}

// Gerencia o clique no botão Favoritar
function handleFavoriteClick() {
    if (!currentGameId) return;

    const index = myFavorites.indexOf(currentGameId);

    if (index > -1) {
        // Remover
        myFavorites.splice(index, 1);
    } else {
        // Adicionar
        myFavorites.push(currentGameId);
    }

    saveFavorites();
    updateFavoriteButtonState(); // Atualiza o estado do botão na tela
}

// FUNÇÃO ATUALIZADA: Redireciona para a página principal
function handleGoBack() { // Nome da função atualizado (opcional, mas recomendado)
    // Redireciona para a página principal (index.html).
    window.location.href = 'index.html'; 
}


// --- FUNÇÕES DE BUSCA DA API ---

// Busca os detalhes do jogo específico
async function fetchGameDetails(gameId) {
    // Implemente um indicador de loading se desejar
    try {
        const response = await fetch(`${BASE_URL}/games/${gameId}?key=${API_KEY}`);
        if (!response.ok) throw new Error('Falha ao buscar detalhes do jogo.');
        return await response.json();
    } catch (error) {
        console.error("Erro ao buscar detalhes:", error);
        return null;
    }
}

// Busca as screenshots do jogo
async function fetchScreenshots(gameId) {
    try {
        const response = await fetch(`${BASE_URL}/games/${gameId}/screenshots?key=${API_KEY}`);
        if (!response.ok) throw new Error('Falha ao buscar screenshots.');
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Erro ao buscar screenshots:", error);
        return [];
    }
}

// --- FUNÇÃO DE RENDERIZAÇÃO ---

// Exibe os detalhes na tela
async function displayGameDetails(game) {
    if (!game) {
        tituloJogo.textContent = 'Jogo não encontrado.';
        descricaoJogo.textContent = 'O ID fornecido não corresponde a um jogo válido.';
        return;
    }

    // 1. Renderiza os Detalhes
    tituloJogo.textContent = game.name;
    imagemJogo.src = game.background_image || 'placeholder.jpg';
    imagemJogo.alt = game.name;

    generoJogo.textContent = game.genres.map(g => g.name).join(', ') || 'N/A';
    plataformaJogo.textContent = game.platforms.map(p => p.platform.name).join(', ') || 'N/A';
    lancamentoJogo.textContent = game.released || 'N/A';
    
    // A API RAWG retorna a descrição em HTML. Usamos innerHTML para renderizá-lo.
    descricaoJogo.innerHTML = game.description || 'Nenhuma descrição disponível.';

    // 2. Renderiza as Screenshots (busca separada)
    const screenshots = await fetchScreenshots(game.id);
    screenshotsContainer.innerHTML = ''; // Limpa o container
    
    if (screenshots.length > 0) {
        screenshots.forEach(screenshot => {
            const img = document.createElement('img');
            img.src = screenshot.image;
            img.alt = `Screenshot de ${game.name}`;
            img.className = 'screenshot-image'; // Use esta classe para estilizar
            screenshotsContainer.appendChild(img);
        });
    } else {
        screenshotsContainer.innerHTML = '<p>Nenhuma screenshot disponível.</p>';
    }
}

// --- INICIALIZAÇÃO DA PÁGINA ---
async function initDetailsPage() {
    // 1. Obtém o ID
    const id = getGameIdFromUrl();
    
    if (id) {
        currentGameId = parseInt(id); // Define o ID atual e garante que é um número
        
        // 2. Carrega os favoritos locais
        loadFavorites();

        // 3. Busca e exibe os detalhes
        const gameDetails = await fetchGameDetails(id);
        await displayGameDetails(gameDetails); // Usa 'await' para esperar as screenshots

        // 4. Configura o botão de Favoritos
        updateFavoriteButtonState();
        btnFavorito.addEventListener('click', handleFavoriteClick);
        
    } else {
        tituloJogo.textContent = 'Erro de Acesso';
        descricaoJogo.textContent = 'Nenhum ID de jogo fornecido na URL.';
    }
    
    // Configura o botão de Voltar
    if (btnVoltar) {
        btnVoltar.addEventListener('click', handleGoBack); // Chamando a função atualizada
    }
}

// Inicia o script
document.addEventListener('DOMContentLoaded', initDetailsPage);