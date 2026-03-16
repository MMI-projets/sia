import * as THREE from 'three';
import gsap from 'gsap';

export const createRoom2 = (scene, onWin) => {
    const rings = [];
    const ringCount = 3;
    const ringMarkers = [];
    const alignedRings = new Set(); // Track which rings are locked

    const playClickSound = () => {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create a short click/lock sound using oscillators and envelope
        const now = audioContext.currentTime;
        const duration = 0.15;
        
        // First oscillator - main click (higher frequency)
        const osc1 = audioContext.createOscillator();
        const gain1 = audioContext.createGain();
        osc1.connect(gain1);
        gain1.connect(audioContext.destination);
        
        osc1.frequency.setValueAtTime(800, now);
        osc1.frequency.exponentialRampToValueAtTime(200, now + duration);
        gain1.gain.setValueAtTime(0.3, now);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc1.start(now);
        osc1.stop(now + duration);
        
        // Second oscillator - resonance (lower frequency)
        const osc2 = audioContext.createOscillator();
        const gain2 = audioContext.createGain();
        osc2.connect(gain2);
        gain2.connect(audioContext.destination);
        
        osc2.frequency.setValueAtTime(400, now);
        osc2.frequency.exponentialRampToValueAtTime(100, now + duration);
        gain2.gain.setValueAtTime(0.15, now);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + duration);
        
        osc2.start(now);
        osc2.stop(now + duration);
    };

    const createBandTexture = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#c79a45';
        ctx.fillRect(0, 0, 512, 128);

        ctx.strokeStyle = '#2f2418';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, 508, 124);

        ctx.fillStyle = '#7f4f26';
        for (let i = 0; i < 10; i++) {
            const x = 16 + i * 48;
            ctx.beginPath();
            ctx.moveTo(x + 16, 18);
            ctx.lineTo(x + 32, 64);
            ctx.lineTo(x + 16, 110);
            ctx.lineTo(x, 64);
            ctx.closePath();
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 1);
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    };

    const createRingTextureSet = () => {
        const colorCanvas = document.createElement('canvas');
        colorCanvas.width = 1024;
        colorCanvas.height = 128;
        const colorCtx = colorCanvas.getContext('2d');

        const gradient = colorCtx.createLinearGradient(0, 0, 0, 128);
        gradient.addColorStop(0, '#e1c88f');
        gradient.addColorStop(0.5, '#be944f');
        gradient.addColorStop(1, '#8a5f2c');
        colorCtx.fillStyle = gradient;
        colorCtx.fillRect(0, 0, 1024, 128);

        colorCtx.fillStyle = 'rgba(58, 39, 18, 0.25)';
        for (let i = 0; i < 22; i++) {
            const x = 10 + i * 46;
            colorCtx.fillRect(x, 12, 18, 104);
        }

        colorCtx.strokeStyle = 'rgba(241, 213, 154, 0.45)';
        colorCtx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
            const x = 26 + i * 64;
            colorCtx.beginPath();
            colorCtx.moveTo(x, 20);
            colorCtx.lineTo(x + 26, 64);
            colorCtx.lineTo(x, 108);
            colorCtx.lineTo(x - 26, 64);
            colorCtx.closePath();
            colorCtx.stroke();
        }

        const colorMap = new THREE.CanvasTexture(colorCanvas);
        colorMap.wrapS = THREE.RepeatWrapping;
        colorMap.wrapT = THREE.RepeatWrapping;
        colorMap.repeat.set(2.2, 1);
        colorMap.colorSpace = THREE.SRGBColorSpace;

        const bumpCanvas = document.createElement('canvas');
        bumpCanvas.width = 1024;
        bumpCanvas.height = 128;
        const bumpCtx = bumpCanvas.getContext('2d');

        bumpCtx.fillStyle = '#808080';
        bumpCtx.fillRect(0, 0, 1024, 128);

        bumpCtx.fillStyle = '#9b9b9b';
        for (let i = 0; i < 22; i++) {
            const x = 10 + i * 46;
            bumpCtx.fillRect(x, 12, 18, 104);
        }

        bumpCtx.strokeStyle = '#b5b5b5';
        bumpCtx.lineWidth = 2;
        for (let i = 0; i < 16; i++) {
            const x = 26 + i * 64;
            bumpCtx.beginPath();
            bumpCtx.moveTo(x, 20);
            bumpCtx.lineTo(x + 26, 64);
            bumpCtx.lineTo(x, 108);
            bumpCtx.lineTo(x - 26, 64);
            bumpCtx.closePath();
            bumpCtx.stroke();
        }

        const bumpMap = new THREE.CanvasTexture(bumpCanvas);
        bumpMap.wrapS = THREE.RepeatWrapping;
        bumpMap.wrapT = THREE.RepeatWrapping;
        bumpMap.repeat.set(2.2, 1);

        return { colorMap, bumpMap };
    };

    

    const room2Group = new THREE.Group();
    room2Group.position.set(0, 0, 0);
    scene.add(room2Group);

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 10),
        new THREE.MeshStandardMaterial({
            color: 0xb3925d,
            roughness: 0.93,
            metalness: 0.05,
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -13);
    room2Group.add(floor);

    const backWall = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 6.2),
        new THREE.MeshStandardMaterial({
            color: 0xd7bf8b,
            roughness: 0.95,
            metalness: 0.02,
        })
    );
    backWall.position.set(0, 3.1, -16.9);
    room2Group.add(backWall);

    const frieze = new THREE.Mesh(
        new THREE.PlaneGeometry(10.5, 0.8),
        new THREE.MeshStandardMaterial({
            map: createBandTexture(),
            roughness: 0.82,
            metalness: 0.15,
        })
    );
    frieze.position.set(0, 5.5, -16.85);
    room2Group.add(frieze);

    const makeColumn = (x) => {
        const column = new THREE.Group();

        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(0.55, 0.55, 0.35, 18),
            new THREE.MeshStandardMaterial({ color: 0x9f8250, roughness: 0.86 })
        );
        base.position.y = 0.2;

        const shaft = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.35, 3.4, 18),
            new THREE.MeshStandardMaterial({ color: 0xc7a56b, roughness: 0.82 })
        );
        shaft.position.y = 2.0;

        const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.6, 0.55, 0.35, 18),
            new THREE.MeshStandardMaterial({ color: 0x8f5f2f, roughness: 0.8 })
        );
        cap.position.y = 3.9;

        column.add(base, shaft, cap);
        column.position.set(x, 0, -15.8);
        room2Group.add(column);
    };

    makeColumn(-4.2);
    makeColumn(4.2);

    const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.9, 2.2, 1.1, 26),
        new THREE.MeshStandardMaterial({
            color: 0xa27b44,
            roughness: 0.84,
            metalness: 0.1,
        })
    );
    pedestal.position.set(0, 0.55, -13);
    room2Group.add(pedestal);

    const ringTextureSet = createRingTextureSet();

    const ringMaterials = [
        new THREE.MeshStandardMaterial({
            color: 0xd6c38f,
            map: ringTextureSet.colorMap,
            bumpMap: ringTextureSet.bumpMap,
            bumpScale: 0.06,
            emissive: 0x8f5f2f,
            emissiveIntensity: 0.18,
            roughness: 0.55,
            metalness: 0.35,
        }),
        new THREE.MeshStandardMaterial({
            color: 0xcda45b,
            map: ringTextureSet.colorMap,
            bumpMap: ringTextureSet.bumpMap,
            bumpScale: 0.065,
            emissive: 0x6d4a1f,
            emissiveIntensity: 0.16,
            roughness: 0.5,
            metalness: 0.4,
        }),
        new THREE.MeshStandardMaterial({
            color: 0xb78946,
            map: ringTextureSet.colorMap,
            bumpMap: ringTextureSet.bumpMap,
            bumpScale: 0.07,
            emissive: 0x5a3c1a,
            emissiveIntensity: 0.14,
            roughness: 0.5,
            metalness: 0.42,
        }),
    ];

    const anchor = new THREE.Mesh(
        new THREE.TorusGeometry(0.12, 0.045, 10, 24),
        new THREE.MeshStandardMaterial({
            color: 0x5eb4c5,
            emissive: 0x3f99ab,
            emissiveIntensity: 0.55,
            roughness: 0.45,
            metalness: 0.32,
        })
    );
    anchor.position.set(0, 2, -13);
    room2Group.add(anchor);

    const targetLine = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.035, 0.035),
        new THREE.MeshStandardMaterial({
            color: 0x4a6a90,
            emissive: 0x2f4f76,
            emissiveIntensity: 0.35,
            roughness: 0.35,
            metalness: 0.22,
        })
    );
    targetLine.position.set(1.02, 2, -12.95);
    room2Group.add(targetLine);

    const targetTip = new THREE.Mesh(
        new THREE.ConeGeometry(0.09, 0.22, 12),
        new THREE.MeshStandardMaterial({
            color: 0x5eb4c5,
            emissive: 0x3f99ab,
            emissiveIntensity: 0.75,
            roughness: 0.3,
            metalness: 0.2,
        })
    );
    targetTip.rotation.z = -Math.PI / 2;
    targetTip.position.set(2.08, 2, -12.95);
    room2Group.add(targetTip);

    const mechanismLightTarget = new THREE.Object3D();
    mechanismLightTarget.position.set(0, 1.9, -13);
    room2Group.add(mechanismLightTarget);

    const projectorLeft = new THREE.DirectionalLight(0xfff0cf, 0.95);
    projectorLeft.position.set(-4.7, 4.8, -10.2);
    projectorLeft.target = mechanismLightTarget;
    room2Group.add(projectorLeft);

    const projectorRight = new THREE.DirectionalLight(0xffe4bf, 0.88);
    projectorRight.position.set(4.7, 4.6, -10.4);
    projectorRight.target = mechanismLightTarget;
    room2Group.add(projectorRight);

    const glyphRidges = [];

    for (let i = 0; i < ringCount; i++) {
        const radius = (i + 1) * 0.5;
        const geometry = new THREE.TorusGeometry(radius, 0.18, 18, 80);
        const ring = new THREE.Mesh(geometry, ringMaterials[i]);

        const glyph = new THREE.Mesh(
            new THREE.TorusGeometry(radius, 0.03, 10, 80),
            new THREE.MeshStandardMaterial({
                color: 0x1f2f47,
                emissive: 0x1f2f47,
                emissiveIntensity: 0.2,
                roughness: 0.4,
                metalness: 0.15,
            })
        );
        ring.add(glyph);
        glyphRidges.push(glyph);

        const markerMaterial = new THREE.MeshStandardMaterial({
            color: 0x5eb4c5,
            emissive: 0x3f99ab,
            emissiveIntensity: 0.8,
            roughness: 0.35,
            metalness: 0.2,
        });

        const markerNeedle = new THREE.Mesh(
            new THREE.BoxGeometry(0.2, 0.05, 0.04),
            markerMaterial
        );
        markerNeedle.position.set(radius + 0.12, 0, 0.05);

        ring.add(markerNeedle);
        ringMarkers.push({ markerNeedle, markerMaterial });

        ring.rotation.z = Math.random() * Math.PI * 2;
        ring.position.set(0, 2, -13);

        ring.userData = { isRing: true, id: i };
        rings.push(ring);
        room2Group.add(ring);
    }

    const haze = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 8),
        new THREE.MeshStandardMaterial({
            color: 0xe7d8b7,
            transparent: true,
            opacity: 0.07,
            roughness: 1,
            metalness: 0,
            depthWrite: false,
        })
    );
    haze.rotation.x = -Math.PI / 2;
    haze.position.set(0, 0.08, -13);
    room2Group.add(haze);

    gsap.to(haze.material, {
        opacity: 0.11,
        duration: 2.8,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
    });

    rings.forEach((ring, index) => {
        gsap.to(ring.position, {
            y: 2.02 + index * 0.01,
            duration: 1.8 + index * 0.2,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
        });
    });

    glyphRidges.forEach((glyph, index) => {
        gsap.to(glyph.material, {
            emissiveIntensity: 0.42,
            duration: 1.2 + index * 0.2,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
        });
    });

    gsap.to(projectorLeft, {
        intensity: 1.08,
        duration: 1.7,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
    });

    gsap.to(projectorRight, {
        intensity: 1,
        duration: 1.95,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
    });

    const updateRingVisualState = () => {
        rings.forEach((ring, index) => {
            const normalizedAngle = Math.abs(ring.rotation.z % (Math.PI * 2));
            const isAligned = normalizedAngle < 0.2 || normalizedAngle > (Math.PI * 2 - 0.2);
            const isLocked = alignedRings.has(index);

            // Locked rings have higher emissive intensity to show they're fixed
            if (isLocked) {
                ring.material.emissiveIntensity = 0.45;
            } else {
                ring.material.emissiveIntensity = isAligned ? 0.35 : 0.18;
            }

            const markerState = ringMarkers[index];
            if (!markerState) return;

            // Locked rings show a different color (brighter green with white)
            if (isLocked) {
                markerState.markerMaterial.color.set(0x88ff99);
                markerState.markerMaterial.emissive.set(0x55dd66);
                markerState.markerMaterial.emissiveIntensity = 1.2;
            } else {
                markerState.markerMaterial.color.set(isAligned ? 0x66d38b : 0x5eb4c5);
                markerState.markerMaterial.emissive.set(isAligned ? 0x2d9f59 : 0x3f99ab);
                markerState.markerMaterial.emissiveIntensity = isAligned ? 1.05 : 0.8;
            }
        });
    };

    updateRingVisualState();

    const checkAlignment = () => {
        updateRingVisualState();

        const isAligned = rings.every((ring, index) => {
            const angle = Math.abs(ring.rotation.z % (Math.PI * 2));
            const ringIsAligned = angle < 0.2 || angle > (Math.PI * 2 - 0.2);
            
            // If ring is newly aligned, lock it and play sound
            if (ringIsAligned && !alignedRings.has(index)) {
                alignedRings.add(index);
                playClickSound();
            }
            
            return ringIsAligned;
        });

        if (isAligned) {
            console.log("Mécanisme activé !");

            gsap.to(anchor.material, {
                emissiveIntensity: 1.15,
                duration: 0.35,
                yoyo: true,
                repeat: 1,
            });

            onWin();
        }
    };

    const isRingLocked = (ringIndex) => {
        return alignedRings.has(ringIndex);
    };

    return { group: room2Group, rings, checkAlignment, isRingLocked };
};