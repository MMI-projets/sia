import * as THREE from 'three';
import gsap from 'gsap';

export const createRoom3 = (scene, onWin, onProgress = () => { }, t = (key) => key) => {
    const TOTAL_REAL_LEVERS = 3;
    const room3Group = new THREE.Group();
    room3Group.position.set(0, 0, -22);
    scene.add(room3Group);

    // --- 1. OPTIMISATION & CRÉATION DES TEXTURES (STYLE PIERRE RICHE) ---
    const createStoneTextures = () => {
        const size = 512;
        const colorCanvas = document.createElement('canvas');
        const bumpCanvas = document.createElement('canvas');
        colorCanvas.width = colorCanvas.height = bumpCanvas.width = bumpCanvas.height = size;
        
        const cCtx = colorCanvas.getContext('2d');
        const bCtx = bumpCanvas.getContext('2d');

        // Fond et Gradient
        const grad = cCtx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, '#b9aa8a');
        grad.addColorStop(1, '#8e7c5f');
        cCtx.fillStyle = grad;
        cCtx.fillRect(0, 0, size, size);
        
        bCtx.fillStyle = '#808080'; // Gris neutre pour le bump
        bCtx.fillRect(0, 0, size, size);

        // Grain et Fissures (comme l'original mais plus rapide)
        for (let i = 0; i < 2000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const s = Math.random() * 2;
            
            cCtx.fillStyle = `rgba(58, 46, 31, ${Math.random() * 0.1})`;
            cCtx.fillRect(x, y, s, s);
            
            const bVal = Math.floor(Math.random() * 50);
            bCtx.fillStyle = `rgb(${128+bVal},${128+bVal},${128+bVal})`;
            bCtx.fillRect(x, y, s, s);
        }

        for (let i = 0; i < 25; i++) {
            cCtx.strokeStyle = 'rgba(45, 34, 23, 0.15)';
            bCtx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            cCtx.beginPath(); bCtx.beginPath();
            const sx = Math.random() * size, sy = Math.random() * size;
            cCtx.moveTo(sx, sy); bCtx.moveTo(sx, sy);
            cCtx.lineTo(sx + (Math.random() - 0.5) * 100, sy + (Math.random() - 0.5) * 100);
            bCtx.lineTo(sx + (Math.random() - 0.5) * 100, sy + (Math.random() - 0.5) * 100);
            cCtx.stroke(); bCtx.stroke();
        }

        const colorTex = new THREE.CanvasTexture(colorCanvas);
        const bumpTex = new THREE.CanvasTexture(bumpCanvas);
        colorTex.colorSpace = THREE.SRGBColorSpace;

        return { colorTex, bumpTex };
    };

    const { colorTex, bumpTex } = createStoneTextures();
    const stoneMat = new THREE.MeshStandardMaterial({
        map: colorTex,
        bumpMap: bumpTex,
        bumpScale: 0.08,
        roughness: 0.92,
        metalness: 0.03
    });

    // --- 2. GÉOMÉTRIES PARTAGÉES ---
    const geoms = {
        leverBase: new THREE.CylinderGeometry(0.12, 0.16, 0.2, 12),
        leverHandle: new THREE.BoxGeometry(0.1, 0.7, 0.1),
        leverKnob: new THREE.SphereGeometry(0.12, 12, 12),
        torchHolder: new THREE.CylinderGeometry(0.06, 0.08, 0.58, 10),
        flame: new THREE.SphereGeometry(0.13, 12, 12)
    };

    // --- 3. ARCHITECTURE ---
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 10), stoneMat);
    floor.rotation.x = -Math.PI / 2;
    room3Group.add(floor);

    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.5), stoneMat);
    backWall.position.set(0, 3.25, -3.8);
    room3Group.add(backWall);

    const sarcophagusBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 1.8), stoneMat);
    sarcophagusBase.position.set(0, 0.65, -1.3);
    room3Group.add(sarcophagusBase);

    const sarcophagusLid = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.45, 2.0), stoneMat);
    sarcophagusLid.position.set(0, 1.45, -1.3);
    room3Group.add(sarcophagusLid);

    // --- 4. LUMIÈRES D'ORIGINE ---
    const tombLightTarget = new THREE.Object3D();
    tombLightTarget.position.set(0, 1.2, -1.3);
    room3Group.add(tombLightTarget);

    const projectorLeft = new THREE.DirectionalLight(0xfff1d6, 1.05);
    projectorLeft.position.set(-4.8, 4.9, 1.2);
    projectorLeft.target = tombLightTarget;
    room3Group.add(projectorLeft);

    const projectorRight = new THREE.DirectionalLight(0xffe8c7, 0.95);
    projectorRight.position.set(4.8, 4.7, 1.0);
    projectorRight.target = tombLightTarget;
    room3Group.add(projectorRight);

    const torchLights = [];
    const createTorch = (x) => {
        const holder = new THREE.Mesh(geoms.torchHolder, new THREE.MeshStandardMaterial({ color: 0x6a4f31 }));
        holder.position.set(x, 2.2, -3.56);
        holder.rotation.z = x < 0 ? 0.25 : -0.25;
        room3Group.add(holder);

        const flame = new THREE.Mesh(geoms.flame, new THREE.MeshStandardMaterial({
            color: 0xffa640, emissive: 0xff8a1c, emissiveIntensity: 1.2, transparent: true, opacity: 0.9
        }));
        flame.position.set(x, 2.5, -3.54);
        room3Group.add(flame);

        const light = new THREE.PointLight(0xffb35a, 1.25, 4.8, 2);
        light.position.set(x, 2.6, -3.35);
        room3Group.add(light);
        torchLights.push(light);

        gsap.to(flame.scale, { x: 1.1, y: 1.3, z: 1.1, duration: 0.3, yoyo: true, repeat: -1 });
    };
    createTorch(-4.4); createTorch(4.4);

    // --- 5. LEVIERS & LOGIQUE DE JEU ---
    const leverConfigs = [
        { x: -3.6, isReal: true }, { x: -2.7, isReal: false }, { x: -1.8, isReal: false },
        { x: -0.9, isReal: true }, { x: 0, isReal: false }, { x: 0.9, isReal: false },
        { x: 1.8, isReal: true }, { x: 2.7, isReal: false }, { x: 3.6, isReal: false }
    ];

    const leverHandles = [];
    let activatedRealLevers = 0;
    let isResetting = false;

    const signalOrb = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.18, 0),
        new THREE.MeshStandardMaterial({ color: 0xc79a45, emissive: 0x8f5f2f, emissiveIntensity: 0.35 })
    );
    signalOrb.position.set(0, 2.35, -3.55);
    room3Group.add(signalOrb);

    const createLever = (config, id) => {
        const pivot = new THREE.Group();
        pivot.position.set(config.x, 0.18, 0.5);
        room3Group.add(pivot);

        const base = new THREE.Mesh(geoms.leverBase, stoneMat);
        base.position.set(config.x, 0.1, 0.5);
        room3Group.add(base);

        const handle = new THREE.Mesh(geoms.leverHandle, new THREE.MeshStandardMaterial({ color: 0x7b6242 }));
        handle.position.y = 0.35;
        pivot.add(handle);

        const knob = new THREE.Mesh(geoms.leverKnob, new THREE.MeshStandardMaterial({ color: 0x8a6b3f }));
        knob.position.y = 0.75;
        pivot.add(knob);

        knob.userData = { id, isReal: config.isReal, pivot, pulled: false };
        leverHandles.push(knob);
    };
    leverConfigs.forEach((c, i) => createLever(c, i));

    const resetLevers = () => {
        isResetting = true;
        activatedRealLevers = 0;
        gsap.to(signalOrb.material.emissive, { r: 1, g: 0, b: 0, duration: 0.2 });
        
        leverHandles.forEach(knob => {
            const d = knob.userData;
            if (d.pulled) {
                d.pulled = false;
                gsap.to(d.pivot.rotation, { x: 0, duration: 0.6, ease: "back.out(2)" });
            }
        });
        setTimeout(() => {
            gsap.to(signalOrb.material.emissive, { r: 0.56, g: 0.37, b: 0.18, duration: 0.5 });
            isResetting = false;
        }, 1000);
    };

    const pullLever = (knob) => {
        const data = knob.userData;
        if (!data || data.pulled || isResetting) return;

        data.pulled = true;
        gsap.to(data.pivot.rotation, { x: -0.85, duration: 0.3, ease: 'power2.out' });

        if (data.isReal) {
            activatedRealLevers++;
            gsap.fromTo(signalOrb.material.emissive, { r: 0, g: 1, b: 0 }, { r: 0.56, g: 0.37, b: 0.18, duration: 0.8 });
            onProgress({
                status: 'ok',
                found: activatedRealLevers,
                total: TOTAL_REAL_LEVERS,
                message: t('experience.game.room3.leverOk', { found: activatedRealLevers, total: TOTAL_REAL_LEVERS }),
            });

            if (activatedRealLevers === TOTAL_REAL_LEVERS) {
                isResetting = true;
                gsap.to(sarcophagusLid.position, { y: 1.95, duration: 1, ease: 'power2.inOut' });
                gsap.to(sarcophagusLid.rotation, { x: -0.22, duration: 1, ease: 'power2.inOut' });
                onWin();
            }
        } else {
            // resetLevers() remet activatedRealLevers à 0 : le HUD doit repartir de zéro.
            onProgress({
                status: 'fake',
                found: 0,
                total: TOTAL_REAL_LEVERS,
                message: t('experience.game.room3.fakeLever'),
            });
            resetLevers();
        }
    };

    // --- 6. ANIMATIONS ---
    torchLights.forEach((l, i) => gsap.to(l, { intensity: 1.6, duration: 0.5 + i*0.1, yoyo: true, repeat: -1 }));
    gsap.to(projectorLeft, { intensity: 1.2, duration: 2, yoyo: true, repeat: -1 });

    return { 
        group: room3Group, 
        levers: leverHandles, 
        pullLever,
        dispose: () => {
            Object.values(geoms).forEach(g => g.dispose());
            colorTex.dispose(); bumpTex.dispose();
            stoneMat.dispose();
        }
    };
};