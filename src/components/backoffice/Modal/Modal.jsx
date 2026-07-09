import modalStyles from './Modal.module.css';
import {XMarkIcon} from '@heroicons/react/24/solid'
import {gsap} from 'gsap';
import {useEffect, useRef, useState} from 'react';
import {useDialogA11y} from '../../../utils/useDialogA11y';

const Modal = ({isOpen, onClose, children}) => {
    const overlayRef = useRef(null);
    const contentRef = useRef(null);
    const [shouldRender, setShouldRender] = useState(isOpen);
    const timelineRef = useRef(null);

    // Échap, piège à focus et restitution du focus à l'élément déclencheur.
    const dialogRef = useDialogA11y(isOpen, onClose);

    // Monter le contenu dès l'ouverture, sans attendre un second rendu.
    if (isOpen && !shouldRender) {
        setShouldRender(true);
    }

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

    if (!shouldRender) return null;

    const setContentRef = (node) => {
        contentRef.current = node;
        dialogRef.current = node;
    };

    return (
        <div ref={overlayRef} className={modalStyles.modalOverlay} onClick={onClose}>
            <div
                ref={setContentRef}
                className={modalStyles.modalContent}
                onClick={(e) => e.stopPropagation()}
                role='dialog'
                aria-modal='true'
                aria-label='Fenêtre de dialogue'
                tabIndex={-1}
            >
                <button
                    className={modalStyles.modalClose}
                    onClick={onClose}
                    aria-label='Fermer la fenêtre'
                >
                    <XMarkIcon className={modalStyles.modalCloseIcon}/>
                </button>
                {children}
            </div>
        </div>
    );
};

export default Modal;
