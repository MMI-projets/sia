import * as THREE from 'three';
import { creatRoom1 } from './rooms/room1';
import { createRoom2 } from './rooms/room2';
import { transitionToRoom2 } from './controls';

export const initGame = (canvas) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    const resizeRendererToCanvas = () => {
        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    };

    resizeRendererToCanvas();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffaa00, 15);
    pointLight.position.set(0, 3, 2);
    scene.add(pointLight);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let currentRoom = 'room1';
    let isTransitioning = false;
    let room2 = null;

    const room1 = creatRoom1(scene, () => {
        if (isTransitioning) return;
        isTransitioning = true;
        currentRoom = 'transition';
        console.log("Victoire ! Transition en cours...");
        transitionToRoom2(camera, room1, () => {
            currentRoom = 'room2';
            room2 = createRoom2(scene, () => {
                console.log('Room 2 réussie !');
            });
        });
    });

    let isDragging = false;
    let selectedRing = null;
    let previousMouseX = 0;

    const getPointerFromEvent = (event) => {
        const rect = canvas.getBoundingClientRect();
        const isInside =
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom;

        if (!isInside) return null;

        return {
            x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
            y: -((event.clientY - rect.top) / rect.height) * 2 + 1,
        };
    };

    canvas.addEventListener('click', (event) => {
        if (currentRoom !== 'room1') return;

        const pointer = getPointerFromEvent(event);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;

        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(room1.symbols);
        if (intersects.length > 0) {
            room1.checkSequence(intersects[0].object);
        }
    });

    canvas.addEventListener('mousedown', (event) => {
        if (currentRoom !== 'room2' || !room2) return;

        const pointer = getPointerFromEvent(event);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;
        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(room2.rings);
        if (intersects.length > 0) {
            isDragging = true;
            selectedRing = intersects[0].object;
            previousMouseX = event.clientX;
        }
    });

    window.addEventListener('mousemove', (event) => {
        if (!isDragging || !selectedRing) return;

        const deltaX = event.clientX - previousMouseX;
        selectedRing.rotation.z += deltaX * 0.01;
        previousMouseX = event.clientX;
        room2?.checkAlignment();
    });

    window.addEventListener('mouseup', () => {
        if (!isDragging || !room2) return;

        isDragging = false;
        selectedRing = null;
        room2.checkAlignment();
    });

    window.addEventListener('resize', () => {
        resizeRendererToCanvas();
    });

    const animate = () => {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    };
    animate();
};