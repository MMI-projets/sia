import * as THREE from "three";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

gsap.registerPlugin(ScrollTrigger);

const DEV_STATS = false;

const HomeHero = ({ children }) => {
    const pinRef = useRef(null);
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const overlayRef = useRef(null);

    useEffect(() => {
        if (!pinRef.current || !containerRef.current || !canvasRef.current || !overlayRef.current) return;

        const pinContainer = pinRef.current;
        let needsRender = true;
        let rafId = null;

        const markDirty = () => {
            needsRender = true;
        };

        const scene = new THREE.Scene();
        const daySkyColor = new THREE.Color(0xaed9e0);
        const dayFogColor = new THREE.Color(0xc9af78);

        scene.background = daySkyColor;
        scene.fog = new THREE.Fog(dayFogColor, 14, 70);

        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        const pyramidCenter = new THREE.Vector3(0, 0.45, -3);
        const orbit = { angle: 0, radius: 14, height: 4.5 };
        const lookAt = { x: 0, y: 0.6, z: 0 };

        const syncCamera = () => {
            camera.position.set(
                pyramidCenter.x + Math.sin(orbit.angle) * orbit.radius,
                orbit.height,
                pyramidCenter.z + Math.cos(orbit.angle) * orbit.radius,
            );
            camera.lookAt(lookAt.x, lookAt.y, lookAt.z);
        };

        syncCamera();

        const renderer = new THREE.WebGLRenderer({
            canvas: canvasRef.current,
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        // PCFSoftShadowMap est déprécié : Three le remplace déjà silencieusement
        // par PCFShadowMap et prévient à chaque montage. Rien ne change au rendu.
        renderer.shadowMap.type = THREE.PCFShadowMap;

        const ambientLight = new THREE.AmbientLight(0xf7dca2, 0.75);

        const keyLight = new THREE.DirectionalLight(0xfff1c8, 1.2);
        keyLight.position.set(8, 6, -50);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 1024;
        keyLight.shadow.mapSize.height = 1024;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 70;
        keyLight.shadow.camera.left = -15;
        keyLight.shadow.camera.right = 15;
        keyLight.shadow.camera.top = 15;
        keyLight.shadow.camera.bottom = -15;
        keyLight.shadow.bias = -0.001;

        const fillLight = new THREE.DirectionalLight(0xc8d8ff, 0.45);
        fillLight.position.set(-6, 3, -2);

        scene.add(ambientLight, keyLight, fillLight);

        const sunGeometry = new THREE.CircleGeometry(2.5, 32);
        const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffcc,
            fog: false
        });
        const sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
        sunMesh.position.set(8, 6, -50);
        scene.add(sunMesh);

        // --- SABLE ---
        const sandGeometry = new THREE.PlaneGeometry(220, 320, 180, 220);
        const sandPos = sandGeometry.attributes.position;
        for (let i = 0; i < sandPos.count; i++) {
            const x = sandPos.getX(i);
            const y = sandPos.getY(i);
            const z = Math.sin(x * 0.07) * 0.55 + Math.cos(y * 0.06) * 0.45 + Math.sin((x + y) * 0.025) * 0.3;
            sandPos.setZ(i, z);
        }
        sandGeometry.computeVertexNormals();

        const sandMaterial = new THREE.MeshStandardMaterial({
            color: 0xd1ad73,
            roughness: 0.95,
            metalness: 0.02,
        });

        const sand = new THREE.Mesh(sandGeometry, sandMaterial);
        sand.rotation.x = -Math.PI / 2;
        sand.position.set(0, -1.2, -90);
        sand.receiveShadow = true;
        scene.add(sand);

        // --- PYRAMIDE ABÎMÉE ---
        const pyramidGeometry = new THREE.ConeGeometry(4, 3.5, 4, 28);

        // Déformation géométrique pour l'aspect érodé
        const pyramidPos = pyramidGeometry.attributes.position;
        for (let i = 0; i < pyramidPos.count; i++) {
            const x = pyramidPos.getX(i);
            const y = pyramidPos.getY(i);
            const z = pyramidPos.getZ(i);

            // On épargne légèrement la pointe de la pyramide
            const isTop = y > 1.2;
            const damageForce = isTop ? 0.015 : 0.06; // Moins de dégâts en haut, plus à la base

            // Ajout d'un bruit aléatoire sur les axes X, Y et Z pour bosseler la structure
            const distX = (Math.random() - 0.5) * damageForce;
            const distY = (Math.random() - 0.5) * (damageForce / 2);
            const distZ = (Math.random() - 0.5) * damageForce;

            pyramidPos.setXYZ(i, x + distX, y + distY, z + distZ);
        }
        pyramidGeometry.computeVertexNormals(); // Indispensable après avoir bougé les points

        const textureLoader = new THREE.TextureLoader();
        const pyramidTexture = textureLoader.load("/assets/img/textures/pyramid.webp", markDirty);
        pyramidTexture.colorSpace = THREE.SRGBColorSpace;
        pyramidTexture.wrapS = THREE.RepeatWrapping;
        pyramidTexture.wrapT = THREE.RepeatWrapping;
        pyramidTexture.repeat.set(8, 6);

        const pyramidMaterial = new THREE.MeshStandardMaterial({
            map: pyramidTexture,
            bumpMap: pyramidTexture, // Utilisation de la texture comme carte de relief
            bumpScale: 0.05,         // Intensité des micro-creux
            roughness: 0.85,         // Rendu plus poreux et mat
            metalness: 0.02,
        });

        const pyramid = new THREE.Mesh(pyramidGeometry, pyramidMaterial);
        pyramid.position.copy(pyramidCenter);
        pyramid.rotation.y = Math.PI / 1.54;
        pyramid.castShadow = true;
        pyramid.receiveShadow = true;
        scene.add(pyramid);

        // --- CHARGEMENT GLTF (CHAT) ---
        const gltfLoader = new GLTFLoader();
        const dracoLoader = new DRACOLoader();
        // chat-v2.glb déclare KHR_draco_mesh_compression dans extensionsRequired :
        // sans décodeur, pas de chat. Il était chargé depuis gstatic.com, ce qui
        // plaçait Google sur le chemin critique de la home et lui envoyait l'IP de
        // chaque visiteur. Les fichiers viennent maintenant de public/draco/,
        // copiés depuis three/examples/jsm/libs/draco/gltf/.
        dracoLoader.setDecoderPath("/draco/");
        gltfLoader.setDRACOLoader(dracoLoader);

        let catScene = null;

        const catTexture = textureLoader.load("/assets/img/textures/chat.webp", markDirty);
        catTexture.colorSpace = THREE.SRGBColorSpace;
        catTexture.flipY = false;

        gltfLoader.load("/assets/img/objects/chat-v2.glb", (gltf) => {
            catScene = gltf.scene;
            catScene.traverse((child) => {
                if (child.isMesh) {
                    child.material.map = catTexture;
                    child.material.needsUpdate = true;
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            catScene.position.set(-0.9, -1.1, -0.2);
            catScene.scale.set(0.5, 0.5, 0.5);
            catScene.lookAt(-2.17, -0.6, 2.37);
            scene.add(catScene);
            markDirty();
        });

        const tick = () => {
            if (needsRender) {
                renderer.render(scene, camera);
                needsRender = false;
            }
            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const scrollTl = prefersReducedMotion
            ? null
            : gsap.timeline({
                scrollTrigger: {
                    trigger: pinContainer,
                    start: "top top",
                    // +=280% épinglait la section sur 3,8 hauteurs d'écran avant de
                    // libérer la page. La mise en scène tient en 150%.
                    end: "+=150%",
                    scrub: 1.6,
                    pin: pinContainer,
                    pinSpacing: true,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                },
                defaults: { ease: "none" },
                onUpdate: () => {
                    syncCamera();
                    markDirty();
                },
            });

        if (scrollTl) {
            const sunsetSkyColor = new THREE.Color(0xd35400);
            const twilightSkyColor = new THREE.Color(0x1a252f);
            const sunsetFogColor = new THREE.Color(0xbf6b30);
            const sunsetKeyColor = new THREE.Color(0xff4500);
            const sunsetSunColor = new THREE.Color(0xff2200);

            scrollTl
                .to(orbit, {
                    keyframes: [
                        { height: 2.0, radius: 10, angle: THREE.MathUtils.degToRad(-5), duration: 0.33 },
                        { height: 0.5, radius: 7.5, angle: THREE.MathUtils.degToRad(-15), duration: 0.33 },
                        { height: -0.6, radius: 5.8, angle: THREE.MathUtils.degToRad(-22), duration: 0.34 },
                    ],
                }, 0)
                .to(lookAt, {
                    keyframes: [
                        { x: 0, y: 0.3, z: -2.5, duration: 0.33 },
                        { x: -0.15, y: 0.1, z: -2.8, duration: 0.33 },
                        { x: -0.6, y: -0.3, z: -3.2, duration: 0.34 },
                    ],
                }, 0)
                .to(scene.background, { r: sunsetSkyColor.r, g: sunsetSkyColor.g, b: sunsetSkyColor.b, duration: 0.5 }, 0)
                .to(scene.background, { r: twilightSkyColor.r, g: twilightSkyColor.g, b: twilightSkyColor.b, duration: 0.5 }, 0.5)
                .to(sunMesh.position, { y: -3, duration: 1 }, 0)
                .to(sunMesh.material.color, { r: sunsetSunColor.r, g: sunsetSunColor.g, b: sunsetSunColor.b, duration: 1 }, 0)
                .to(scene.fog.color, { r: sunsetFogColor.r, g: sunsetFogColor.g, b: sunsetFogColor.b, duration: 0.5 }, 0)
                .to(scene.fog.color, { r: twilightSkyColor.r, g: twilightSkyColor.g, b: twilightSkyColor.b, duration: 0.5 }, 0.5)
                .to(keyLight, { intensity: 0.2, duration: 1 }, 0)
                .to(keyLight.color, { r: sunsetKeyColor.r, g: sunsetKeyColor.g, b: sunsetKeyColor.b, duration: 1 }, 0)
                .to(keyLight.position, { y: -3, duration: 1 }, 0)
                .to(ambientLight, { intensity: 0.3, duration: 1 }, 0)
                .to(fillLight, { intensity: 0, duration: 1 }, 0)
                // Le titre et le CTA étaient posés à opacity:0 dès la création de la
                // timeline (fromTo, immediateRender) et n'apparaissaient qu'à 75% du
                // défilement : à l'arrivée sur le site, le h1 et le bouton
                // « Billetterie » étaient invisibles. Ils restent désormais lisibles
                // en permanence ; seul un léger décalage vertical accompagne le scroll.
                .fromTo(
                    overlayRef.current,
                    { y: 24 },
                    { y: 0, duration: 0.3, ease: "power1.out" },
                    0
                );
        }

        const onResize = () => {
            const { clientWidth: w, clientHeight: h } = pinContainer;
            if (!w || !h) return;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
            syncCamera();
            markDirty();
        };

        onResize();
        window.addEventListener("resize", onResize);
        markDirty();

        let statsInstance = null;
        if (DEV_STATS) {
            import("stats.js/src/Stats.js").then(({ default: Stats }) => {
                statsInstance = new Stats();
                statsInstance.showPanel(0);
                document.body.appendChild(statsInstance.dom);
            });
        }

        return () => {
            window.removeEventListener("resize", onResize);
            cancelAnimationFrame(rafId);
            scrollTl?.kill();

            [sandGeometry, sandMaterial, pyramidGeometry, pyramidTexture, pyramidMaterial, catTexture, sunGeometry, sunMaterial].forEach(
                (r) => r.dispose(),
            );

            if (catScene) {
                catScene.traverse((child) => {
                    if (child.isMesh) {
                        child.geometry.dispose();
                        child.material.dispose();
                    }
                });
            }

            dracoLoader.dispose();

            [ambientLight, keyLight, fillLight].forEach(
                (l) => l.dispose()
            );

            renderer.dispose();

            if (statsInstance) {
                document.body.removeChild(statsInstance.dom);
            }
        };
    }, []);

    return (
        <div className="hp-scene-pin" ref={pinRef}>
            <div className="hp-scene-placeholder" ref={containerRef} aria-hidden="true">
                <canvas className="hp-scene-canvas" ref={canvasRef} />
            </div>
            <div className="hp-hero-overlay" ref={overlayRef}>
                {children}
            </div>
        </div>
    );
};

export default HomeHero;