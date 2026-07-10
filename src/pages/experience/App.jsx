import { useEffect, useRef, useState } from 'react';
import { initGame } from './game';
import './game.css';
import SiteNavbar from '../../components/nav-bar/SiteNavbar';
import { useTranslation } from "react-i18next";
import Room4KeyOverlay from "./Room4KeyOverlay";

const PROMO_STORAGE_KEY = 'sia_promo_code';
const PROMO_UNLOCK_KEY = 'sia_promo_unlocked_by_game';

const App = () => {
    const { t } = useTranslation();
    const canvasRef = useRef(null);
    const wrapperRef = useRef(null);
    const translateRef = useRef(t);
    const lastRoomTitleRef = useRef(null);

    useEffect(() => {
        translateRef.current = t;
    }, [t]);

    const [hasStarted, setHasStarted] = useState(false);
    const [showInstructions, setShowInstructions] = useState(false);
    const [instructionMode, setInstructionMode] = useState("global");
    const [isHudCompact, setIsHudCompact] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    // Mémorise le tableau d'indices déjà écarté, pour que l'overlay se réaffiche
    // à chaque nouvelle entrée dans la salle 4 mais pas après un rappel du HUD.
    const [dismissedHints, setDismissedHints] = useState(null);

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

    // Seule la salle 4 renseigne keyboardHints : c'est ce qui déclenche le rappel des touches.
    const keyboardHints = uiState.keyboardHints;
    const showRoom4Overlay = keyboardHints?.length > 0 && dismissedHints !== keyboardHints;

    useEffect(() => {
        if (!showRoom4Overlay) return;

        const dismiss = () => setDismissedHints(keyboardHints);
        window.addEventListener('keydown', dismiss, { once: true });
        return () => window.removeEventListener('keydown', dismiss);
    }, [showRoom4Overlay, keyboardHints]);

    useEffect(() => {
        if (!hasStarted || !canvasRef.current) return;

        const cleanupGame = initGame(
            canvasRef.current,
            (newState) => {
                // Effets de bord hors de l'updater de setUiState : celui-ci est
                // rejoué deux fois en StrictMode.
                if (newState.title && !newState.isTransition && newState.title !== lastRoomTitleRef.current) {
                    lastRoomTitleRef.current = newState.title;
                    setShowInstructions(true);
                    setInstructionMode("room");
                }

                setUiState(prev => ({ ...prev, ...newState }));
            },
            // On lit t via une ref : le passer directement relancerait la partie
            // à chaque changement de langue.
            { t: (...args) => translateRef.current(...args) }
        );

        return () => cleanupGame && cleanupGame();
    }, [hasStarted]);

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
                status: t('experience.messages.fullscreenError')
            }));
        }
    };

    const handleCopyPromoCode = async () => {
        if (!uiState.promoCode) return;
        try {
            await navigator.clipboard.writeText(uiState.promoCode);
            setUiState(prev => ({ ...prev, centerMessage: t('experience.messages.copySuccess') }));
        } catch {
            setUiState(prev => ({ ...prev, centerMessage: t('experience.messages.copyError') }));
        }
    };

    useEffect(() => {
        if (!uiState.showEndOverlay || !uiState.promoCode) return;
        try {
            localStorage.setItem(PROMO_STORAGE_KEY, uiState.promoCode);
            localStorage.setItem(PROMO_UNLOCK_KEY, '1');
        } catch {
            // Storage indisponible : le code reste affiché dans l'overlay de fin,
            // mais la billetterie ne pourra pas le reconnaître.
        }
    }, [uiState]);

    if (!hasStarted) {
        return (
            <>
                <SiteNavbar backgroundColor="transparent" />
                <main className="mini-intro-page">
                    <section className="mini-intro-shell">
                        <h1>{t('experience.intro.title')}</h1>

                        <div className="mini-preview-card">
                            <div className="mini-preview-overlay">
                                <button
                                    onClick={() => {
                                        setHasStarted(true);
                                        setShowInstructions(true);
                                        setInstructionMode("global");
                                    }}
                                >
                                    {t('experience.intro.button')}
                                </button>
                            </div>
                        </div>

                        <p className="mini-intro-copy">
                            {t('experience.intro.description')}
                        </p>

                        <h3 className="mini-intro-signoff">
                            {t('experience.intro.signoff')}
                        </h3>
                    </section>
                </main>
            </>
        );
    }

    return (
        <>
            <SiteNavbar backgroundColor="#F5F5F5" />

            <main
                ref={wrapperRef}
                className={`escape-game-wrapper ${isFullscreen ? 'is-fullscreen' : ''}`}
            >
                <div className="game-shell">

                    <header className="game-topbar">
                        <div className="game-title-group">
                            <p className="game-kicker">{t('experience.topbar.kicker')}</p>
                            <h1>{uiState.title}</h1>
                        </div>

                        <div className="game-timer">
                            <span className="timer-label">{t('experience.topbar.timer')}</span>
                            <strong>{uiState.timerLabel}</strong>
                        </div>

                        <div className="game-actions">
                            <button onClick={() => setIsHudCompact(prev => !prev)}>
                                {isHudCompact ? t('experience.topbar.showInfo') : t('experience.topbar.hideInfo')}
                            </button>
                            <button onClick={handleToggleFullscreen}>
                                {isFullscreen ? t('experience.topbar.exitFullscreen') : t('experience.topbar.fullscreen')}
                            </button>
                            <button onClick={() => window.location.reload()}>
                                {t('experience.topbar.restart')}
                            </button>
                        </div>
                    </header>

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

                            <div
                                className="progress-track"
                                role="progressbar"
                                aria-valuenow={progressValue}
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-label={t('experience.a11y.liveRegion')}
                            >
                                <div
                                    className="progress-fill"
                                    style={{ width: `${progressValue}%` }}
                                />
                            </div>

                            {uiState.status && (
                                <p className="progress-strip-status" role="status" aria-live="polite">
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
                                        {t('experience.hud.copy')}
                                    </button>
                                </div>
                            )}
                        </section>
                    )}

                    <div id="game-canvas-container">
                        {/* Un canvas WebGL n'expose aucun contenu : on l'annonce, et on
                            déclare franchement qu'il n'a pas d'équivalent accessible. */}
                        <canvas ref={canvasRef} role="img" aria-label={t('experience.a11y.canvasLabel')}>
                            {t('experience.a11y.canvasFallback')}
                        </canvas>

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
                                        {t('experience.messages.understand')}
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
                                    <h2>{t('experience.messages.victory')}</h2>
                                    <p>{t('experience.hud.finalTime')} {uiState.finalTimeLabel}</p>
                                    {/* Répétées telles quelles, les étoiles se lisent
                                        « étoile étoile étoile » : on donne le score en clair. */}
                                    <p>
                                        {t('experience.hud.stars')}{' '}
                                        <span aria-hidden="true">{'★'.repeat(uiState.stars)}</span>
                                        <span className="sr-only">{uiState.stars} / 3</span>
                                    </p>
                                    <p>{t('experience.hud.promoLabel')} <strong>{uiState.promoCode}</strong></p>
                                    <button
                                        className="instructions-btn"
                                        onClick={() => window.location.href = uiState.ticketingUrl}
                                    >
                                        {t('experience.messages.goTicketing')}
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