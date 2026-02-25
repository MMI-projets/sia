import gsap from 'gsap';

export const transitionToRoom2 = (camera, room1) => {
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
            z: -1,
            duration: 1.4,
            ease: 'power2.inOut',
        });
    }
};