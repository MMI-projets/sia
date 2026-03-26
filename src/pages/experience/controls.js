import gsap from 'gsap';

export const transitionToRoom2 = (camera, room1, onComplete) => {
    if (!room1) return;

    if (room1.leftDoor) {
        gsap.to(room1.leftDoor.position, {
            x: -3,
            duration: 1,
            ease: 'power2.out',
        });
    }

    if (room1.rightDoor) {
        gsap.to(room1.rightDoor.position, {
            x: 3,
            duration: 1,
            ease: 'power2.out',
        });
    }

    if (camera) {
        gsap.to(camera.position, {
            z: -10,
            duration: 1.8,
            ease: 'power2.inOut',
            onComplete,
        });
    } else if (onComplete) {
        onComplete();
    }
};

export const transitionToRoom3 = (camera, onComplete) => {
    if (camera) {
        gsap.to(camera.position, {
            z: -14.5, // Caméra reculée pour avoir une vue d'ensemble sans se déplacer
            duration: 1.6,
            ease: 'power2.inOut',
            onComplete,
        });
    } else if (onComplete) {
        onComplete();
    }
};

export const transitionToRoom4 = (camera, onComplete) => {
    if (camera) {
        gsap.to(camera.position, {
            z: -30,
            duration: 1.6,
            ease: 'power2.inOut',
            onComplete,
        });
    } else if (onComplete) {
        onComplete();
    }
};