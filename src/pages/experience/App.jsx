import { useEffect, useRef, useState } from 'react';
import { initGame } from './game';
import './game.css';
import SiteNavbar from '../../components/nav-bar/SiteNavbar';

const PROMO_STORAGE_KEY = 'sia_promo_code';
const PROMO_UNLOCK_KEY = 'sia_promo_unlocked_by_game';
const NEUTRAL_TOUCH_CONTROLS = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    turnLeft: false,
    turnRight: false,
    lookUp: false,
    lookDown: false,
};

function App() {
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);
    const [hasStarted, setHasStarted] = useState(false);
    const [isHudCompact, setIsHudCompact] = useState(false);
    const [currentRoomTitle, setCurrentRoomTitle] = useState('');
    const [showOverlay, setShowOverlay] = useState(false);
    const [uiState, setUiState] = useState({
        title: 'Salle 1 : les symboles',
        objective: 'Active les hiéroglyphes dans le bon ordre (Indice : regarde la frise dorée en haut).',
        controls: 'Clic gauche sur un symbole pour l\'activer.',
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
    const [isTouchDevice, setIsTouchDevice] = useState(false);
    const [touchControls, setTouchControls] = useState({
        forward: false,
        backward: false,
        left: false,
        right: false,
        turnLeft: false,
        turnRight: false,
        lookUp: false,
        lookDown: false,
        uvToggleNonce: 0,
    });
    const touchControlsRef = useRef(touchControls);
    const showTouchControlsRef = useRef(false);

    useEffect(() => {
        // Affiche l'overlay à chaque changement de salle
        if (uiState.title && uiState.title !== currentRoomTitle && uiState.title.startsWith('Salle')) {
            setCurrentRoomTitle(uiState.title);
            setShowOverlay(true);
        }
    }, [uiState.title, currentRoomTitle]);

    const parseProgress = (value) => {
        const ratioMatch = value.match(/(\d+)\s*\/\s*(\d+)/);
        if (ratioMatch) {
            const current = Number(ratioMatch[1]);
            const total = Number(ratioMatch[2]);
            if (total > 0) return Math.max(0, Math.min(100, Math.round((current / total) * 100)));
        }
        const percentMatch = value.match(/(\d+)\s*%/);
        if (percentMatch) return Math.max(0, Math.min(100, Number(percentMatch[1])));
        return 0;
    };

    const progressValue = parseProgress(uiState.progress);
    const keyboardHints = uiState.keyboardHints ?? [];
    const showMoveCross = keyboardHints.includes('MOVE');
    const showLookCross = keyboardHints.includes('LOOK');
    const actionHints = keyboardHints.filter((h) => h !== 'MOVE' && h !== 'LOOK');
    const showEndOverlay = uiState.showEndOverlay && uiState.title === 'Victoire';
    const showTouchControls = isTouchDevice && (showMoveCross || showLookCross);

    const setTouchControlState = (key, value) => {
        setTouchControls((prev) => {
            if (prev[key] === value) return prev;
            return {
                ...prev,
                [key]: value,
            };
        });
    };

    const handleUvToggleTouch = () => {
        setTouchControls((prev) => ({
            ...prev,
            uvToggleNonce: prev.uvToggleNonce + 1,
        }));
    };

    const touchPressHandlers = (key) => ({
        onPointerDown: () => setTouchControlState(key, true),
        onPointerUp: () => setTouchControlState(key, false),
        onPointerCancel: () => setTouchControlState(key, false),
        onPointerLeave: () => setTouchControlState(key, false),
    });

    useEffect(() => {
        touchControlsRef.current = touchControls;
    }, [touchControls]);

    useEffect(() => {
        showTouchControlsRef.current = showTouchControls;
    }, [showTouchControls]);

    useEffect(() => {
        if (!hasStarted || !canvasRef.current) return;
        let cleanupGame = null;
        try {
            cleanupGame = initGame(canvasRef.current, setUiState, {
                getTouchControls: () => {
                    if (!showTouchControlsRef.current) {
                        return {
                            ...NEUTRAL_TOUCH_CONTROLS,
                            uvToggleNonce: touchControlsRef.current.uvToggleNonce,
                        };
                    }
                    return touchControlsRef.current;
                },
            });
        } catch (error) {
            console.error('Init game failed:', error);
            window.setTimeout(() => {
                setUiState((prev) => ({
                    ...prev,
                    status: 'Erreur de chargement du moteur 3D.',
                    centerMessage: 'Erreur 3D',
                }));
            }, 0);
        }

        return () => {
            if (typeof cleanupGame === 'function') {
                cleanupGame();
            }
        };
    }, [hasStarted]);

    useEffect(() => {
        const detectTouch = () => {
            const hasTouchCapability =
                window.matchMedia('(pointer: coarse)').matches ||
                window.matchMedia('(hover: none)').matches ||
                navigator.maxTouchPoints > 0;
            setIsTouchDevice(hasTouchCapability);
        };

        detectTouch();
        window.addEventListener('resize', detectTouch);
        return () => window.removeEventListener('resize', detectTouch);
    }, []);

    useEffect(() => {
        const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', sync);
        return () => document.removeEventListener('fullscreenchange', sync);
    }, []);

    useEffect(() => {
        if (!uiState.centerMessage) return;
        const id = window.setTimeout(() => {
            setUiState((prev) => ({ ...prev, centerMessage: '' }));
        }, 1800);
        return () => window.clearTimeout(id);
    }, [uiState.centerMessage]);

    useEffect(() => {
        const handler = (e) => {
            if (e.key.toLowerCase() === 'h') setIsHudCompact((prev) => !prev);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        if (!uiState.showEndOverlay || !uiState.promoCode) return;
        try {
            window.localStorage.setItem(PROMO_STORAGE_KEY, uiState.promoCode);
            window.localStorage.setItem(PROMO_UNLOCK_KEY, '1');
        } catch {
        }
    }, [uiState.showEndOverlay, uiState.promoCode]);

    const handleToggleFullscreen = async () => {
        const host = wrapperRef.current;
        if (!host) return;
        try {
            if (!document.fullscreenElement) await host.requestFullscreen();
            else await document.exitFullscreen();
        } catch {
            setUiState((prev) => ({ ...prev, status: 'Le plein écran est bloqué par le navigateur.' }));
        }
    };

    const handleCopyPromoCode = async () => {
        if (!uiState.promoCode) return;
        try {
            await navigator.clipboard.writeText(uiState.promoCode);
            setUiState((prev) => ({ ...prev, centerMessage: 'Code promo copié' }));
        } catch {
            setUiState((prev) => ({ ...prev, centerMessage: 'Copie impossible sur ce navigateur' }));
        }
    };

    const handleGoToTicketing = () => {
        if (!uiState.promoCode) return;
        try {
            window.localStorage.setItem(PROMO_STORAGE_KEY, uiState.promoCode);
            window.localStorage.setItem(PROMO_UNLOCK_KEY, '1');
        } catch {
        }
    };

    if (!hasStarted) {
        return (
            <>
                    <SiteNavbar backgroundColor="#F5F5F5" />
                <main className="mini-intro-page">
                    <section className="mini-intro-shell">
                        <h1>MINI-JEU</h1>
                        <div className="mini-preview-card" aria-label="Aperçu du mini-jeu">
                            <div className="mini-preview-visual" />
                            <div className="mini-preview-overlay">
                                <h2>Mini-Jeu</h2>
                                <button type="button" onClick={() => setHasStarted(true)}>Jouer</button>
                            </div>
                        </div>
                        <p className="mini-intro-copy">
                            Ce jeu a été conçu comme une courte expérience interactive, permettant de prolonger
                            l'univers d'exploration et de mystère présent sur le site. Prenez le temps d'observer
                            les détails, testez les objets que vous trouvez et essayez de comprendre quels mécanismes
                            activer pour réussir à vous échapper.
                        </p>
                        <p className="mini-intro-signoff">Bonne exploration... et bon jeu !</p>
                    </section>
                </main>
            </>
        );
    }

    return (
        <>
            <SiteNavbar backgroundColor="#F5F5F5" />
            <main ref={wrapperRef} className={`escape-game-wrapper ${isFullscreen ? 'is-fullscreen' : ''}`}>
                <div className="game-shell">
                <header className="game-topbar">
                    <div className="game-title-group">
                        <p className="game-kicker">Escape Experience</p>
                        <h1>{uiState.title}</h1>
                    </div>
                    <div className="game-timer" aria-label="Chronomètre de partie">
                        <span className="timer-label">Chrono</span>
                        <strong>{uiState.timerLabel}</strong>
                    </div>
                    <div className="game-actions">
                        <button type="button" onClick={() => setIsHudCompact((prev) => !prev)}>
                            {isHudCompact ? 'Afficher infos (H)' : 'Masquer infos (H)'}
                        </button>
                        <button type="button" onClick={handleToggleFullscreen}>
                            {isFullscreen ? 'Quitter plein écran' : 'Plein écran'}
                        </button>
                        <button type="button" onClick={() => window.location.reload()}>
                            Recommencer
                        </button>
                    </div>
                </header>

                <section className={`game-help-panel${isHudCompact ? ' is-compact' : ''}`} aria-live="polite">
                    <div className="game-help-head">
                        <p className="game-help-kicker">Briefing</p>
                        <p className="game-help-room">{uiState.title}</p>
                    </div>
                    <div className="game-help-grid">
                        <article className="help-item">
                            <span className="help-label">Objectif</span>
                            <p>{uiState.objective}</p>
                        </article>
                        <article className="help-item">
                            <span className="help-label">Comment jouer</span>
                            <p>{uiState.controls}</p>
                        </article>
                    </div>
                    <div className="progress-row">
                        <span>{uiState.progress}</span>
                        <span>{progressValue}%</span>
                    </div>
                    <div className="progress-track" role="progressbar" aria-label="Progression du jeu" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progressValue}>
                        <div className="progress-fill" style={{ width: `${progressValue}%` }} />
                    </div>
                    <p className="game-status"><span className="help-label-inline">Etat</span>{uiState.status}</p>

                    {uiState.stars > 0 && (
                        <div className="result-row" aria-label="Résultat final">
                            <p><strong>Temps final :</strong> {uiState.finalTimeLabel}</p>
                            <p><strong>Étoiles :</strong> {'★'.repeat(uiState.stars)}{'☆'.repeat(3 - uiState.stars)}</p>
                        </div>
                    )}

                    {uiState.promoCode && (
                        <div className="promo-box" aria-label="Code promo exclusif">
                            <span>Code promo exclusif joueur :</span>
                            <strong>{uiState.promoCode}</strong>
                            <button type="button" className="promo-copy-btn" onClick={handleCopyPromoCode}>
                                Copier
                            </button>
                        </div>
                    )}
                </section>

                <div id="game-canvas-container">
                    <canvas ref={canvasRef} className="game-canvas" />
                    
                    {/* NOUVEL OVERLAY D'INSTRUCTIONS */}
                    {showOverlay && (
                        <div className="room-instruction-overlay">
                            <div className="instructions-card">
                                <h2>{uiState.title}</h2>
                                <p><strong>Objectif :</strong> {uiState.objective}</p>
                                <p><strong>Comment jouer :</strong> {uiState.controls}</p>
                                <button type="button" className="instructions-btn" onClick={() => setShowOverlay(false)}>
                                    Commencer
                                </button>
                            </div>
                        </div>
                    )}

                    {uiState.centerMessage && <div className="center-message">{uiState.centerMessage}</div>}
                    {showEndOverlay && (
                        <div className="end-overlay" role="dialog" aria-label="Résultat de fin de jeu">
                            <div className="end-overlay-card">
                                <h2>Victoire</h2>
                                <p><strong>Temps final :</strong> {uiState.finalTimeLabel}</p>
                                <p><strong>Étoiles :</strong> {'★'.repeat(uiState.stars)}{'☆'.repeat(3 - uiState.stars)}</p>
                                <p><strong>Code promo :</strong> {uiState.promoCode}</p>
                                <a
                                    className="ticketing-button"
                                    href={uiState.promoCode ? `${uiState.ticketingUrl}?promo=${encodeURIComponent(uiState.promoCode)}` : uiState.ticketingUrl}
                                    onClick={handleGoToTicketing}
                                >
                                    Aller vers la billetterie
                                </a>
                            </div>
                        </div>
                    )}

                    {!isTouchDevice && keyboardHints.length > 0 && (
                        <div className="keyboard-hints" aria-label="Touches clavier utiles">
                            {showMoveCross && (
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
                            )}
                            {showLookCross && (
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
                            )}
                            {actionHints.length > 0 && (
                                <div className="key-actions" aria-label="Touches action">
                                    {actionHints.map((hint) => (
                                        <span key={hint} className="keyboard-key">{hint}</span>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    {showTouchControls && (
                        <div className="touch-hints" aria-label="Controles tactiles">
                            <div className="touch-cluster touch-cluster-move" aria-label="Deplacement">
                                <button type="button" className="touch-btn" aria-label="Avancer" {...touchPressHandlers('forward')}>↑</button>
                                <button type="button" className="touch-btn" aria-label="Tourner a gauche" {...touchPressHandlers('turnLeft')}>↺</button>
                                <button type="button" className="touch-btn" aria-label="Tourner a droite" {...touchPressHandlers('turnRight')}>↻</button>
                                <button type="button" className="touch-btn" aria-label="Aller a gauche" {...touchPressHandlers('left')}>←</button>
                                <button type="button" className="touch-btn touch-btn-center" aria-label="Reculer" {...touchPressHandlers('backward')}>↓</button>
                                <button type="button" className="touch-btn" aria-label="Aller a droite" {...touchPressHandlers('right')}>→</button>
                            </div>

                            <div className="touch-cluster touch-cluster-look" aria-label="Camera">
                                {showLookCross && (
                                    <>
                                        <button type="button" className="touch-btn" aria-label="Regarder vers le haut" {...touchPressHandlers('lookUp')}>⌃</button>
                                        <button type="button" className="touch-btn" aria-label="Regarder vers le bas" {...touchPressHandlers('lookDown')}>⌄</button>
                                    </>
                                )}
                                {actionHints.includes('F') && (
                                    <button type="button" className="touch-btn touch-btn-action" aria-label="Activer la lampe UV" onClick={handleUvToggleTouch}>UV</button>
                                )}
                            </div>
                        </div>
                    )}
                    <div className="hud-reticle" aria-hidden="true" />
                </div>
                </div>
            </main>
        </>
    );
}

export default App;