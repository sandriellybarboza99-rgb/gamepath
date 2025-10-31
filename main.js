// Aguarda o DOM carregar antes de executar o script
document.addEventListener('DOMContentLoaded', () => {

    // --- VARIÁVEIS PRINCIPAIS ---
    const API_KEY = '5427533b5baf4eea9ff733dd0e17b673';
    const BASE_URL = 'https://api.rawg.io/api';

    // Elementos do DOM
    const gamesGrid = document.getElementById('games-grid');
    const loading = document.getElementById('loading');
    const pageTitle = document.getElementById('page-title');

    // Navegação
    const navButtons = document.querySelectorAll('.nav-button');
    const btnHome = document.getElementById('btn-home');
    const btnLibrary = document.getElementById('btn-library');
    const btnFavorites = document.getElementById('btn-favorites');

    // Filtros
    const searchForm = document.querySelector('.search-form');
    const searchBar = document.getElementById('search-bar');
    const filterPlatform = document.getElementById('filter-platform');
    const filterGenre = document.getElementById('filter-genre');

    // Estado da Aplicação
    let currentView = 'home'; // 'home', 'library', 'favorites'
    let myLibrary = [];
    let myFavorites = [];

    // --- INICIALIZAÇÃO ---

    function init() {
        loadFromLocalStorage();
        addEventListeners();
        fetchAndDisplayGames(); // Carrega os jogos iniciais
    }


    function loadFromLocalStorage() {
        myLibrary = JSON.parse(localStorage.getItem('myGameLibrary')) || [];
        myFavorites = JSON.parse(localStorage.getItem('myGameFavorites')) || [];
    }


    function saveToLocalStorage() {
        localStorage.setItem('myGameLibrary', JSON.stringify(myLibrary));
        localStorage.setItem('myGameFavorites', JSON.stringify(myFavorites));
    }

    // --- LÓGICA DE EVENTOS ---

    function addEventListeners() {
        // Navegação do Rodapé
        navButtons.forEach(button => {
            button.addEventListener('click', () => {
                currentView = button.dataset.view;
                updateView();
                updateActiveNavButton(button);
            });
        });

        // Evento de click do formulário
        searchForm.addEventListener('submit', (event) => {
            event.preventDefault(); // Impede o recarregamento da página
            handleFilterChange();   // Roda a busca
        });

        // Eventos de mudança nos filtros
        filterPlatform.addEventListener('change', handleFilterChange);
        filterGenre.addEventListener('change', handleFilterChange);

        // Ações nos Cards (Adicionar/Remover)
        gamesGrid.addEventListener('click', handleCardActions);
        gamesGrid.addEventListener('click', handleCardClick);
    }

    // --- LÓGICA DE VISUALIZAÇÃO (VIEWS) ---

    // Atualiza o conteúdo principal baseado na view (home, library, favorites)
    function updateView() {
        switch (currentView) {
            case 'home':
                pageTitle.textContent = 'Explorar Jogos';
                fetchAndDisplayGames();
                break;
            case 'library':
                pageTitle.textContent = 'Minha Biblioteca';
                displayGamesFromList(myLibrary);
                break;
            case 'favorites':
                pageTitle.textContent = 'Meus Favoritos';
                displayGamesFromList(myFavorites);
                break;
        }
    }

    // Destaca o botão de navegação ativo
    function updateActiveNavButton(activeButton) {
        navButtons.forEach(button => button.classList.remove('active'));
        activeButton.classList.add('active');
    }

    // Chamado quando qualquer filtro muda
    function handleFilterChange() {
        // Só busca na API se estivermos na tela 'home'
        if (currentView === 'home') {
            fetchAndDisplayGames();
        }
    }

    // Busca jogos da API com base nos filtros atuais
    async function fetchAndDisplayGames() {
        showLoading(true);
        gamesGrid.innerHTML = '';

        try {
            // Constrói a URL com os parâmetros de filtro
            let params = new URLSearchParams({
                key: API_KEY,
            });

            if (searchBar.value) {
                params.append('search', searchBar.value);
            }
            if (filterPlatform.value) {
                params.append('platforms', filterPlatform.value);
            }
            if (filterGenre.value) { // Adiciona o filtro de gênero
                params.append('genres', filterGenre.value);
            }

            const response = await fetch(`${BASE_URL}/games?${params.toString()}`);

            if (!response.ok) throw new Error('Falha ao buscar jogos.');

            const data = await response.json();
            displayGames(data.results);

        } catch (error) {
            console.error(error);
            gamesGrid.innerHTML = '<p class="error-msg">Não foi possível carregar os jogos. Tente novamente.</p>';
        } finally {
            showLoading(false);
        }
    }

    // Busca os detalhes de um único jogo (usado para biblioteca/favoritos)
    async function fetchGameDetails(gameId) {
        try {
            const response = await fetch(`${BASE_URL}/games/${gameId}?key=${API_KEY}`);
            if (!response.ok) throw new Error('Falha ao buscar detalhes do jogo.');
            return await response.json();
        } catch (error) {
            console.error(error);
            return null; // Retorna nulo se falhar
        }
    }

    // Exibe jogos da lista local (Minha Biblioteca / Favoritos)
    async function displayGamesFromList(idList) {
        showLoading(true);
        gamesGrid.innerHTML = '';

        if (idList.length === 0) {
            gamesGrid.innerHTML = '<p>Nenhum jogo aqui ainda.</p>';
            showLoading(false);
            return;
        }

        // Busca os detalhes de todos os jogos da lista em paralelo
        const gamePromises = idList.map(id => fetchGameDetails(id));
        const games = await Promise.all(gamePromises);

        // Filtra quaisquer resultados que falharam (null)
        displayGames(games.filter(game => game !== null));
        showLoading(false);
    }

    // --- RENDERIZAÇÃO E AÇÕES DOS CARDS PODE IGNORAR ISSO ---

    // Exibe o indicador de "Carregando..."
    function showLoading(isLoading) {
        loading.style.display = isLoading ? 'block' : 'none';
    }

    // Cria o HTML para cada card e insere no grid
    function displayGames(games) {
        gamesGrid.innerHTML = ''; // Limpa o grid antes de adicionar novos
        if (games.length === 0) {
            gamesGrid.innerHTML = '<p>Nenhum jogo encontrado com esses filtros.</p>';
            return;
        }

        games.forEach(game => {
            const gameCard = document.createElement('div');
            gameCard.className = 'game-card';

            // Guarda o ID do jogo no próprio elemento
            gameCard.dataset.id = game.id;

            gameCard.innerHTML = `
                <img src="${game.background_image || 'placeholder.jpg'}" alt="${game.name}">
                <div class="card-content">
                    <h3>${game.name}</h3>
                    <p>Média de Jogo: ${game.playtime || 'N/A'} horas</p>
                    <div class="card-actions">
                        <button class="btn-lib" data-id="${game.id}">
                            ${myLibrary.includes(game.id) ? 'Remover da Bib.' : 'Add à Bib.'}
                        </button>
                        <button class="btn-fav" data-id="${game.id}">
                            ${myFavorites.includes(game.id) ? 'Remover Fav.' : 'Favoritar'}
                        </button>
                    </div>
                </div>
            `;
            gamesGrid.appendChild(gameCard);
        });
    }

    // Gerencia o clique no card para navegação
    function handleCardClick(event) {
        const target = event.target;

        // 1. Encontra o elemento 'game-card' pai
        // Usa .closest() para encontrar o ancestral mais próximo que seja um '.game-card'
        const gameCard = target.closest('.game-card');

        // 2. Verifica se o clique foi nos botões de Ação para IGNORAR o redirecionamento
        if (target.classList.contains('btn-lib') || target.classList.contains('btn-fav')) {
            return; // Sai da função, pois o clique foi em um botão de ação, não no card para navegação
        }

        // 3. Se um card foi encontrado, navega para a página de detalhes
        if (gameCard) {
            const gameId = gameCard.dataset.id;

            // Redireciona para jogos.html, passando o ID na URL
            window.location.href = `jogos.html?id=${gameId}`;
        }
    }

    // Gerencia cliques nos botões "Add" ou "Favoritar"
    function handleCardActions(event) {
        const target = event.target;
        const gameId = parseInt(target.dataset.id); // Converte para número

        if (!gameId) return; // Clicou fora de um botão

        if (target.classList.contains('btn-lib')) {
            toggleList(myLibrary, gameId, target, 'Add à Bib.', 'Remover da Bib.');
            // Se estivermos na view 'library', atualiza a tela
            if (currentView === 'library') displayGamesFromList(myLibrary);
        }

        if (target.classList.contains('btn-fav')) {
            toggleList(myFavorites, gameId, target, 'Favoritar', 'Remover Fav.');
            // Se estivermos na view 'favorites', atualiza a tela
            if (currentView === 'favorites') displayGamesFromList(myFavorites);
        }

        saveToLocalStorage(); // Salva as mudanças
    }

    // Função auxiliar para adicionar/remover de uma lista (Library ou Favorites)
    function toggleList(list, id, button, addText, removeText) {
        const index = list.indexOf(id);
        if (index > -1) {
            // Remove
            list.splice(index, 1);
            button.textContent = addText;
        } else {
            // Adiciona
            list.push(id);
            button.textContent = removeText;
        }
    }

    // Inicia a aplicação
    init();
});
