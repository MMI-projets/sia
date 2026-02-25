import { useEffect, useRef } from 'react';
import { initGame } from './game';
import './game.css';

function App() {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (canvasRef.current) {
            initGame(canvasRef.current);
        }
    }, []);

    return <canvas ref={canvasRef} className="game-canvas" />;
}

export default App;