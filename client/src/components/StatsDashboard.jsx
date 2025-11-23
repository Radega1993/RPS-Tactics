import { useState, useEffect } from 'react';

export default function StatsDashboard({ onClose }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);

            // Intentar primero con URL directa (más confiable que el proxy)
            let response;
            let apiUrl = 'http://localhost:3001/api/stats';

            try {
                response = await fetch(apiUrl, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    mode: 'cors'
                });
            } catch (directError) {
                // Si la URL directa falla, intentar con el proxy
                console.warn('URL directa falló, intentando proxy:', directError);
                apiUrl = '/api/stats';
                response = await fetch(apiUrl, {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
            }

            if (!response || !response.ok) {
                const errorText = response ? await response.text() : 'Sin respuesta del servidor';
                throw new Error(`Error ${response?.status || 'N/A'}: ${errorText || 'Error al cargar estadísticas'}`);
            }

            const data = await response.json();
            setStats(data);
        } catch (err) {
            console.error('Error cargando estadísticas:', err);
            const errorMessage = err.message.includes('NetworkError') ||
                err.message.includes('Failed to fetch') ||
                err.message.includes('ECONNRESET')
                ? 'No se pudo conectar al servidor. Asegúrate de que esté corriendo en http://localhost:3001 y que no haya errores en la consola del servidor.'
                : `Error: ${err.message}`;
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async () => {
        if (!confirm('¿Estás seguro de resetear todas las estadísticas?')) {
            return;
        }
        try {
            let response;
            let apiUrl = 'http://localhost:3001/api/stats/reset';

            try {
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    mode: 'cors'
                });
            } catch (directError) {
                apiUrl = '/api/stats/reset';
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
            }

            if (!response || !response.ok) {
                const errorText = response ? await response.text() : 'Sin respuesta del servidor';
                throw new Error(`Error ${response?.status || 'N/A'}: ${errorText || 'Error al resetear'}`);
            }
            await fetchStats();
            alert('Estadísticas reseteadas');
        } catch (err) {
            console.error('Error reseteando estadísticas:', err);
            alert(`Error: ${err.message}`);
        }
    };

    if (loading) {
        return (
            <div style={styles.overlay}>
                <div style={styles.modal}>
                    <div style={styles.loading}>
                        <div style={styles.spinner}></div>
                        <p>Cargando estadísticas...</p>
                        <p style={styles.loadingHint}>Asegúrate de que el servidor esté corriendo</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={styles.overlay}>
                <div style={styles.modal}>
                    <div style={styles.error}>
                        <h3>⚠️ Error al cargar estadísticas</h3>
                        <p style={styles.errorText}>{error}</p>
                        <div style={styles.errorActions}>
                            <button onClick={fetchStats} style={styles.retryButton}>
                                🔄 Reintentar
                            </button>
                            <button onClick={onClose} style={styles.closeButton}>
                                Cerrar
                            </button>
                        </div>
                        <div style={styles.errorHelp}>
                            <p><strong>Posibles soluciones:</strong></p>
                            <ul style={{ marginTop: '10px', paddingLeft: '20px' }}>
                                <li style={{ marginBottom: '8px' }}>
                                    Verifica que el servidor esté corriendo: <code style={{ background: '#e5e7eb', padding: '2px 6px', borderRadius: '4px', fontFamily: 'monospace', fontSize: '12px' }}>cd server && npm run dev</code>
                                </li>
                                <li style={{ marginBottom: '8px' }}>Verifica que el servidor esté en el puerto 3001</li>
                                <li style={{ marginBottom: '8px' }}>Revisa la consola del navegador (F12) para más detalles</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!stats) return null;

    return (
        <div style={styles.overlay}>
            <div style={styles.modal}>
                <div style={styles.header}>
                    <h2>📊 Dashboard de Estadísticas</h2>
                    <div style={styles.headerActions}>
                        <button onClick={fetchStats} style={styles.refreshButton}>
                            🔄 Actualizar
                        </button>
                        <button onClick={onClose} style={styles.closeButton}>
                            ✕
                        </button>
                    </div>
                </div>

                <div style={styles.content}>
                    {/* Resumen General */}
                    <section style={styles.section}>
                        <h3>📈 Resumen General</h3>
                        <div style={styles.statsGrid}>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.totalGames}</div>
                                <div style={styles.statLabel}>Partidas Totales</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.totalPlayers}</div>
                                <div style={styles.statLabel}>Jugadores Totales</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.averageScore.toFixed(2)}</div>
                                <div style={styles.statLabel}>Puntuación Promedio</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.averageDuration.toFixed(1)}s</div>
                                <div style={styles.statLabel}>Duración Promedio</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.nuclearUsage}</div>
                                <div style={styles.statLabel}>Veces que se usó Nuclear</div>
                            </div>
                            <div style={styles.statCard}>
                                <div style={styles.statValue}>{stats.summary.nuclearUsageRate.toFixed(1)}%</div>
                                <div style={styles.statLabel}>Tasa de uso Nuclear</div>
                            </div>
                        </div>
                    </section>

                    {/* Top Cartas */}
                    <section style={styles.section}>
                        <h3>🏆 Top 10 Cartas Más Usadas</h3>
                        <div style={styles.tableContainer}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Carta</th>
                                        <th style={styles.th}>Veces Jugada</th>
                                        <th style={styles.th}>Veces Ganó</th>
                                        <th style={styles.th}>Win Rate</th>
                                        <th style={styles.th}>Puntos Promedio</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.topCards.map((card, i) => (
                                        <tr key={card.id || i} style={styles.tr}>
                                            <td style={styles.td}><strong>{card.name}</strong></td>
                                            <td style={styles.td}>{card.timesPlayed}</td>
                                            <td style={styles.td}>{card.timesWon}</td>
                                            <td style={styles.td}>{card.winRate.toFixed(1)}%</td>
                                            <td style={styles.td}>{card.averagePoints.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Mejor Win Rate */}
                    <section style={styles.section}>
                        <h3>⭐ Top 10 Cartas con Mejor Win Rate (mín. 5 usos)</h3>
                        <div style={styles.tableContainer}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>Carta</th>
                                        <th style={styles.th}>Win Rate</th>
                                        <th style={styles.th}>Veces Jugada</th>
                                        <th style={styles.th}>Veces Ganó</th>
                                        <th style={styles.th}>Puntos Promedio</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.topWinRateCards.map((card, i) => (
                                        <tr key={card.id || i} style={styles.tr}>
                                            <td style={styles.td}><strong>{card.name}</strong></td>
                                            <td style={{ ...styles.td, ...styles.highlight }}>{card.winRate.toFixed(1)}%</td>
                                            <td style={styles.td}>{card.timesPlayed}</td>
                                            <td style={styles.td}>{card.timesWon}</td>
                                            <td style={styles.td}>{card.averagePoints.toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Distribución de Puntuaciones */}
                    <section style={styles.section}>
                        <h3>📊 Distribución de Puntuaciones</h3>
                        <div style={styles.distribution}>
                            {Object.entries(stats.scoreDistribution).map(([range, count]) => (
                                <div key={range} style={styles.distItem}>
                                    <div style={styles.distLabel}>{range} puntos</div>
                                    <div style={styles.distBar}>
                                        <div
                                            style={{
                                                ...styles.distBarFill,
                                                width: `${(count / Math.max(...Object.values(stats.scoreDistribution))) * 100}%`
                                            }}
                                        />
                                    </div>
                                    <div style={styles.distValue}>{count}</div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Partidas Recientes */}
                    <section style={styles.section}>
                        <h3>🕐 Partidas Recientes (últimas 10)</h3>
                        <div style={styles.recentGames}>
                            {stats.recentGames.slice(0, 10).map((game) => (
                                <div key={game.id} style={styles.recentGame}>
                                    <div style={styles.recentGameInfo}>
                                        <strong>{game.winner?.name || 'N/A'}</strong> ganó con {game.winner?.points || 0} puntos
                                    </div>
                                    <div style={styles.recentGameMeta}>
                                        {game.playerCount} jugadores • {game.duration}s
                                        {game.nuclearUsed && ' ☢️'}
                                    </div>
                                    <div style={styles.recentGameTime}>
                                        {new Date(game.timestamp).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <div style={styles.footer}>
                    <button onClick={handleReset} style={styles.resetButton}>
                        🔄 Resetear Estadísticas
                    </button>
                    <p style={styles.lastUpdated}>
                        Última actualización: {new Date(stats.summary.lastUpdated).toLocaleString()}
                    </p>
                </div>
            </div>
        </div>
    );
}

const styles = {
    overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
    },
    modal: {
        background: 'white',
        borderRadius: '16px',
        maxWidth: '1200px',
        maxHeight: '90vh',
        overflowY: 'auto',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px',
        borderBottom: '2px solid #e5e7eb',
        position: 'sticky',
        top: 0,
        background: 'white',
        zIndex: 10
    },
    headerActions: {
        display: 'flex',
        gap: '10px'
    },
    closeButton: {
        background: '#ef4444',
        color: 'white',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        padding: 0,
        fontSize: '18px'
    },
    refreshButton: {
        background: '#3b82f6',
        color: 'white',
        padding: '8px 16px',
        fontSize: '14px'
    },
    content: {
        padding: '20px'
    },
    section: {
        marginBottom: '40px'
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '15px',
        marginTop: '15px'
    },
    statCard: {
        background: '#f9fafb',
        padding: '20px',
        borderRadius: '12px',
        textAlign: 'center',
        border: '2px solid #e5e7eb'
    },
    statValue: {
        fontSize: '32px',
        fontWeight: 'bold',
        color: '#4f46e5',
        marginBottom: '8px'
    },
    statLabel: {
        fontSize: '14px',
        color: '#666'
    },
    tableContainer: {
        overflowX: 'auto',
        marginTop: '15px'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
        background: 'white',
        fontSize: '14px'
    },
    th: {
        background: '#f3f4f6',
        padding: '12px',
        textAlign: 'left',
        borderBottom: '2px solid #e5e7eb',
        fontWeight: '600',
        color: '#374151'
    },
    td: {
        padding: '12px',
        borderBottom: '1px solid #e5e7eb'
    },
    tr: {
        transition: 'background 0.2s'
    },
    highlight: {
        color: '#10b981',
        fontWeight: 'bold'
    },
    distribution: {
        marginTop: '15px'
    },
    distItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        marginBottom: '10px'
    },
    distLabel: {
        width: '100px',
        fontSize: '14px',
        fontWeight: '600'
    },
    distBar: {
        flex: 1,
        height: '24px',
        background: '#e5e7eb',
        borderRadius: '12px',
        overflow: 'hidden'
    },
    distBarFill: {
        height: '100%',
        background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
        transition: 'width 0.3s'
    },
    distValue: {
        width: '60px',
        textAlign: 'right',
        fontSize: '14px',
        fontWeight: '600'
    },
    recentGames: {
        marginTop: '15px'
    },
    recentGame: {
        background: '#f9fafb',
        padding: '15px',
        borderRadius: '8px',
        marginBottom: '10px',
        border: '1px solid #e5e7eb'
    },
    recentGameInfo: {
        fontSize: '16px',
        marginBottom: '5px'
    },
    recentGameMeta: {
        fontSize: '14px',
        color: '#666',
        marginBottom: '5px'
    },
    recentGameTime: {
        fontSize: '12px',
        color: '#999'
    },
    footer: {
        padding: '20px',
        borderTop: '2px solid #e5e7eb',
        textAlign: 'center'
    },
    resetButton: {
        background: '#ef4444',
        color: 'white',
        padding: '10px 20px',
        marginBottom: '10px'
    },
    lastUpdated: {
        fontSize: '12px',
        color: '#666',
        marginTop: '10px'
    },
    loading: {
        padding: '40px',
        textAlign: 'center',
        fontSize: '18px'
    },
    loadingHint: {
        fontSize: '14px',
        color: '#666',
        marginTop: '10px'
    },
    spinner: {
        width: '50px',
        height: '50px',
        border: '5px solid #e5e7eb',
        borderTop: '5px solid #4f46e5',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
        margin: '0 auto 20px'
    },
    error: {
        padding: '40px',
        textAlign: 'center'
    },
    errorText: {
        color: '#ef4444',
        margin: '20px 0',
        fontSize: '16px',
        lineHeight: '1.6'
    },
    errorActions: {
        display: 'flex',
        gap: '10px',
        justifyContent: 'center',
        marginTop: '20px'
    },
    retryButton: {
        background: '#3b82f6',
        color: 'white',
        padding: '10px 20px'
    },
    errorHelp: {
        marginTop: '30px',
        padding: '20px',
        background: '#f3f4f6',
        borderRadius: '8px',
        textAlign: 'left',
        fontSize: '14px'
    }
};

