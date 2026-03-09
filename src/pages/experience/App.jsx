import { useEffect, useRef, useState } from 'react';
import { initGame } from './game';
import './game.css';

function App() {
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);
    const [uiState, setUiState] = useState({
        title: 'Salle 1 : les symboles',
        objective: 'Active les hieroglyphes dans ce cycle: Soleil, Pyramide, Sceptre, Temple.',
        controls: 'Contrôle : clic gauche sur un symbole mural.',
        progress: 'Progression : 0/4',
        status: 'Observe les symboles et suis le cycle indique.',
        timerLabel: '00:00',
        stars: 0,
        promoCode: '',
        finalTimeLabel: '',
        showEndOverlay: false,
        ticketingUrl: '/billetterie',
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
    const showEndOverlay = uiState.showEndOverlay && uiState.title === 'Victoire';

    useEffect(() => {
        if (canvasRef.current) {
            try {
                initGame(canvasRef.current, setUiState);
            } catch (error) {
                console.error('Init game failed:', error);
                setUiState((previous) => ({
                    ...previous,
                    status: 'Erreur de chargement du moteur 3D. Ouvre la console pour le detail.',
                    centerMessage: 'Erreur 3D',
                }));
            }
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
                    <div className="game-timer" aria-label="Chronometre de partie">
                        <span className="timer-label">Chrono</span>
                        <strong>{uiState.timerLabel}</strong>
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

                    {uiState.stars > 0 ? (
                        <div className="result-row" aria-label="Resultat final">
                            <p><strong>Temps final :</strong> {uiState.finalTimeLabel}</p>
                            <p><strong>Etoiles :</strong> {'★'.repeat(uiState.stars)}{'☆'.repeat(3 - uiState.stars)}</p>
                        </div>
                    ) : null}

                    {uiState.promoCode ? (
                        <div className="promo-box" aria-label="Code promo exclusif">
                            <span>Code promo exclusif joueur:</span>
                            <strong>{uiState.promoCode}</strong>
                        </div>
                    ) : null}
                </section>

                <div id="game-canvas-container">
                    <canvas ref={canvasRef} className="game-canvas" />
                    {uiState.centerMessage ? <div className="center-message">{uiState.centerMessage}</div> : null}
                    {showEndOverlay ? (
                        <div className="end-overlay" role="dialog" aria-label="Resultat de fin de jeu">
                            <div className="end-overlay-card">
                                <h2>Victoire</h2>
                                <p><strong>Temps final :</strong> {uiState.finalTimeLabel}</p>
                                <p><strong>Etoiles :</strong> {'★'.repeat(uiState.stars)}{'☆'.repeat(3 - uiState.stars)}</p>
                                <p><strong>Code promo :</strong> {uiState.promoCode}</p>
                                <a className="ticketing-button" href={uiState.ticketingUrl}>Aller vers la billetterie</a>
                            </div>
                        </div>
                    ) : null}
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