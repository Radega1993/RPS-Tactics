import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import ActionPhase from './phases/ActionPhase';
import SelectionPhase from './phases/SelectionPhase';
import RevealPhase from './phases/RevealPhase';
import GameOver from './phases/GameOver';
import GameRules from './GameRules';
import StatsDashboard from './StatsDashboard';

export default function GameScreen() {
    const { gameState } = useGameStore();
    const [showStats, setShowStats] = useState(false);

    if (!gameState) {
        return <div>Cargando...</div>;
    }

    if (gameState.winner) {
        return <GameOver />;
    }

    const renderPhase = () => {
        switch (gameState.phase) {
            case 'action':
                return <ActionPhase />;
            case 'selection':
                return <SelectionPhase />;
            case 'reveal':
                return <RevealPhase />;
            default:
                return <div>Fase desconocida: {gameState.phase}</div>;
        }
    };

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
            <div style={styles.header}>
                <h1>RPS TACTICS</h1>
                <div style={styles.gameInfo}>
                    <span>Ronda {gameState.round}/{gameState.maxRounds}</span>
                    <span style={styles.phaseBadge}>
                        Fase: {getPhaseName(gameState.phase)}
                    </span>
                </div>
            </div>

            <div style={styles.players}>
                {gameState.players.map((player) => (
                    <div key={player.id} style={styles.playerCard}>
                        <h3>{player.name}</h3>
                        <p>Puntos: {player.points}</p>
                        <p>Cartas: {player.handSize}</p>
                    </div>
                ))}
            </div>

            <div style={styles.gameArea}>
                {renderPhase()}
            </div>

            <div style={styles.logs}>
                <h3>Logs</h3>
                {gameState.logs.map((log, i) => (
                    <div key={i} style={styles.log}>
                        {log.message}
                    </div>
                ))}
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        padding: '20px',
        maxWidth: '1400px',
        margin: '0 auto'
    },
    header: {
        background: 'white',
        padding: '20px',
        borderRadius: '12px',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    gameInfo: {
        display: 'flex',
        gap: '20px',
        fontSize: '18px',
        fontWeight: '600'
    },
    players: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '20px'
    },
    playerCard: {
        background: 'white',
        padding: '15px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    },
    gameArea: {
        background: 'white',
        padding: '30px',
        borderRadius: '12px',
        marginBottom: '20px',
        minHeight: '400px'
    },
    logs: {
        background: '#1f2937',
        color: 'white',
        padding: '20px',
        borderRadius: '12px',
        maxHeight: '200px',
        overflowY: 'auto'
    },
    log: {
        padding: '5px 0',
        fontSize: '14px'
    },
    phaseBadge: {
        background: '#4f46e5',
        color: 'white',
        padding: '8px 16px',
        borderRadius: '20px',
        fontSize: '14px'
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

function getPhaseName(phase) {
    const names = {
        action: '⚡ Acción',
        selection: '🎴 Selección',
        reveal: '✨ Revelación'
    };
    return names[phase] || phase;
}

