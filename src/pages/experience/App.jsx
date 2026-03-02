import { useEffect, useRef, useState } from 'react';
import { initGame } from './game';
import './game.css';

function App() {
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);
    const [uiState, setUiState] = useState({
        title: 'Salle 1 : les symboles',
        objective: 'Clique les 4 symboles dans cet ordre : 1, 3, 2, 4 (de gauche à droite).',
        controls: 'Contrôle : clic gauche sur un symbole mural.',
        progress: 'Progression : 0/4',
        status: 'Explore la salle et commence la séquence.',
    });
    const [isFullscreen, setIsFullscreen] = useState(false);

    const parseProgress = (value) => {
        const ratioMatch = value.match(/(\d+)\s*\/\s*(\d+)/);
        if (ratioMatch) {
            const current = Number(ratioMatch[1]);
            const total = Number(ratioMatch[2]);
            if (total > 0) {
                return Math.max(0, Math.min(100, Math.round((current / total) * 100)));
            }
        }

        const percentMatch = value.match(/(\d+)\s*%/);
        if (percentMatch) {
            return Math.max(0, Math.min(100, Number(percentMatch[1])));
        }

        return 0;
    };

    const progressValue = parseProgress(uiState.progress);

    useEffect(() => {
        if (canvasRef.current) {
            initGame(canvasRef.current, setUiState);
        }
    }, []);

    useEffect(() => {
        const syncFullscreenState = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        document.addEventListener('fullscreenchange', syncFullscreenState);
        return () => {
            document.removeEventListener('fullscreenchange', syncFullscreenState);
        };
    }, []);

    const handleToggleFullscreen = async () => {
        const host = wrapperRef.current;
        if (!host) return;

        try {
            if (!document.fullscreenElement) {
                await host.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            setUiState((previous) => ({
                ...previous,
                status: 'Le plein écran est bloqué par le navigateur.',
            }));
        }
    };

    return (
        <main ref={wrapperRef} className={`escape-game-wrapper ${isFullscreen ? 'is-fullscreen' : ''}`}>
            <div className="game-shell">
                <header className="game-topbar">
                    <div className="game-title-group">
                        <p className="game-kicker">Escape Experience</p>
                        <h1>{uiState.title}</h1>
                    </div>
                    <div className="game-actions">
                        <button type="button" onClick={handleToggleFullscreen}>
                            {isFullscreen ? 'Quitter plein écran' : 'Plein écran'}
                        </button>
                        <button type="button" onClick={() => window.location.reload()}>
                            Recommencer
                        </button>
                    </div>
                </header>

                <section className="game-help-panel" aria-live="polite">
                    <div className="game-help-grid">
                        <p><strong>Objectif :</strong> {uiState.objective}</p>
                        <p><strong>Contrôles :</strong> {uiState.controls}</p>
                    </div>

                    <div className="progress-row">
                        <span>{uiState.progress}</span>
                        <span>{progressValue}%</span>
                    </div>
                    <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressValue}>
                        <div className="progress-fill" style={{ width: `${progressValue}%` }} />
                    </div>

                    <p className="game-status">{uiState.status}</p>
                </section>

                <div id="game-canvas-container">
                    <canvas ref={canvasRef} className="game-canvas" />
                    <div className="hud-reticle" aria-hidden="true" />
                </div>
            </div>
        </main>
    );
}

export default App;