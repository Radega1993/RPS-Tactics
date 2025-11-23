import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import GameRules from './GameRules';
import StatsDashboard from './StatsDashboard';

export default function LobbyScreen() {
    const { lobby, createLobby, joinLobby, startGame, playerId } = useGameStore();
    const [playerName, setPlayerName] = useState('');
    const [lobbyIdInput, setLobbyIdInput] = useState('');
    const [showJoin, setShowJoin] = useState(false);
    const [showStats, setShowStats] = useState(false);

    const handleCreateLobby = () => {
        if (!playerName.trim()) {
            alert('Ingresa tu nombre');
            return;
        }
        createLobby(playerName);
    };

    const handleJoinLobby = () => {
        if (!playerName.trim() || !lobbyIdInput.trim()) {
            alert('Ingresa tu nombre y el ID del lobby');
            return;
        }
        joinLobby(lobbyIdInput.trim(), playerName);
    };

    const handleStartGame = () => {
        startGame();
    };

    const isHost = lobby?.hostId === playerId;
    const canStart = isHost && lobby?.players.length >= 2 && lobby?.players.length <= 5;

    return (
        <div style={styles.container}>
            <GameRules />
            {showStats && <StatsDashboard onClose={() => setShowStats(false)} />}
            <button
                onClick={() => setShowStats(true)}
                style={styles.statsButton}
            >
                📊 Estadísticas
            </button>
            <div style={styles.card}>
                <h1 style={styles.title}>🪨📄✂️ RPS TACTICS</h1>
                <p style={styles.subtitle}>MVP Online - Juego Táctico</p>

                {!lobby ? (
                    <div style={styles.form}>
                        <input
                            type="text"
                            placeholder="Tu nombre"
                            value={playerName}
                            onChange={(e) => setPlayerName(e.target.value)}
                            style={styles.input}
                        />

                        <div style={styles.buttonGroup}>
                            <button onClick={handleCreateLobby} style={styles.button}>
                                Crear Lobby
                            </button>
                            <button
                                onClick={() => setShowJoin(!showJoin)}
                                style={styles.buttonSecondary}
                            >
                                {showJoin ? 'Cancelar' : 'Unirse a Lobby'}
                            </button>
                        </div>

                        {showJoin && (
                            <div style={styles.joinForm}>
                                <input
                                    type="text"
                                    placeholder="ID del Lobby"
                                    value={lobbyIdInput}
                                    onChange={(e) => setLobbyIdInput(e.target.value)}
                                    style={styles.input}
                                />
                                <button onClick={handleJoinLobby} style={styles.button}>
                                    Unirse
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div style={styles.lobby}>
                        <div style={styles.lobbyInfo}>
                            <h2>Lobby: {lobby.id}</h2>
                            <p style={styles.lobbyId}>ID: <code>{lobby.id}</code></p>
                        </div>

                        <div style={styles.playersList}>
                            <h3>Jugadores ({lobby.players.length}/5)</h3>
                            {lobby.players.map((player) => (
                                <div key={player.id} style={styles.player}>
                                    {player.name} {player.id === lobby.hostId && '👑'}
                                </div>
                            ))}
                        </div>

                        {canStart && (
                            <button onClick={handleStartGame} style={styles.startButton}>
                                Iniciar Partida
                            </button>
                        )}

                        {!canStart && isHost && (
                            <p style={styles.waiting}>
                                Esperando más jugadores (mínimo 2, máximo 5)
                            </p>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
    },
    card: {
        background: 'white',
        borderRadius: '16px',
        padding: '40px',
        maxWidth: '500px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    title: {
        fontSize: '2.5rem',
        textAlign: 'center',
        marginBottom: '10px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
    },
    subtitle: {
        textAlign: 'center',
        color: '#666',
        marginBottom: '30px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '15px'
    },
    input: {
        width: '100%'
    },
    buttonGroup: {
        display: 'flex',
        gap: '10px'
    },
    button: {
        flex: 1
    },
    buttonSecondary: {
        flex: 1,
        background: '#6b7280'
    },
    joinForm: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        marginTop: '10px',
        padding: '15px',
        background: '#f3f4f6',
        borderRadius: '8px'
    },
    lobby: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    lobbyInfo: {
        textAlign: 'center'
    },
    lobbyId: {
        marginTop: '10px',
        fontSize: '14px',
        color: '#666'
    },
    playersList: {
        background: '#f9fafb',
        padding: '20px',
        borderRadius: '8px'
    },
    player: {
        padding: '10px',
        margin: '5px 0',
        background: 'white',
        borderRadius: '6px',
        fontWeight: '500'
    },
    startButton: {
        width: '100%',
        background: '#10b981',
        fontSize: '18px',
        padding: '15px'
    },
    waiting: {
        textAlign: 'center',
        color: '#666',
        fontStyle: 'italic'
    },
    statsButton: {
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 100,
        background: '#10b981',
        padding: '10px 20px',
        fontSize: '14px'
    }
};

