export class LobbyManager {
    constructor() {
        this.lobbies = new Map(); // lobbyId -> Lobby
    }

    createLobby(lobbyId, hostId, hostName) {
        const lobby = {
            id: lobbyId,
            hostId,
            players: [{ id: hostId, name: hostName }],
            status: 'waiting' // waiting, playing, finished
        };
        this.lobbies.set(lobbyId, lobby);
        return lobby;
    }

    getLobby(lobbyId) {
        return this.lobbies.get(lobbyId);
    }

    joinLobby(lobbyId, playerId, playerName) {
        const lobby = this.lobbies.get(lobbyId);

        if (!lobby) {
            return { success: false, message: 'Lobby no encontrado' };
        }

        if (lobby.status !== 'waiting') {
            return { success: false, message: 'El juego ya ha comenzado' };
        }

        if (lobby.players.length >= 5) {
            return { success: false, message: 'El lobby está lleno (máximo 5 jugadores)' };
        }

        if (lobby.players.some(p => p.id === playerId)) {
            return { success: false, message: 'Ya estás en este lobby' };
        }

        lobby.players.push({ id: playerId, name: playerName });
        return { success: true };
    }

    startGame(lobbyId) {
        const lobby = this.lobbies.get(lobbyId);
        if (lobby) {
            lobby.status = 'playing';
        }
    }

    handleDisconnect(playerId) {
        // Buscar y limpiar lobbies donde estaba este jugador
        for (const [lobbyId, lobby] of this.lobbies.entries()) {
            const playerIndex = lobby.players.findIndex(p => p.id === playerId);
            if (playerIndex !== -1) {
                if (lobby.hostId === playerId && lobby.players.length > 1) {
                    // Transferir host al siguiente jugador
                    lobby.hostId = lobby.players[1].id;
                }
                lobby.players.splice(playerIndex, 1);

                // Si el lobby queda vacío, eliminarlo
                if (lobby.players.length === 0) {
                    this.lobbies.delete(lobbyId);
                }
            }
        }
    }
}

