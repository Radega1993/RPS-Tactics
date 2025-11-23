import { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import LobbyScreen from './components/LobbyScreen';
import GameScreen from './components/GameScreen';

function App() {
    const { connect, disconnect, gameState } = useGameStore();

    useEffect(() => {
        connect();
        return () => {
            disconnect();
        };
    }, [connect, disconnect]);

    return (
        <div className="app">
            {gameState ? <GameScreen /> : <LobbyScreen />}
        </div>
    );
}

export default App;

