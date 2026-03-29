import { useEffect, useRef, useState } from 'react';
import { initGame } from './game';
import './game.css';
import SiteNavbar from '../../components/nav-bar/SiteNavbar';
import Room4KeyOverlay from "./Room4KeyOverlay";

const PROMO_STORAGE_KEY = 'sia_promo_code';
const PROMO_UNLOCK_KEY = 'sia_promo_unlocked_by_game';

function App() {
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);

    const [hasStarted, setHasStarted] = useState(false);
    const [showInstructions, setShowInstructions] = useState(false);
    const [instructionMode, setInstructionMode] = useState("global"); // 🔥 NEW
    const [isHudCompact, setIsHudCompact] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showRoom4Overlay, setShowRoom4Overlay] = useState(false);

    const [uiState, setUiState] = useState({
        title: '',
        objective: '',
        controls: '',
        progress: '',
        status: '',
        timerLabel: '00:00',
        stars: 0,
        promoCode: '',
        finalTimeLabel: '',
        showEndOverlay: false,
        ticketingUrl: '/billetterie',
        centerMessage: '',
        keyboardHints: [],
    });

    // 🎯 Progress parser
    const parseProgress = (value) => {
        const ratioMatch = value.match(/(\d+)\s*\/\s*(\d+)/);
        if (ratioMatch) {
            const current = Number(ratioMatch[1]);
            const total = Number(ratioMatch[2]);
            if (total > 0) return Math.round((current / total) * 100);
        }
        const percentMatch = value.match(/(\d+)\s*%/);
        if (percentMatch) return Number(percentMatch[1]);
        return 0;
    };

    const progressValue = parseProgress(uiState.progress);

    // 🎮 INIT GAME
    useEffect(() => {
        if (!hasStarted || !canvasRef.current) return;

        const cleanupGame = initGame(canvasRef.current, (newState) => {
            setUiState(prev => {

                // 🔥 DETECTION CHANGEMENT DE SALLE
                if (
                    newState.title &&
                    newState.title !== prev.title &&
                    !newState.title.toLowerCase().includes("transition")
                ) {
                    setShowInstructions(true);
                    setInstructionMode("room");
                }

                return { ...prev, ...newState };
            });
        });

        return () => cleanupGame && cleanupGame();
    }, [hasStarted]);

    // 🎯 FULLSCREEN
    useEffect(() => {
        const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener('fullscreenchange', sync);
        return () => document.removeEventListener('fullscreenchange', sync);
    }, []);

    const handleToggleFullscreen = async () => {
        const el = wrapperRef.current;
        if (!el) return;

        try {
            if (!document.fullscreenElement) await el.requestFullscreen();
            else await document.exitFullscreen();
        } catch {
            setUiState(prev => ({
                ...prev,
                status: 'Fullscreen bloqué par le navigateur'
            }));
        }
    };

    // 🎯 COPY PROMO
    const handleCopyPromoCode = async () => {
        if (!uiState.promoCode) return;
        try {
            await navigator.clipboard.writeText(uiState.promoCode);
            setUiState(prev => ({ ...prev, centerMessage: 'Code copié' }));
        } catch {
            setUiState(prev => ({ ...prev, centerMessage: 'Erreur copie' }));
        }
    };

    // 🎯 SAVE PROMO
    useEffect(() => {
        if (!uiState.showEndOverlay || !uiState.promoCode) return;
        try {
            localStorage.setItem(PROMO_STORAGE_KEY, uiState.promoCode);
            localStorage.setItem(PROMO_UNLOCK_KEY, '1');
        } catch { }
    }, [uiState]);

    // 🧠 INTRO SCREEN
    if (!hasStarted) {
        return (
            <>
                <SiteNavbar backgroundColor="#F5F5F5" />
                <main className="mini-intro-page">
                    <section className="mini-intro-shell">
                        <h1>MINI-JEU</h1>

                        <div className="mini-preview-card">
                            <div className="mini-preview-visual" />
                            <div className="mini-preview-overlay">
                                
                                <button
                                    onClick={() => {
                                        setHasStarted(true);
                                        setShowInstructions(true);
                                        setInstructionMode("global"); // 🔥 important
                                    }}
                                >
                                    Jouer
                                </button>
                            </div>
                        </div>

                        <p className="mini-intro-copy">
                            Ce jeu a été conçu comme une courte expérience interactive, permettant de prolonger l’univers d’exploration et de mystère présenté sur le site. Prenez le temps d’observer les détails, testez les objets que vous trouvez et essayez de comprendre quels mécanismes activer pour réussir à vous échapper.                        </p>

                        <h3 className="mini-intro-signoff">
                            Bonne exploration… et bon jeu !
                        </h3>
                    </section>
                </main>
            </>
        );
    }

    // 🎮 GAME
    return (
        <>
            <SiteNavbar backgroundColor="#F5F5F5" />

            <main
                ref={wrapperRef}
                className={`escape-game-wrapper ${isFullscreen ? 'is-fullscreen' : ''}`}
            >
                <div className="game-shell">

                    {/* TOP BAR */}
                    <header className="game-topbar">
                        <div className="game-title-group">
                            <p className="game-kicker">Escape Experience</p>
                            <h1>{uiState.title}</h1>
                        </div>

                        <div className="game-timer">
                            <span className="timer-label">Chrono</span>
                            <strong>{uiState.timerLabel}</strong>
                        </div>

                        <div className="game-actions">
                            <button onClick={() => setIsHudCompact(prev => !prev)}>
                                {isHudCompact ? 'Afficher HUD' : 'Compacter HUD'}
                            </button>
                            <button onClick={handleToggleFullscreen}>
                                Plein écran
                            </button>
                            <button onClick={() => window.location.reload()}>
                                Recommencer
                            </button>
                        </div>
                    </header>

                    {/* HUD */}
                    {!isHudCompact && (
                        <section className="game-progress-strip">
                            <div className="progress-strip-info">
                                <span className="progress-strip-objective">
                                    {uiState.objective}
                                </span>
                                <span className="progress-strip-count">
                                    {uiState.progress}
                                </span>
                            </div>

                            <div className="progress-track">
                                <div
                                    className="progress-fill"
                                    style={{ width: `${progressValue}%` }}
                                />
                            </div>

                            {uiState.status && (
                                <p className="progress-strip-status">
                                    {uiState.status}
                                </p>
                            )}

                            {uiState.promoCode && (
                                <div className="promo-box">
                                    <strong>{uiState.promoCode}</strong>
                                    <button
                                        className="promo-copy-btn"
                                        onClick={handleCopyPromoCode}
                                    >
                                        Copier
                                    </button>
                                </div>
                            )}
                        </section>
                    )}

                    {/* GAME */}
                    <div id="game-canvas-container">

                        <canvas ref={canvasRef} />

                        {/* 🔥 OVERLAY INTELLIGENT */}
                        {showInstructions && !uiState.showEndOverlay && (
                            <div className={
                                instructionMode === "global"
                                    ? "instructions-overlay"
                                    : "room-instruction-overlay"
                            }>
                                <div className="instructions-card">
                                    <h2>{uiState.title}</h2>
                                    <p>{uiState.objective}</p>
                                    <p><em>{uiState.controls}</em></p>

                                    <button
                                        className="instructions-btn"
                                        onClick={() => setShowInstructions(false)}
                                    >
                                        J'ai compris
                                    </button>
                                </div>
                            </div>
                        )}

                        <Room4KeyOverlay visible={showRoom4Overlay} />

                        {uiState.centerMessage && (
                            <div className="center-message">
                                {uiState.centerMessage}
                            </div>
                        )}

                        {uiState.showEndOverlay && (
                            <div className="end-overlay">
                                <div className="end-overlay-card">
                                    <h2>Victoire</h2>
                                    <p>{uiState.finalTimeLabel}</p>
                                    <p>{'★'.repeat(uiState.stars)}</p>
                                    <p>{uiState.promoCode}</p>
                                    <button
                                        className="instructions-btn"
                                        onClick={() => window.location.href = uiState.ticketingUrl}
                                    >
                                        Accéder à la billetterie
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}

export default App;