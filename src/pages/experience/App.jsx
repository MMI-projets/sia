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
        centerMessage: '',
        keyboardHints: [],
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
    const keyboardHints = uiState.keyboardHints ?? [];
    const showMoveCross = keyboardHints.includes('MOVE');
    const showLookCross = keyboardHints.includes('LOOK');
    const actionHints = keyboardHints.filter((hint) => hint !== 'MOVE' && hint !== 'LOOK');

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

    useEffect(() => {
        if (!uiState.centerMessage) return;

        const timeoutId = window.setTimeout(() => {
            setUiState((previous) => ({
                ...previous,
                centerMessage: '',
            }));
        }, 1800);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [uiState.centerMessage]);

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
                        <p className="help-item"><strong>Objectif :</strong> {uiState.objective}</p>
                        <p className="help-item"><strong>Contrôles :</strong> {uiState.controls}</p>
                    </div>

                    <div className="progress-row">
                        <span>{uiState.progress}</span>
                        <span>{progressValue}%</span>
                    </div>
                    <div className="progress-track" role="progressbar" aria-label="Progression du jeu" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressValue}>
                        <div className="progress-fill" style={{ width: `${progressValue}%` }} />
                    </div>

                    <p className="game-status">{uiState.status}</p>
                </section>

                <div id="game-canvas-container">
                    <canvas ref={canvasRef} className="game-canvas" />
                    {uiState.centerMessage ? <div className="center-message">{uiState.centerMessage}</div> : null}
                    {keyboardHints.length ? (
                        <div className="keyboard-hints" aria-label="Touches clavier utiles">
                            {showMoveCross ? (
                                <div className="key-cluster" aria-label="Déplacement">
                                    <div className="key-cross">
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-top">Z / W</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-left">Q / A</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-right">D</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-bottom">S</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                    </div>
                                </div>
                            ) : null}

                            {showLookCross ? (
                                <div className="key-cluster" aria-label="Caméra verticale">
                                    <div className="key-cross key-cross-look">
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-top">↑</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="key-spacer" aria-hidden="true" />
                                        <span className="keyboard-key key-bottom">↓</span>
                                        <span className="key-spacer" aria-hidden="true" />
                                    </div>
                                </div>
                            ) : null}

                            {actionHints.length ? (
                                <div className="key-actions" aria-label="Touches action">
                                    {actionHints.map((hint) => (
                                        <span key={hint} className="keyboard-key">{hint}</span>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    ) : null}
                    <div className="hud-reticle" aria-hidden="true" />
                </div>
            </div>
        </main>
    );
}

export default App;