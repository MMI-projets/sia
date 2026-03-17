import * as THREE from 'three';
import { creatRoom1 } from './rooms/room1';
import { createRoom2 } from './rooms/room2';
import { createRoom3 } from './rooms/room3';
import { createRoom4 } from './rooms/room4';
import { transitionToRoom2, transitionToRoom3, transitionToRoom4 } from './controls';

export const initGame = (canvas, onUiUpdate = () => {}) => {
    // Stub — logique du jeu à reconstituer.
    onUiUpdate({
        title: 'Mini-Jeux',
        objective: 'Le jeu va bientôt démarrer.',
        controls: '',
        progress: 'Progression : 0/4',
        status: 'Chargement en cours…',
        timerLabel: '00:00',
        stars: 0,
        promoCode: '',
        finalTimeLabel: '',
        showEndOverlay: false,
        ticketingUrl: '/billetterie',
        centerMessage: '',
        keyboardHints: [],
    });
};
