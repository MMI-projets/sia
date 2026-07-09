import modalStyles from './Modal.module.css';
import {XMarkIcon} from '@heroicons/react/24/solid'
import {gsap} from 'gsap';
import {useEffect, useRef, useState} from 'react';

const Modal = ({isOpen, onClose, children}) => {
    const overlayRef = useRef(null);
    const contentRef = useRef(null);
    const closeButtonRef = useRef(null);
    const lastFocusedElementRef = useRef(null);
    const [shouldRender, setShouldRender] = useState(isOpen);
    const timelineRef = useRef(null);

    // Monter le contenu dès l'ouverture, sans attendre un second rendu.
    if (isOpen && !shouldRender) {
        setShouldRender(true);
    }

    useEffect(() => {
        if (!isOpen) return;
        const currentActive = document.activeElement;
        lastFocusedElementRef.current = currentActive instanceof HTMLElement ? currentActive : null;
    }, [isOpen]);

    useEffect(() => {
        if (!shouldRender) return;

        const ctx = gsap.context(() => {
            gsap.set(overlayRef.current, {opacity: 0});
            gsap.set(contentRef.current, {opacity: 0, scale: 0.92, y: -25});

            const tl = gsap.timeline({
                paused: true,
                onReverseComplete() {
                    setShouldRender(false);
                },
            });

            tl.to(overlayRef.current, {
                opacity: 1,
                duration: 0.3,
                ease: 'power1.out',
            });
            tl.to(
                contentRef.current,
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.45,
                    ease: 'power3.out',
                },
                0
            );

            timelineRef.current = tl;
            // shouldRender ne passe à true que lorsque isOpen l'est : on peut jouer directement.
            tl.play(0);
        }, overlayRef);

        return () => {
            ctx.revert();
            timelineRef.current = null;
        };
    }, [shouldRender]);

    useEffect(() => {
        if (!timelineRef.current) return;
        if (isOpen) {
            timelineRef.current.play();
        } else {
            timelineRef.current.reverse();
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen && shouldRender) {
            closeButtonRef.current?.focus();
        }
    }, [isOpen, shouldRender]);

    useEffect(() => {
        if (!isOpen && !shouldRender) {
            lastFocusedElementRef.current?.focus?.();
        }
    }, [isOpen, shouldRender]);

    useEffect(() => {
        if (!shouldRender) return;

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose?.();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [shouldRender, onClose]);

    if (!shouldRender) return null;

    return (
        <div ref={overlayRef} className={modalStyles.modalOverlay} onClick={onClose}>
            <div
                ref={contentRef}
                className={modalStyles.modalContent}
                onClick={(e) => e.stopPropagation()}
                role='button'
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onClose?.();
                    }
                }}
            >
                <button
                    ref={closeButtonRef}
                    className={modalStyles.modalClose}
                    onClick={onClose}
                    aria-label="Fermer la modal"
                >
                    <XMarkIcon className={modalStyles.modalCloseIcon}/>
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal;