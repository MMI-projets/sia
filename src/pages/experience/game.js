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
    // Traducteur injecté par le composant React. Sans lui, on retombe sur la clé
    // brute plutôt que de planter (utile si le jeu est monté hors i18n, en test).
    const t = typeof options.t === 'function' ? options.t : (key) => key;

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
        title: t('experience.game.room1.title'),
        objective: t('experience.game.room1.objective'),
        controls: t('experience.game.room1.controls'),
        progress: t('experience.game.progress.count', { found: 0, total: 4 }),
        status: t('experience.game.room1.status'),
        timerLabel: '00:00',
        stars: 0,
        promoCode: '',
        finalTimeLabel: '',
        showEndOverlay: false,
        ticketingUrl: '/billetterie',
        centerMessage: '',
        keyboardHints: [],
        // Distingue une salle d'une animation de transition. Le composant React
        // s'en sert pour n'ouvrir l'encart d'instructions que sur les vraies salles ;
        // tester le titre ne marcherait pas d'une langue à l'autre.
        isTransition: false,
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
    // PCFSoftShadowMap est déprécié : Three le remplace déjà silencieusement
    // par PCFShadowMap et prévient à chaque montage. Rien ne change au rendu.
    renderer.shadowMap.type = THREE.PCFShadowMap;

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
    const dustPositionAttribute = dustGeometry.getAttribute('position');
    const dustPositionArray = dustPositionAttribute.array;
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
    const ARROW_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
    const KEY_TO_CONTROL = {
        w: 'forward',
        z: 'forward',
        s: 'backward',
        a: 'left',
        q: 'left',
        d: 'right',
        ArrowRight: 'turnRight',
        ArrowLeft: 'turnLeft',
        ArrowUp: 'lookUp',
        ArrowDown: 'lookDown',
    };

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
            setUiState({
                title: t('experience.game.transition.toRoom2.title'),
                objective: t('experience.game.transition.toRoom2.objective'),
                controls: t('experience.game.transition.toRoom2.controls'),
                progress: t('experience.game.progress.roomCleared', { room: 1 }),
                status: t('experience.game.transition.toRoom2.status'),
                isTransition: true,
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
                        title: t('experience.game.transition.toRoom3.title'),
                        objective: t('experience.game.transition.toRoom3.objective'),
                        controls: t('experience.game.transition.toRoom3.controls'),
                        progress: t('experience.game.progress.roomCleared', { room: 2 }),
                        status: t('experience.game.transition.toRoom3.status'),
                        isTransition: true,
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
                                    title: t('experience.game.transition.toRoom4.title'),
                                    objective: t('experience.game.transition.toRoom4.objective'),
                                    controls: t('experience.game.transition.toRoom4.controls'),
                                    progress: t('experience.game.progress.roomCleared', { room: 3 }),
                                    status: t('experience.game.transition.toRoom4.status'),
                                    isTransition: true,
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
                                                title: t('experience.game.victory.title'),
                                                objective: t('experience.game.victory.objective'),
                                                controls: t('experience.game.victory.controls'),
                                                progress: t('experience.game.progress.allRooms', { done: 4, total: 4 }),
                                                status: t('experience.game.victory.status'),
                                                isTransition: false,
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
                                                progress: t('experience.game.progress.reveal', { percent: Math.floor(event.reveal * 100) }),
                                                status: event.message,
                                            });
                                        },
                                        t
                                    );

                                    setUiState({
                                        title: t('experience.game.room4.title'),
                                        objective: t('experience.game.room4.objective'),
                                        controls: t('experience.game.room4.controls'),
                                        progress: t('experience.game.progress.reveal', { percent: 0 }),
                                        status: t('experience.game.room4.status'),
                                        isTransition: false,
                                        keyboardHints: ['MOVE', 'LOOK', '←', '→', 'F'],
                                    });
                                });
                            },
                            (event) => {
                                if (event.status === 'fake') {
                                    setUiState({
                                        progress: t('experience.game.progress.levers', { found: event.found, total: event.total }),
                                        status: event.message,
                                        centerMessage: event.message,
                                    });
                                    return;
                                }

                                setUiState({
                                    progress: t('experience.game.progress.levers', { found: event.found, total: event.total }),
                                    status: event.message,
                                    centerMessage: '',
                                });
                            },
                            t
                        );

                        setUiState({
                            title: t('experience.game.room3.title'),
                            objective: t('experience.game.room3.objective'),
                            controls: t('experience.game.room3.controls'),
                            progress: t('experience.game.progress.levers', { found: 0, total: 3 }),
                            status: t('experience.game.room3.status'),
                            isTransition: false,
                            keyboardHints: [], // Plus de touches de déplacement affichées
                        });
                    });
                });

                isTransitioning = false;
                updateRoomVisibility(ROOMS.ROOM2);
                setUiState({
                    title: t('experience.game.room2.title'),
                    objective: t('experience.game.room2.objective'),
                    controls: t('experience.game.room2.controls'),
                    progress: t('experience.game.progress.roomInProgress', { room: 2 }),
                    status: t('experience.game.room2.status'),
                    isTransition: false,
                    keyboardHints: [],
                });
            });
        },
        (event) => {
            if (event.type === 'error') {
                setUiState({
                    progress: t('experience.game.progress.count', { found: event.found, total: event.total }),
                    status: event.message,
                    centerMessage: t('experience.game.room2.incorrect'),
                });
                return;
            }

            setUiState({
                progress: t('experience.game.progress.count', { found: event.found, total: event.total }),
                status: event.message,
                centerMessage: '',
            });
        },
        t
    );

    updateRoomVisibility(ROOMS.ROOM1);

    // Pointer helpers and interactions
    let isDragging = false;
    let selectedRing = null;
    let selectedRingBaseEmissive = null;
    let previousMouseX = 0;

    const getNormalizedPointer = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        const isInside =
            clientX >= rect.left &&
            clientX <= rect.right &&
            clientY >= rect.top &&
            clientY <= rect.bottom;

        if (!isInside) return null;

        return {
            x: ((clientX - rect.left) / rect.width) * 2 - 1,
            y: -((clientY - rect.top) / rect.height) * 2 + 1,
        };
    };

    const getPointerFromEvent = (event) => getNormalizedPointer(event.clientX, event.clientY);
    const getTouchPointer = (touch) => getNormalizedPointer(touch.clientX, touch.clientY);

    const updateRaycasterFromPointer = (pointer) => {
        if (!pointer) return false;
        mouse.x = pointer.x;
        mouse.y = pointer.y;
        raycaster.setFromCamera(mouse, camera);
        return true;
    };

    const triggerRoomClickInteraction = () => {
        if (currentRoom === ROOMS.ROOM1) {
            const intersects = raycaster.intersectObjects(room1.symbols);
            if (intersects.length > 0) {
                room1.checkSequence(intersects[0].object);
            }
            return true;
        }

        if (currentRoom === ROOMS.ROOM3 && room3) {
            const intersects = raycaster.intersectObjects(room3.levers);
            if (intersects.length > 0) {
                room3.pullLever(intersects[0].object);
                return true;
            }
        }

        return false;
    };

    const clearSelectedRingHighlight = () => {
        if (selectedRing && selectedRingBaseEmissive !== null) {
            selectedRing.material.emissiveIntensity = selectedRingBaseEmissive;
        }
        selectedRing = null;
        selectedRingBaseEmissive = null;
    };

    const finishRingDrag = (updateCursor = false) => {
        if (!isDragging || !room2) return false;

        isDragging = false;
        if (updateCursor) {
            canvas.style.cursor = currentRoom === ROOMS.ROOM2 ? 'grab' : 'default';
        }
        clearSelectedRingHighlight();
        room2.checkAlignment();
        return true;
    };

    const setMovementControlFromKeyEvent = (event, isPressed) => {
        const lowerKey = event.key.toLowerCase();
        const controlName = KEY_TO_CONTROL[event.key] ?? KEY_TO_CONTROL[lowerKey];
        if (controlName) {
            room3Controls[controlName] = isPressed;
        }
        return lowerKey;
    };

    const handleCanvasClick = (event) => {
        const pointer = getPointerFromEvent(event);
        if (!updateRaycasterFromPointer(pointer)) return;
        triggerRoomClickInteraction();
    };

    const handleCanvasMouseDown = (event) => {
        if (currentRoom !== ROOMS.ROOM2 || !room2) return;

        const pointer = getPointerFromEvent(event);
        if (!pointer) return;

        if (!updateRaycasterFromPointer(pointer)) return;

        const intersects = raycaster.intersectObjects(room2.rings);
        const draggableIntersect = intersects.find(({ object }) => !object.userData?.isLocked);
        if (draggableIntersect) {
            isDragging = true;
            selectedRing = draggableIntersect.object;
            previousMouseX = event.clientX;
            canvas.style.cursor = 'grabbing';
            selectedRingBaseEmissive = selectedRing.material.emissiveIntensity;
            selectedRing.material.emissiveIntensity = Math.min(selectedRingBaseEmissive + 0.35, 1.2);
        }
    };

    const handleWindowMouseMove = (event) => {
        if (!isDragging || !selectedRing) return;
        if (selectedRing.userData?.isLocked) {
            finishRingDrag(true);
            return;
        }

        const deltaX = event.clientX - previousMouseX;
        selectedRing.rotation.z += deltaX * 0.01;
        previousMouseX = event.clientX;
        room2?.checkAlignment();
    };

    const handleWindowMouseUp = () => {
        finishRingDrag(true);
    };

    const handleTouchStart = (event) => {
        if (currentRoom !== ROOMS.ROOM2 || !room2) return;
        const touch = event.touches[0];
        if (!touch) return;

        const pointer = getTouchPointer(touch);
        if (!pointer) return;

        if (!updateRaycasterFromPointer(pointer)) return;

        const intersects = raycaster.intersectObjects(room2.rings);
        const draggableIntersect = intersects.find(({ object }) => !object.userData?.isLocked);
        if (draggableIntersect) {
            isDragging = true;
            selectedRing = draggableIntersect.object;
            previousMouseX = touch.clientX;
            selectedRingBaseEmissive = selectedRing.material.emissiveIntensity;
            selectedRing.material.emissiveIntensity = Math.min(selectedRingBaseEmissive + 0.35, 1.2);
            event.preventDefault();
        }
    };

    const handleTouchMove = (event) => {
        if (!isDragging || !selectedRing) return;
        if (selectedRing.userData?.isLocked) {
            finishRingDrag();
            event.preventDefault();
            return;
        }
        const touch = event.touches[0];
        if (!touch) return;

        const deltaX = touch.clientX - previousMouseX;
        selectedRing.rotation.z += deltaX * 0.01;
        previousMouseX = touch.clientX;
        room2?.checkAlignment();
        event.preventDefault();
    };

    const handleTouchEnd = (event) => {
        if (finishRingDrag()) {
            event.preventDefault();
            return;
        }

        const touch = event.changedTouches[0];
        if (!touch) return;

        const pointer = getTouchPointer(touch);
        if (!pointer) return;

        if (!updateRaycasterFromPointer(pointer)) return;
        if (triggerRoomClickInteraction()) {
            event.preventDefault();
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
        // On bloque le scroll natif avec les flèches pour garder un contrôle fluide en jeu.
        if (ARROW_KEYS.has(event.key)) {
            event.preventDefault();
        }

        const key = setMovementControlFromKeyEvent(event, true);

        if (key === 'f' && currentRoom === ROOMS.ROOM4 && room4 && !event.repeat) {
            room4.toggleUvLamp();
        }
    };

    const handleKeyUp = (event) => {
        if (ARROW_KEYS.has(event.key)) {
            event.preventDefault();
        }

        setMovementControlFromKeyEvent(event, false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // THREE.Clock est déprécié et son remplaçant, THREE.Timer, vit dans les addons.
    // Deux compteurs sur performance.now() suffisent et n'ajoutent rien au bundle.
    let lastFrameTime = performance.now();
    let elapsedSeconds = 0;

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
        
        // On limite les déplacements (forward, backward, left, right) uniquement à la Salle 4
        const isRoom4 = currentRoom === ROOMS.ROOM4;
        
        const forwardActive = isRoom4 && (room3Controls.forward || touchControls?.forward === true);
        const backwardActive = isRoom4 && (room3Controls.backward || touchControls?.backward === true);
        const leftActive = isRoom4 && (room3Controls.left || touchControls?.left === true);
        const rightActive = isRoom4 && (room3Controls.right || touchControls?.right === true);
        
        // La rotation de la tête reste possible partout
        const turnLeftActive = room3Controls.turnLeft || touchControls?.turnLeft === true;
        const turnRightActive = room3Controls.turnRight || touchControls?.turnRight === true;
        const lookUpActive = room3Controls.lookUp || touchControls?.lookUp === true;
        const lookDownActive = room3Controls.lookDown || touchControls?.lookDown === true;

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

        const sinYaw = Math.sin(room3Yaw);
        const cosYaw = Math.cos(room3Yaw);
        navigationForward.set(-sinYaw, 0, -cosYaw);
        navigationRight.set(cosYaw, 0, -sinYaw);

        if (forwardActive) camera.position.addScaledVector(navigationForward, distance);
        if (backwardActive) camera.position.addScaledVector(navigationForward, -distance);
        if (leftActive) camera.position.addScaledVector(navigationRight, -distance);
        if (rightActive) camera.position.addScaledVector(navigationRight, distance);

        const bounds = currentRoom === ROOMS.ROOM4 ? room4Bounds : room3Bounds;
        camera.position.x = Math.min(bounds.maxX, Math.max(bounds.minX, camera.position.x));
        camera.position.z = Math.min(bounds.maxZ, Math.max(bounds.minZ, camera.position.z));
        camera.position.y = 2;

        const lookDistance = 1;
        const cosPitch = Math.cos(roomPitch);
        const sinPitch = Math.sin(roomPitch);
        const horizontalLength = cosPitch * lookDistance;
        const lookTargetY = camera.position.y + sinPitch * lookDistance;

        camera.lookAt(
            camera.position.x - sinYaw * horizontalLength,
            lookTargetY,
            camera.position.z - cosYaw * horizontalLength
        );
    };

    let animationFrameId = 0;
    let frameIndex = 0;
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        frameIndex += 1;
        const now = performance.now();
        const deltaSeconds = Math.min((now - lastFrameTime) / 1000, 0.05);
        lastFrameTime = now;
        elapsedSeconds += deltaSeconds;
        const elapsed = elapsedSeconds;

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
            for (let index = 0; index < dustCount; index += 1) {
                const offset = index * 3;
                dustPositionArray[offset + 1] += deltaSeconds * 0.08;
                dustPositionArray[offset] += Math.sin(elapsed + index * 0.21) * deltaSeconds * 0.008;

                if (dustPositionArray[offset + 1] > 6.2) {
                    dustPositionArray[offset + 1] = 0.35;
                }
            }
            dustPositionAttribute.needsUpdate = true;
        }

        updateRoom3Navigation(deltaSeconds);
        if (currentRoom === ROOMS.ROOM4 && room4) {
            room4.update(deltaSeconds);
        }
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
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
    };
};