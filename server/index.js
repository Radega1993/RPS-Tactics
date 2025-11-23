import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { GameEngine } from './game/GameEngine.js';
import { LobbyManager } from './game/LobbyManager.js';
import { TelemetryManager } from './telemetry/TelemetryManager.js';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
}));
app.use(express.json());

const lobbyManager = new LobbyManager();
const gameEngines = new Map(); // gameId -> GameEngine

// Endpoint para obtener estadísticas (telemetría básica)
app.get('/api/stats', (req, res) => {
    try {
        console.log('📊 Solicitud de estadísticas recibida');
        const stats = TelemetryManager.getStats();
        console.log('✅ Estadísticas enviadas:', {
            totalGames: stats.summary?.totalGames,
            totalPlayers: stats.summary?.totalPlayers
        });
        res.json(stats);
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas:', error);
        res.status(500).json({ error: 'Error obteniendo estadísticas', details: error.message });
    }
});

// Endpoint para resetear estadísticas (solo desarrollo)
app.post('/api/stats/reset', (req, res) => {
    try {
        const reset = TelemetryManager.reset();
        res.json({ message: 'Estadísticas reseteadas', data: reset });
    } catch (error) {
        console.error('Error reseteando estadísticas:', error);
        res.status(500).json({ error: 'Error reseteando estadísticas' });
    }
});

// Endpoint para ejecutar simulaciones
app.post('/api/simulate', async (req, res) => {
    try {
        const { numGames = 10, numPlayers = 2, strategies = null } = req.body;

        if (numGames < 1 || numGames > 1000) {
            return res.status(400).json({ error: 'numGames debe estar entre 1 y 1000' });
        }

        if (numPlayers < 2 || numPlayers > 5) {
            return res.status(400).json({ error: 'numPlayers debe estar entre 2 y 5' });
        }

        const { GameSimulator } = await import('./bots/GameSimulator.js');
        const simulator = new GameSimulator();

        // Ejecutar en background y responder inmediatamente
        res.json({
            message: `Simulación iniciada: ${numGames} partidas con ${numPlayers} jugadores`,
            status: 'running'
        });

        // Ejecutar simulación
        simulator.simulateMultipleGames(numGames, numPlayers, { strategies })
            .then(results => {
                console.log('✅ Simulación completada:', results);
            })
            .catch(error => {
                console.error('❌ Error en simulación:', error);
            });

    } catch (error) {
        console.error('Error iniciando simulación:', error);
        res.status(500).json({ error: 'Error iniciando simulación' });
    }
});

io.on('connection', (socket) => {
    console.log('Usuario conectado:', socket.id);

    // Crear o unirse a un lobby
    socket.on('create-lobby', (playerName) => {
        const lobbyId = uuidv4();
        const playerId = socket.id;

        lobbyManager.createLobby(lobbyId, playerId, playerName);
        socket.join(lobbyId);
        socket.emit('lobby-created', { lobbyId, playerId });

        const lobby = lobbyManager.getLobby(lobbyId);
        io.to(lobbyId).emit('lobby-updated', lobby);
    });

    socket.on('join-lobby', ({ lobbyId, playerName }) => {
        const playerId = socket.id;
        const result = lobbyManager.joinLobby(lobbyId, playerId, playerName);

        if (result.success) {
            socket.join(lobbyId);
            socket.emit('lobby-joined', { lobbyId, playerId });
            const lobby = lobbyManager.getLobby(lobbyId);
            io.to(lobbyId).emit('lobby-updated', lobby);
        } else {
            socket.emit('lobby-error', { message: result.message });
        }
    });

    socket.on('start-game', ({ lobbyId }) => {
        const lobby = lobbyManager.getLobby(lobbyId);
        if (!lobby) {
            socket.emit('game-error', { message: 'Lobby no encontrado' });
            return;
        }

        if (lobby.hostId !== socket.id) {
            socket.emit('game-error', { message: 'Solo el host puede iniciar el juego' });
            return;
        }

        if (lobby.players.length < 2 || lobby.players.length > 5) {
            socket.emit('game-error', { message: 'Se necesitan entre 2 y 5 jugadores' });
            return;
        }

        // Actualizar estado del lobby
        lobbyManager.startGame(lobbyId);
        lobby.status = 'playing';
        io.to(lobbyId).emit('lobby-updated', lobby);

        // Crear el juego
        const gameEngine = new GameEngine(lobby.players);
        gameEngines.set(lobbyId, gameEngine);

        // Enviar estado personalizado a cada jugador
        for (const player of lobby.players) {
            const playerState = gameEngine.getPlayerState(player.id);
            io.to(player.id).emit('game-started', playerState);
        }
    });

    // Acciones del juego
    socket.on('game-action', ({ lobbyId, action, data }) => {
        const gameEngine = gameEngines.get(lobbyId);
        if (!gameEngine) {
            socket.emit('game-error', { message: 'Juego no encontrado' });
            return;
        }

        const playerId = socket.id;
        const result = gameEngine.handleAction(playerId, action, data);

        if (result.success) {
            // Enviar estado personalizado a cada jugador
            for (const player of gameEngine.players) {
                const playerState = gameEngine.getPlayerState(player.id);
                if (!playerState) {
                    console.error(`No se pudo obtener estado para jugador ${player.id} (${player.name})`);
                    continue;
                }
                io.to(player.id).emit('game-updated', playerState);
            }
        } else {
            console.error(`Error en acción del jugador ${playerId}:`, result.message);
            socket.emit('game-error', { message: result.message });
        }
    });

    // Solicitar estado del juego
    socket.on('get-game-state', ({ lobbyId }) => {
        const gameEngine = gameEngines.get(lobbyId);
        if (!gameEngine) {
            socket.emit('game-error', { message: 'Juego no encontrado' });
            return;
        }

        const playerId = socket.id;
        const playerState = gameEngine.getPlayerState(playerId);
        socket.emit('game-updated', playerState);
    });

    socket.on('disconnect', () => {
        console.log('Usuario desconectado:', socket.id);
        // Limpiar lobbies y juegos
        lobbyManager.handleDisconnect(socket.id);
        // TODO: Manejar desconexión durante partida
    });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});

