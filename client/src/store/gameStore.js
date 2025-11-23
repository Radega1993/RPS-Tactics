import { create } from 'zustand';
import { io } from 'socket.io-client';

export const useGameStore = create((set, get) => {
    let socket = null;

    return {
        // Estado
        socket: null,
        playerId: null,
        playerName: '',
        lobbyId: null,
        gameState: null,
        connectionStatus: 'disconnected', // disconnected, connecting, connected

        // Inicializar conexión
        connect: () => {
            if (socket) return;

            const newSocket = io('http://localhost:3001');
            socket = newSocket;

            newSocket.on('connect', () => {
                set({ connectionStatus: 'connected', socket: newSocket });
            });

            newSocket.on('disconnect', () => {
                set({ connectionStatus: 'disconnected' });
            });

            newSocket.on('lobby-created', (data) => {
                set({ lobbyId: data.lobbyId, playerId: data.playerId });
            });

            newSocket.on('lobby-joined', (data) => {
                set({ lobbyId: data.lobbyId, playerId: data.playerId });
            });

            newSocket.on('lobby-updated', (lobby) => {
                set({ lobby });
            });

            newSocket.on('game-started', (gameState) => {
                set({ gameState });
            });

            newSocket.on('game-updated', (gameState) => {
                set({ gameState });
            });

            newSocket.on('game-error', ({ message }) => {
                console.error('Game error:', message);
                alert(`Error: ${message}`);
            });

            newSocket.on('lobby-error', ({ message }) => {
                alert(`Error: ${message}`);
            });

            set({ socket: newSocket });
        },

        // Desconectar
        disconnect: () => {
            if (socket) {
                socket.disconnect();
                socket = null;
                set({ socket: null, connectionStatus: 'disconnected' });
            }
        },

        // Crear lobby
        createLobby: (playerName) => {
            const { socket } = get();
            if (!socket) return;
            socket.emit('create-lobby', playerName);
            set({ playerName });
        },

        // Unirse a lobby
        joinLobby: (lobbyId, playerName) => {
            const { socket } = get();
            if (!socket) return;
            socket.emit('join-lobby', { lobbyId, playerName });
            set({ playerName });
        },

        // Iniciar juego
        startGame: () => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('start-game', { lobbyId });
        },

        // Acciones del juego
        drawCard: () => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('game-action', {
                lobbyId,
                action: 'draw-card',
                data: {}
            });
        },

        playTrap: (cardId, targetPlayerId = null) => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('game-action', {
                lobbyId,
                action: 'play-trap',
                data: { cardId, targetPlayerId }
            });
        },

        selectCard: (cardId) => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('game-action', {
                lobbyId,
                action: 'select-card',
                data: { cardId }
            });
        },

        changeCard: (oldCardId, newCardId) => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('game-action', {
                lobbyId,
                action: 'change-card',
                data: { oldCardId, newCardId }
            });
        },

        // Solicitar estado actual
        refreshGameState: () => {
            const { socket, lobbyId } = get();
            if (!socket || !lobbyId) return;
            socket.emit('get-game-state', { lobbyId });
        }
    };
});

