import * as THREE from 'three';
import { creatRoom1 } from './rooms/room1';
import { createRoom2 } from './rooms/room2';
import { createRoom3 } from './rooms/room3';
import { createRoom4 } from './rooms/room4';
import { transitionToRoom2, transitionToRoom3, transitionToRoom4 } from './controls';

export const initGame = (canvas, onUiUpdate = () => {}) => {
    let uiState = {
        title: 'Salle 1 : les symboles',
        objective: 'Clique les 4 symboles dans cet ordre : 1, 3, 2, 4 (de gauche à droite).',
        controls: 'Contrôle : clic gauche sur un symbole mural.',
        progress: 'Progression : 0/4',
        status: 'Résous la première énigme pour ouvrir la porte.',
    };

    const setUiState = (partialState) => {
        uiState = { ...uiState, ...partialState };
        onUiUpdate(uiState);
    };

    setUiState(uiState);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);
    scene.fog = new THREE.FogExp2(0x080b14, 0.035);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const resizeRendererToCanvas = () => {
        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    };

    resizeRendererToCanvas();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.42);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xb8d6ff, 0x1d1310, 0.38);
    scene.add(hemiLight);

    const pointLight = new THREE.PointLight(0xffaa66, 18, 26);
    pointLight.position.set(0, 4, 2);
    pointLight.castShadow = true;
    pointLight.shadow.mapSize.set(1024, 1024);
    pointLight.shadow.bias = -0.0008;
    scene.add(pointLight);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let currentRoom = 'room1';
    let isTransitioning = false;
    let room2 = null;
    let room3 = null;
    let room4 = null;
    const room3Controls = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        turnLeft: false,
        turnRight: false,
        lookUp: false,
        lookDown: false,
    };
    let room3Yaw = 0;
    let roomPitch = 0;
    const room3Bounds = {
        minX: -5.4,
        maxX: 5.4,
        minZ: -26.8,
        maxZ: -18.3,
    };
    const room4Bounds = {
        minX: -5.2,
        maxX: 5.2,
        minZ: -39.2,
        maxZ: -31.2,
    };

    const room1 = creatRoom1(scene, () => {
        if (isTransitioning) return;
        isTransitioning = true;
        currentRoom = 'transition';
        console.log("Victoire ! Transition en cours...");
        setUiState({
            title: 'Transition vers la salle 2',
            objective: 'Prépare-toi pour les disques.',
            controls: 'Patiente pendant l’animation.',
            progress: 'Progression : salle 1 validée',
            status: 'La porte s’ouvre...',
        });

        transitionToRoom2(camera, room1, () => {
            currentRoom = 'room2';
            canvas.style.cursor = 'grab';
            room2 = createRoom2(scene, () => {
                if (isTransitioning) return;
                isTransitioning = true;
                currentRoom = 'transition';
                canvas.style.cursor = 'default';

                setUiState({
                    title: 'Transition vers la salle 3',
                    objective: 'Prochaine énigme : sarcophage mécanique.',
                    controls: 'Patiente pendant le déplacement.',
                    progress: 'Progression : salle 2 validée',
                    status: 'Le mécanisme s’ouvre vers la salle 3...',
                });

                transitionToRoom3(camera, () => {
                    currentRoom = 'room3';
                    isTransitioning = false;
                    canvas.style.cursor = 'pointer';

                    room3 = createRoom3(
                        scene,
                        () => {
                            if (isTransitioning) return;
                            isTransitioning = true;
                            currentRoom = 'transition';
                            canvas.style.cursor = 'default';

                            setUiState({
                                title: 'Transition vers la salle 4',
                                objective: 'Dernière épreuve: chambre UV.',
                                controls: 'Patiente pendant le déplacement.',
                                progress: 'Progression : salle 3 validée',
                                status: 'Le sarcophage révèle la voie vers la chambre UV...',
                            });

                            transitionToRoom4(camera, () => {
                                currentRoom = 'room4';
                                isTransitioning = false;
                                canvas.style.cursor = 'default';

                                room4 = createRoom4(
                                    scene,
                                    camera,
                                    () => {
                                        setUiState({
                                            title: 'Victoire',
                                            objective: 'Les 4 salles sont terminées.',
                                            controls: 'Aucune action requise.',
                                            progress: 'Progression : 4/4 salles',
                                            status: 'Bravo, tu as terminé le jeu ! Viens découvrir l’exposition.',
                                        });
                                    },
                                    (event) => {
                                        if (event.status === 'uv') {
                                            setUiState({
                                                status: event.message,
                                            });
                                            return;
                                        }

                                        setUiState({
                                            progress: `Progression : ${Math.floor(event.reveal * 100)}% message révélé`,
                                            status: event.message,
                                        });
                                    }
                                );

                                setUiState({
                                    title: 'Salle 4 : Chambre UV',
                                    objective: 'Révèle le message caché avec la lampe UV.',
                                    controls: 'Contrôles : ZQSD/WASD pour bouger, R/E pour pivoter, flèches haut/bas pour lever/baisser la caméra, F pour activer la lampe UV.',
                                    progress: 'Progression : 0% message révélé',
                                    status: 'Active la lampe UV puis vise les murs.',
                                });
                            });
                        },
                        (event) => {
                            setUiState({
                                progress: `Progression : ${event.found}/${event.total} leviers`,
                                status: event.message,
                            });
                        }
                    );

                    setUiState({
                        title: 'Salle 3 : Sarcophage mécanique',
                        objective: 'Trouve les 3 vrais leviers cachés dans la pièce.',
                        controls: 'Contrôles : ZQSD/WASD pour bouger, R/E pour pivoter, clic gauche pour activer un levier.',
                        progress: 'Progression : 0/3 leviers',
                        status: 'Certains leviers sont faux. Observe et teste.',
                    });
                });
            });

            isTransitioning = false;
            setUiState({
                title: 'Salle 2 : disques alignés',
                objective: 'Aligne les repères des 3 disques vers la flèche.',
                controls: 'Contrôle : clique puis glisse gauche/droite pour tourner.',
                progress: 'Progression : salle 2 en cours',
                status: 'Un disque aligné devient vert.',
            });
        });
    });

    let isDragging = false;
    let selectedRing = null;
    let selectedRingBaseEmissive = null;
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
        const pointer = getPointerFromEvent(event);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;

        raycaster.setFromCamera(mouse, camera);

        if (currentRoom === 'room1') {
            const intersects = raycaster.intersectObjects(room1.symbols);
            if (intersects.length > 0) {
                room1.checkSequence(intersects[0].object);
            }
            return;
        }

        if (currentRoom === 'room3' && room3) {
            const intersects = raycaster.intersectObjects(room3.levers);
            if (intersects.length > 0) {
                room3.pullLever(intersects[0].object);
            }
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
            canvas.style.cursor = 'grabbing';
            selectedRingBaseEmissive = selectedRing.material.emissiveIntensity;
            selectedRing.material.emissiveIntensity = Math.min(selectedRingBaseEmissive + 0.35, 1.2);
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
        canvas.style.cursor = currentRoom === 'room2' ? 'grab' : 'default';
        if (selectedRing && selectedRingBaseEmissive !== null) {
            selectedRing.material.emissiveIntensity = selectedRingBaseEmissive;
        }
        selectedRing = null;
        selectedRingBaseEmissive = null;
        room2.checkAlignment();
    });

    window.addEventListener('resize', () => {
        resizeRendererToCanvas();
    });

    window.addEventListener('keydown', (event) => {
        const key = event.key.toLowerCase();
        if (key === 'w' || key === 'z') room3Controls.forward = true;
        if (key === 's') room3Controls.backward = true;
        if (key === 'a' || key === 'q') room3Controls.left = true;
        if (key === 'd') room3Controls.right = true;
        if (key === 'e') room3Controls.turnRight = true;
        if (key === 'r') room3Controls.turnLeft = true;
        if (event.key === 'ArrowUp') room3Controls.lookUp = true;
        if (event.key === 'ArrowDown') room3Controls.lookDown = true;

        if (key === 'f' && currentRoom === 'room4' && room4 && !event.repeat) {
            room4.toggleUvLamp();
        }
    });

    window.addEventListener('keyup', (event) => {
        const key = event.key.toLowerCase();
        if (key === 'w' || key === 'z') room3Controls.forward = false;
        if (key === 's') room3Controls.backward = false;
        if (key === 'a' || key === 'q') room3Controls.left = false;
        if (key === 'd') room3Controls.right = false;
        if (key === 'e') room3Controls.turnRight = false;
        if (key === 'r') room3Controls.turnLeft = false;
        if (event.key === 'ArrowUp') room3Controls.lookUp = false;
        if (event.key === 'ArrowDown') room3Controls.lookDown = false;
    });

    const clock = new THREE.Clock();

    const updateRoom3Navigation = (deltaSeconds) => {
        if (currentRoom !== 'room3' && currentRoom !== 'room4') return;

        if (currentRoom === 'room3' && !room3) return;
        if (currentRoom === 'room4' && !room4) return;

        const moveSpeed = 3.4;
        const rotateSpeed = 1.7;
        const lookSpeed = 1.35;
        const maxPitch = Math.PI / 3.2;
        const distance = moveSpeed * deltaSeconds;

        if (room3Controls.turnLeft) room3Yaw += rotateSpeed * deltaSeconds;
        if (room3Controls.turnRight) room3Yaw -= rotateSpeed * deltaSeconds;
        if (room3Controls.lookUp) roomPitch += lookSpeed * deltaSeconds;
        if (room3Controls.lookDown) roomPitch -= lookSpeed * deltaSeconds;
        roomPitch = Math.min(maxPitch, Math.max(-maxPitch, roomPitch));

        const forward = new THREE.Vector3(-Math.sin(room3Yaw), 0, -Math.cos(room3Yaw));
        const right = new THREE.Vector3(Math.cos(room3Yaw), 0, -Math.sin(room3Yaw));

        if (room3Controls.forward) camera.position.addScaledVector(forward, distance);
        if (room3Controls.backward) camera.position.addScaledVector(forward, -distance);
        if (room3Controls.left) camera.position.addScaledVector(right, -distance);
        if (room3Controls.right) camera.position.addScaledVector(right, distance);

        const bounds = currentRoom === 'room4' ? room4Bounds : room3Bounds;
        camera.position.x = Math.min(bounds.maxX, Math.max(bounds.minX, camera.position.x));
        camera.position.z = Math.min(bounds.maxZ, Math.max(bounds.minZ, camera.position.z));
        camera.position.y = 2;

        const lookDistance = 1;
        const horizontalLength = Math.cos(roomPitch) * lookDistance;
        const lookTargetY = camera.position.y + Math.sin(roomPitch) * lookDistance;

        camera.lookAt(
            camera.position.x - Math.sin(room3Yaw) * horizontalLength,
            lookTargetY,
            camera.position.z - Math.cos(room3Yaw) * horizontalLength
        );
    };

    const animate = () => {
        requestAnimationFrame(animate);
        const deltaSeconds = Math.min(clock.getDelta(), 0.05);
        updateRoom3Navigation(deltaSeconds);
        room4?.update(deltaSeconds);
        renderer.render(scene, camera);
    };
    animate();
};