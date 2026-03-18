import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { creatRoom1 } from './rooms/room1';
import { createRoom2 } from './rooms/room2';
import { createRoom3 } from './rooms/room3';
import { createRoom4 } from './rooms/room4';
import { transitionToRoom2, transitionToRoom3, transitionToRoom4 } from './controls';

export const initGame = (canvas, onUiUpdate = () => { }, options = {}) => {
    const ROOMS = {
        ROOM1: 'room1',
        ROOM2: 'room2',
        ROOM3: 'room3',
        ROOM4: 'room4',
        TRANSITION: 'transition',
    };

    // Competition settings
    const gameStartTime = performance.now();
    let gameFinished = false;
    let lastDisplayedSecond = -1;
    const promoCode = 'SIA-ESCAPE-2026';

    const hardwareThreads = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    const deviceMemory = typeof navigator !== 'undefined' && navigator.deviceMemory ? navigator.deviceMemory : 8;
    const hasTouch = typeof navigator !== 'undefined' ? navigator.maxTouchPoints > 0 : false;
    const isLowPowerDevice = hardwareThreads <= 4 || deviceMemory <= 4 || hasTouch;
    const qualityProfile = isLowPowerDevice
        ? {
            maxPixelRatio: 1.25,
            shadowMapSize: 512,
            bloomStrength: 0.4,
            bloomRadius: 0.62,
            bloomThreshold: 0.95,
            dustCount: 140,
            dustUpdateStride: 2,
        }
        : {
            maxPixelRatio: 2,
            shadowMapSize: 1024,
            bloomStrength: 0.48,
            bloomRadius: 0.75,
            bloomThreshold: 0.92,
            dustCount: 220,
            dustUpdateStride: 1,
        };

    const formatElapsedTime = (totalSeconds) => {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };

    const getStarsFromTime = (totalSeconds) => {
        if (totalSeconds <= 120) return 3;
        if (totalSeconds <= 150) return 2;
        return 1;
    };

    // UI state
    let uiState = {
        title: 'Salle 1 : les symboles',
        objective: 'Active les hieroglyphes dans un cycle précis.',
        controls: 'Contrôle : clic gauche sur un symbole mural.',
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
    };

    const setUiState = (partialState) => {
        uiState = { ...uiState, ...partialState };
        onUiUpdate(uiState);
    };

    setUiState(uiState);

    // Scene and renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1f2430);
    scene.fog = new THREE.FogExp2(0x1a2232, 0.022);

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.45;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        qualityProfile.bloomStrength,
        qualityProfile.bloomRadius,
        qualityProfile.bloomThreshold
    );
    const vignettePass = new ShaderPass({
        uniforms: {
            tDiffuse: { value: null },
            offset: { value: 1.18 },
            darkness: { value: 1.06 },
        },
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            uniform sampler2D tDiffuse;
            uniform float offset;
            uniform float darkness;
            varying vec2 vUv;

            void main() {
                vec4 color = texture2D(tDiffuse, vUv);
                vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
                float vig = smoothstep(0.95, 0.25, dot(uv, uv));
                color.rgb *= mix(darkness, 1.0, vig);
                gl_FragColor = color;
            }
        `,
    });

    composer.addPass(renderPass);
    composer.addPass(bloomPass);
    composer.addPass(vignettePass);

    const resizeRendererToCanvas = () => {
        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        renderer.setSize(width, height, false);
        composer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    };

    resizeRendererToCanvas();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, qualityProfile.maxPixelRatio));

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.62);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xc9deff, 0x3a2a24, 0.56);
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(0xa9cdff, 0.38);
    rimLight.position.set(4, 6.5, 4.5);
    scene.add(rimLight);

    const pointLight = new THREE.PointLight(0xffbd7f, 24, 30);
    pointLight.position.set(0, 4, 2);
    pointLight.castShadow = true;
    pointLight.shadow.mapSize.set(qualityProfile.shadowMapSize, qualityProfile.shadowMapSize);
    pointLight.shadow.bias = -0.0008;
    scene.add(pointLight);

    const dustCount = qualityProfile.dustCount;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let index = 0; index < dustCount; index += 1) {
        const offset = index * 3;
        dustPositions[offset] = (Math.random() - 0.5) * 16;
        dustPositions[offset + 1] = 0.4 + Math.random() * 5.2;
        dustPositions[offset + 2] = -40 + Math.random() * 44;
    }

    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({
        color: 0xfff2d2,
        size: 0.045,
        transparent: true,
        opacity: 0.32,
        depthWrite: false,
        sizeAttenuation: true,
    });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);

    // Inputs and room runtime state
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    let currentRoom = ROOMS.ROOM1;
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
    const navigationForward = new THREE.Vector3();
    const navigationRight = new THREE.Vector3();
    const getTouchControls = typeof options.getTouchControls === 'function' ? options.getTouchControls : null;
    let lastUvToggleNonce = 0;

    // Room visibility management
    const room1Group = new THREE.Group();
    scene.add(room1Group);

    const updateRoomVisibility = (activeRoom) => {
        room1Group.visible = activeRoom === ROOMS.ROOM1;
        if (room2?.group) room2.group.visible = activeRoom === ROOMS.ROOM2;
        if (room3?.group) room3.group.visible = activeRoom === ROOMS.ROOM3;
        if (room4?.group) room4.group.visible = activeRoom === ROOMS.ROOM4;
    };

    // Room flow
    const room1 = creatRoom1(
        room1Group,
        () => {
            if (isTransitioning) return;
            isTransitioning = true;
            currentRoom = ROOMS.TRANSITION;
            console.log("Victoire ! Transition en cours...");
            setUiState({
                title: 'Transition vers la salle 2',
                objective: 'Prépare-toi pour les disques.',
                controls: 'Patiente pendant l’animation.',
                progress: 'Progression : salle 1 validée',
                status: 'La porte s’ouvre...',
                centerMessage: '',
                keyboardHints: [],
            });

            transitionToRoom2(camera, room1, () => {
                currentRoom = ROOMS.ROOM2;
                canvas.style.cursor = 'grab';
                room2 = createRoom2(scene, () => {
                    if (isTransitioning) return;
                    isTransitioning = true;
                    currentRoom = ROOMS.TRANSITION;
                    canvas.style.cursor = 'default';

                    setUiState({
                        title: 'Transition vers la salle 3',
                        objective: 'Prochaine énigme : sarcophage mécanique.',
                        controls: 'Patiente pendant le déplacement.',
                        progress: 'Progression : salle 2 validée',
                        status: 'Le mécanisme s’ouvre vers la salle 3...',
                        keyboardHints: [],
                    });

                    transitionToRoom3(camera, () => {
                        currentRoom = ROOMS.ROOM3;
                        updateRoomVisibility(ROOMS.ROOM3);
                        isTransitioning = false;
                        canvas.style.cursor = 'pointer';

                        room3 = createRoom3(
                            scene,
                            () => {
                                if (isTransitioning) return;
                                isTransitioning = true;
                                currentRoom = ROOMS.TRANSITION;
                                canvas.style.cursor = 'default';

                                setUiState({
                                    title: 'Transition vers la salle 4',
                                    objective: 'Dernière épreuve: chambre UV.',
                                    controls: 'Patiente pendant le déplacement.',
                                    progress: 'Progression : salle 3 validée',
                                    status: 'Le sarcophage révèle la voie vers la chambre UV...',
                                    keyboardHints: [],
                                });

                                transitionToRoom4(camera, () => {
                                    currentRoom = ROOMS.ROOM4;
                                    updateRoomVisibility(ROOMS.ROOM4);
                                    isTransitioning = false;
                                    canvas.style.cursor = 'default';

                                    room4 = createRoom4(
                                        scene,
                                        camera,
                                        () => {
                                            gameFinished = true;
                                            const totalSeconds = Math.floor((performance.now() - gameStartTime) / 1000);
                                            const stars = getStarsFromTime(totalSeconds);
                                            const finalTimeLabel = formatElapsedTime(totalSeconds);

                                            setUiState({
                                                title: 'Victoire',
                                                objective: 'Les 4 salles sont terminées.',
                                                controls: 'Aucune action requise.',
                                                progress: 'Progression : 4/4 salles',
                                                status: 'Bravo, tu as terminé le jeu ! Voici ton code promo exclusif.',
                                                timerLabel: finalTimeLabel,
                                                stars,
                                                promoCode,
                                                finalTimeLabel,
                                                showEndOverlay: true,
                                                ticketingUrl: '/billetterie',
                                                centerMessage: '',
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
                                        controls: 'Clavier: ZQSD/WASD + R/E + flèches + F, ou pad tactile mobile avec bouton UV.',
                                        progress: 'Progression : 0% message révélé',
                                        status: 'Active la lampe UV puis vise les murs.',
                                        keyboardHints: ['MOVE', 'LOOK', 'R', 'E', 'F'],
                                    });
                                });
                            },
                            (event) => {
                                if (event.status === 'fake') {
                                    setUiState({
                                        progress: `Progression : ${event.found}/${event.total} leviers`,
                                        status: event.message,
                                        centerMessage: event.message,
                                    });
                                    return;
                                }

                                setUiState({
                                    progress: `Progression : ${event.found}/${event.total} leviers`,
                                    status: event.message,
                                    centerMessage: '',
                                });
                            }
                        );

                        setUiState({
                            title: 'Salle 3 : Sarcophage mécanique',
                            objective: 'Trouve les 3 vrais leviers cachés dans la pièce.',
                            controls: 'Contrôles : ZQSD/WASD + R/E au clavier, ou pad tactile mobile. Appuie/clic pour activer un levier.',
                            progress: 'Progression : 0/3 leviers',
                            status: 'Certains leviers sont faux. Observe et teste.',
                            keyboardHints: ['MOVE', 'R', 'E'],
                        });
                    });
                });

                isTransitioning = false;
                updateRoomVisibility(ROOMS.ROOM2);
                setUiState({
                    title: 'Salle 2 : disques alignés',
                    objective: 'Aligne les repères des 3 disques vers la flèche.',
                    controls: 'Contrôle : clique puis glisse gauche/droite pour tourner.',
                    progress: 'Progression : salle 2 en cours',
                    status: 'Un disque aligné devient vert.',
                    keyboardHints: [],
                });
            });
        },
        (event) => {
            if (event.type === 'error') {
                setUiState({
                    progress: `Progression : ${event.found}/${event.total}`,
                    status: event.message,
                    centerMessage: 'Incorrect',
                });
                return;
            }

            setUiState({
                progress: `Progression : ${event.found}/${event.total}`,
                status: event.message,
                centerMessage: '',
            });
        }
    );

    updateRoomVisibility(ROOMS.ROOM1);

    // Pointer helpers and interactions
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

    const handleCanvasClick = (event) => {
        const pointer = getPointerFromEvent(event);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;

        raycaster.setFromCamera(mouse, camera);

        if (currentRoom === ROOMS.ROOM1) {
            const intersects = raycaster.intersectObjects(room1.symbols);
            if (intersects.length > 0) {
                room1.checkSequence(intersects[0].object);
            }
            return;
        }

        if (currentRoom === ROOMS.ROOM3 && room3) {
            const intersects = raycaster.intersectObjects(room3.levers);
            if (intersects.length > 0) {
                room3.pullLever(intersects[0].object);
            }
        }
    };

    const handleCanvasMouseDown = (event) => {
        if (currentRoom !== ROOMS.ROOM2 || !room2) return;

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
    };

    const handleWindowMouseMove = (event) => {
        if (!isDragging || !selectedRing) return;

        const deltaX = event.clientX - previousMouseX;
        selectedRing.rotation.z += deltaX * 0.01;
        previousMouseX = event.clientX;
        room2?.checkAlignment();
    };

    const handleWindowMouseUp = () => {
        if (!isDragging || !room2) return;

        isDragging = false;
        canvas.style.cursor = currentRoom === ROOMS.ROOM2 ? 'grab' : 'default';
        if (selectedRing && selectedRingBaseEmissive !== null) {
            selectedRing.material.emissiveIntensity = selectedRingBaseEmissive;
        }
        selectedRing = null;
        selectedRingBaseEmissive = null;
        room2.checkAlignment();
    };

    const getTouchPointer = (touch) => {
        const rect = canvas.getBoundingClientRect();
        const isInside =
            touch.clientX >= rect.left &&
            touch.clientX <= rect.right &&
            touch.clientY >= rect.top &&
            touch.clientY <= rect.bottom;

        if (!isInside) return null;

        return {
            x: ((touch.clientX - rect.left) / rect.width) * 2 - 1,
            y: -((touch.clientY - rect.top) / rect.height) * 2 + 1,
        };
    };

    const handleTouchStart = (event) => {
        if (currentRoom !== ROOMS.ROOM2 || !room2) return;
        const touch = event.touches[0];
        if (!touch) return;

        const pointer = getTouchPointer(touch);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;
        raycaster.setFromCamera(mouse, camera);

        const intersects = raycaster.intersectObjects(room2.rings);
        if (intersects.length > 0) {
            isDragging = true;
            selectedRing = intersects[0].object;
            previousMouseX = touch.clientX;
            selectedRingBaseEmissive = selectedRing.material.emissiveIntensity;
            selectedRing.material.emissiveIntensity = Math.min(selectedRingBaseEmissive + 0.35, 1.2);
            event.preventDefault();
        }
    };

    const handleTouchMove = (event) => {
        if (!isDragging || !selectedRing) return;
        const touch = event.touches[0];
        if (!touch) return;

        const deltaX = touch.clientX - previousMouseX;
        selectedRing.rotation.z += deltaX * 0.01;
        previousMouseX = touch.clientX;
        room2?.checkAlignment();
        event.preventDefault();
    };

    const handleTouchEnd = (event) => {
        if (isDragging && room2) {
            isDragging = false;
            if (selectedRing && selectedRingBaseEmissive !== null) {
                selectedRing.material.emissiveIntensity = selectedRingBaseEmissive;
            }
            selectedRing = null;
            selectedRingBaseEmissive = null;
            room2.checkAlignment();
            event.preventDefault();
            return;
        }

        const touch = event.changedTouches[0];
        if (!touch) return;

        const pointer = getTouchPointer(touch);
        if (!pointer) return;

        mouse.x = pointer.x;
        mouse.y = pointer.y;
        raycaster.setFromCamera(mouse, camera);

        if (currentRoom === ROOMS.ROOM1) {
            const intersects = raycaster.intersectObjects(room1.symbols);
            if (intersects.length > 0) {
                room1.checkSequence(intersects[0].object);
            }
            event.preventDefault();
            return;
        }

        if (currentRoom === ROOMS.ROOM3 && room3) {
            const intersects = raycaster.intersectObjects(room3.levers);
            if (intersects.length > 0) {
                room3.pullLever(intersects[0].object);
                event.preventDefault();
            }
        }
    };

    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousedown', handleCanvasMouseDown);
    canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', handleTouchEnd, { passive: false });
    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);

    const handleResize = () => {
        resizeRendererToCanvas();
    };
    window.addEventListener('resize', handleResize);

    const handleKeyDown = (event) => {
        const key = event.key.toLowerCase();
        if (key === 'w' || key === 'z') room3Controls.forward = true;
        if (key === 's') room3Controls.backward = true;
        if (key === 'a' || key === 'q') room3Controls.left = true;
        if (key === 'd') room3Controls.right = true;
        if (key === 'e') room3Controls.turnRight = true;
        if (key === 'r') room3Controls.turnLeft = true;
        if (event.key === 'ArrowUp') room3Controls.lookUp = true;
        if (event.key === 'ArrowDown') room3Controls.lookDown = true;

        if (key === 'f' && currentRoom === ROOMS.ROOM4 && room4 && !event.repeat) {
            room4.toggleUvLamp();
        }
    };

    const handleKeyUp = (event) => {
        const key = event.key.toLowerCase();
        if (key === 'w' || key === 'z') room3Controls.forward = false;
        if (key === 's') room3Controls.backward = false;
        if (key === 'a' || key === 'q') room3Controls.left = false;
        if (key === 'd') room3Controls.right = false;
        if (key === 'e') room3Controls.turnRight = false;
        if (key === 'r') room3Controls.turnLeft = false;
        if (event.key === 'ArrowUp') room3Controls.lookUp = false;
        if (event.key === 'ArrowDown') room3Controls.lookDown = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Frame updates
    const clock = new THREE.Clock();

    const updateRoom3Navigation = (deltaSeconds) => {
        if (currentRoom !== ROOMS.ROOM3 && currentRoom !== ROOMS.ROOM4) return;

        if (currentRoom === ROOMS.ROOM3 && !room3) return;
        if (currentRoom === ROOMS.ROOM4 && !room4) return;

        const moveSpeed = 3.4;
        const rotateSpeed = 1.7;
        const lookSpeed = 1.35;
        const maxPitch = Math.PI / 3.2;
        const distance = moveSpeed * deltaSeconds;

        const touchControls = getTouchControls ? getTouchControls() : null;
        const forwardActive = room3Controls.forward || Boolean(touchControls?.forward);
        const backwardActive = room3Controls.backward || Boolean(touchControls?.backward);
        const leftActive = room3Controls.left || Boolean(touchControls?.left);
        const rightActive = room3Controls.right || Boolean(touchControls?.right);
        const turnLeftActive = room3Controls.turnLeft || Boolean(touchControls?.turnLeft);
        const turnRightActive = room3Controls.turnRight || Boolean(touchControls?.turnRight);
        const lookUpActive = room3Controls.lookUp || Boolean(touchControls?.lookUp);
        const lookDownActive = room3Controls.lookDown || Boolean(touchControls?.lookDown);

        if (turnLeftActive) room3Yaw += rotateSpeed * deltaSeconds;
        if (turnRightActive) room3Yaw -= rotateSpeed * deltaSeconds;
        if (lookUpActive) roomPitch += lookSpeed * deltaSeconds;
        if (lookDownActive) roomPitch -= lookSpeed * deltaSeconds;
        roomPitch = Math.min(maxPitch, Math.max(-maxPitch, roomPitch));

        if (currentRoom === ROOMS.ROOM4 && room4 && touchControls && Number.isFinite(touchControls.uvToggleNonce)) {
            if (touchControls.uvToggleNonce > lastUvToggleNonce) {
                room4.toggleUvLamp();
                lastUvToggleNonce = touchControls.uvToggleNonce;
            }
        }

        navigationForward.set(-Math.sin(room3Yaw), 0, -Math.cos(room3Yaw));
        navigationRight.set(Math.cos(room3Yaw), 0, -Math.sin(room3Yaw));

        if (forwardActive) camera.position.addScaledVector(navigationForward, distance);
        if (backwardActive) camera.position.addScaledVector(navigationForward, -distance);
        if (leftActive) camera.position.addScaledVector(navigationRight, -distance);
        if (rightActive) camera.position.addScaledVector(navigationRight, distance);

        const bounds = currentRoom === ROOMS.ROOM4 ? room4Bounds : room3Bounds;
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

    let frameIndex = 0;
    const animate = () => {
        requestAnimationFrame(animate);
        frameIndex += 1;
        const deltaSeconds = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;

        if (!gameFinished) {
            const totalSeconds = Math.floor((performance.now() - gameStartTime) / 1000);
            if (totalSeconds !== lastDisplayedSecond) {
                lastDisplayedSecond = totalSeconds;
                setUiState({
                    timerLabel: formatElapsedTime(totalSeconds),
                });
            }
        }

        pointLight.intensity = 24 + Math.sin(elapsed * 2.3) * 1.1 + Math.sin(elapsed * 5.1) * 0.65;
        pointLight.position.x = Math.sin(elapsed * 0.33) * 0.55;
        pointLight.position.y = 3.9 + Math.sin(elapsed * 0.44) * 0.22;
        hemiLight.intensity = 0.56 + Math.sin(elapsed * 0.21) * 0.03;
        rimLight.intensity = 0.38 + Math.sin(elapsed * 0.6) * 0.04;

        if (frameIndex % qualityProfile.dustUpdateStride === 0) {
            const positions = dustGeometry.attributes.position;
            for (let index = 0; index < dustCount; index += 1) {
                const offset = index * 3;
                positions.array[offset + 1] += deltaSeconds * 0.08;
                positions.array[offset] += Math.sin(elapsed + index * 0.21) * deltaSeconds * 0.008;

                if (positions.array[offset + 1] > 6.2) {
                    positions.array[offset + 1] = 0.35;
                }
            }
            positions.needsUpdate = true;
        }

        updateRoom3Navigation(deltaSeconds);
        room4?.update(deltaSeconds);
        composer.render();
    };
    animate();

    return () => {
        canvas.removeEventListener('click', handleCanvasClick);
        canvas.removeEventListener('mousedown', handleCanvasMouseDown);
        canvas.removeEventListener('touchstart', handleTouchStart);
        canvas.removeEventListener('touchmove', handleTouchMove);
        canvas.removeEventListener('touchend', handleTouchEnd);
        window.removeEventListener('mousemove', handleWindowMouseMove);
        window.removeEventListener('mouseup', handleWindowMouseUp);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
};