import * as THREE from 'three';
import gsap from 'gsap';

export const creatRoom1 = (scene, onWin, onProgress = () => { }, t = (key) => key) => {
    const symbols = [];
    const hieroglyphLogic = [
        { id: 0, labelKey: 'experience.game.room1.symbols.sun', order: 1 },
        { id: 2, labelKey: 'experience.game.room1.symbols.pyramid', order: 2 },
        { id: 1, labelKey: 'experience.game.room1.symbols.sceptre', order: 3 },
        { id: 3, labelKey: 'experience.game.room1.symbols.temple', order: 4 },
    ];
    const correctSequence = hieroglyphLogic
        .slice()
        .sort((left, right) => left.order - right.order)
        .map((entry) => entry.id);
    const labelById = hieroglyphLogic.reduce((accumulator, entry) => {
        accumulator[entry.id] = t(entry.labelKey);
        return accumulator;
    }, {});
    let playerInput = [];
    let isSolved = false;

    const createMotifTexture = (variant = 0) => {
        const canvas = document.createElement('canvas');
        canvas.width = 256;
        canvas.height = 256;
        const ctx = canvas.getContext('2d');

        const palette = {
            bg: '#e7d29c',
            deep: '#1f2f47',
            accent: '#8f5f2f',
            gold: '#c79a45',
            ink: '#2f2418',
        };

        ctx.fillStyle = palette.bg;
        ctx.fillRect(0, 0, 256, 256);

        ctx.fillStyle = palette.accent;
        for (let i = 0; i < 8; i++) {
            const y = i * 32;
            ctx.fillRect(0, y, 256, 2);
        }

        ctx.strokeStyle = palette.ink;
        ctx.lineWidth = 8;
        ctx.strokeRect(18, 18, 220, 220);

        ctx.strokeStyle = palette.deep;
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';

        if (variant === 0) { // Soleil
            ctx.beginPath();
            ctx.moveTo(128, 55);
            ctx.bezierCurveTo(160, 55, 190, 88, 190, 128);
            ctx.bezierCurveTo(190, 168, 160, 198, 128, 198);
            ctx.bezierCurveTo(96, 198, 66, 168, 66, 128);
            ctx.bezierCurveTo(66, 88, 96, 55, 128, 55);
            ctx.stroke();

            ctx.fillStyle = palette.gold;
            ctx.beginPath();
            ctx.arc(128, 128, 22, 0, Math.PI * 2);
            ctx.fill();
        } else if (variant === 1) { // Sceptre
            ctx.beginPath();
            ctx.moveTo(128, 48);
            ctx.lineTo(128, 200);
            ctx.moveTo(85, 84);
            ctx.lineTo(171, 84);
            ctx.moveTo(92, 150);
            ctx.bezierCurveTo(118, 186, 138, 186, 164, 150);
            ctx.stroke();
        } else if (variant === 2) { // Pyramide
            ctx.beginPath();
            ctx.moveTo(60, 168);
            ctx.lineTo(128, 62);
            ctx.lineTo(196, 168);
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = 'rgba(199, 154, 69, 0.45)';
            ctx.fill();
        } else { // Temple
            ctx.beginPath();
            ctx.moveTo(58, 184);
            ctx.lineTo(196, 184);
            ctx.moveTo(70, 184);
            ctx.lineTo(70, 102);
            ctx.lineTo(186, 102);
            ctx.lineTo(186, 184);
            ctx.moveTo(98, 102);
            ctx.lineTo(98, 70);
            ctx.lineTo(158, 70);
            ctx.lineTo(158, 102);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        return texture;
    };

    const createFriezeTexture = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        // Fond doré de la frise
        ctx.fillStyle = '#c79a45';
        ctx.fillRect(0, 0, 512, 128);

        ctx.strokeStyle = '#4a331a'; // Couleur d'encre sombre (marron/noir)
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Fonction utilitaire pour dessiner dans des blocs de 128px
        const drawSymbol = (index, drawFn) => {
            ctx.save();
            ctx.translate(index * 128, 0);
            drawFn();
            ctx.restore();
        };

        // 1. Le Soleil (Ordre 1)
        drawSymbol(0, () => {
            ctx.beginPath();
            ctx.arc(64, 64, 20, 0, Math.PI * 2);
            ctx.stroke();
            for(let i = 0; i < 8; i++) {
                const angle = (i * Math.PI) / 4;
                ctx.moveTo(64 + Math.cos(angle) * 30, 64 + Math.sin(angle) * 30);
                ctx.lineTo(64 + Math.cos(angle) * 44, 64 + Math.sin(angle) * 44);
            }
            ctx.stroke();
        });

        // 2. La Pyramide (Ordre 2)
        drawSymbol(1, () => {
            ctx.beginPath();
            ctx.moveTo(64, 30);
            ctx.lineTo(24, 98);
            ctx.lineTo(104, 98);
            ctx.closePath();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(44, 64);
            ctx.lineTo(84, 64);
            ctx.stroke();
        });

        // 3. Le Sceptre (Ordre 3)
        drawSymbol(2, () => {
            ctx.beginPath();
            ctx.moveTo(64, 98);
            ctx.lineTo(64, 34);
            ctx.bezierCurveTo(84, 20, 84, 46, 74, 46);
            ctx.stroke();
        });

        // 4. Le Temple (Ordre 4)
        drawSymbol(3, () => {
            ctx.beginPath();
            ctx.moveTo(24, 98); ctx.lineTo(104, 98);
            ctx.moveTo(34, 98); ctx.lineTo(34, 48);
            ctx.moveTo(94, 98); ctx.lineTo(94, 48);
            ctx.moveTo(20, 48); ctx.lineTo(108, 48);
            ctx.moveTo(24, 34); ctx.lineTo(104, 34);
            ctx.lineTo(108, 48);
            ctx.moveTo(20, 48); ctx.lineTo(24, 34);
            ctx.stroke();
        });

        // Bordure de la frise
        ctx.strokeStyle = '#2f2418';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, 508, 124);

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 1); 
        texture.colorSpace = THREE.SRGBColorSpace;
        return texture;
    };

    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(18, 16),
        new THREE.MeshStandardMaterial({
            color: 0xb3925d,
            roughness: 0.92,
            metalness: 0.05,
        })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -3.8);
    scene.add(floor);

    const haze = new THREE.Mesh(
        new THREE.PlaneGeometry(16, 11),
        new THREE.MeshStandardMaterial({
            color: 0xe7d8b7,
            transparent: true,
            opacity: 0.08,
            roughness: 1,
            metalness: 0,
            depthWrite: false,
        })
    );
    haze.rotation.x = -Math.PI / 2;
    haze.position.set(0, 0.06, -3.9);
    scene.add(haze);

    const backWall = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 7),
        new THREE.MeshStandardMaterial({
            color: 0xd7bf8b,
            roughness: 0.95,
            metalness: 0.02,
        })
    );
    backWall.position.set(0, 3.2, -6.3);
    scene.add(backWall);

    const friezeBand = new THREE.Mesh(
        new THREE.PlaneGeometry(12, 0.9),
        new THREE.MeshStandardMaterial({
            map: createFriezeTexture(),
            roughness: 0.85,
            metalness: 0.15,
            emissive: 0xc79a45, // Couleur de l'aura lumineuse
            emissiveIntensity: 0.05 // Intensité de base faible
        })
    );
    friezeBand.position.set(0, 5.7, -6.25);
    scene.add(friezeBand);

    const torchLights = [];
    const torchFlames = [];

    const createTorch = (x) => {
        const holder = new THREE.Mesh(
            new THREE.CylinderGeometry(0.06, 0.08, 0.6, 10),
            new THREE.MeshStandardMaterial({ color: 0x6a4f31, roughness: 0.75, metalness: 0.18 })
        );
        holder.position.set(x, 2.15, -5.95);
        holder.rotation.z = x < 0 ? 0.28 : -0.28;
        scene.add(holder);

        const flame = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 12, 12),
            new THREE.MeshStandardMaterial({
                color: 0xffa640,
                emissive: 0xff8a1c,
                emissiveIntensity: 1.2,
                roughness: 0.3,
                metalness: 0,
                transparent: true,
                opacity: 0.9,
            })
        );
        flame.position.set(x, 2.45, -5.92);
        scene.add(flame);

        const light = new THREE.PointLight(0xffb35a, 1.2, 4.5, 2);
        light.position.set(x, 2.55, -5.65);
        scene.add(light);

        torchFlames.push(flame);
        torchLights.push(light);
    };

    createTorch(-3.7);
    createTorch(3.7);

    const makeObelisk = (x) => {
        const group = new THREE.Group();

        const base = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.5, 0.9),
            new THREE.MeshStandardMaterial({ color: 0x9f8250, roughness: 0.85 })
        );
        base.position.y = 0.25;

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, 2.8, 0.55),
            new THREE.MeshStandardMaterial({ color: 0xc7a56b, roughness: 0.82 })
        );
        body.position.y = 1.9;

        const tip = new THREE.Mesh(
            new THREE.ConeGeometry(0.42, 0.6, 4),
            new THREE.MeshStandardMaterial({ color: 0x8f5f2f, roughness: 0.8 })
        );
        tip.position.y = 3.55;
        tip.rotation.y = Math.PI / 4;

        group.add(base, body, tip);
        group.position.set(x, 0, -5.7);
        scene.add(group);
    };

    makeObelisk(-4.6);
    makeObelisk(4.6);

    const geometry = new THREE.PlaneGeometry(1, 1);

    for (let i = 0; i < 4; i++) {
        const material = new THREE.MeshStandardMaterial({
            color: 0xf3dfb0,
            emissive: 0x8f5f2f,
            emissiveIntensity: 0,
            map: createMotifTexture(i),
            roughness: 0.76,
            metalness: 0.2,
        });

        const symbol = new THREE.Mesh(geometry, material);
        symbol.position.set(i * 1.5 - 2.25, 1.6, -5.25);
        symbol.userData = { id: i, label: labelById[i] };

        symbols.push(symbol);
        scene.add(symbol);
    }

    const doorGroup = new THREE.Group();
    const doorGeometry = new THREE.BoxGeometry(3, 5, 0.5);
    const doorMaterial = new THREE.MeshStandardMaterial({
        color: 0x5d4631,
        roughness: 0.78,
        metalness: 0.1,
        emissive: 0x1c2230,
        emissiveIntensity: 0.2,
    });

    const leftDoor = new THREE.Mesh(doorGeometry, doorMaterial);
    leftDoor.position.x = -1.5;

    const rightDoor = new THREE.Mesh(doorGeometry, doorMaterial);
    rightDoor.position.x = 1.5;

    doorGroup.add(leftDoor, rightDoor);
    doorGroup.position.set(0, 2.5, -6);
    scene.add(doorGroup);

    const lintel = new THREE.Mesh(
        new THREE.BoxGeometry(6.8, 0.45, 0.55),
        new THREE.MeshStandardMaterial({ color: 0x9b7a46, roughness: 0.8, metalness: 0.12 })
    );
    lintel.position.set(0, 5.05, -6);
    scene.add(lintel);

    const eyeGem = new THREE.Mesh(
        new THREE.CircleGeometry(0.28, 32),
        new THREE.MeshStandardMaterial({
            color: 0x5eb4c5,
            emissive: 0x3f99ab,
            emissiveIntensity: 0.45,
            roughness: 0.45,
            metalness: 0.3,
        })
    );
    eyeGem.position.set(0, 4.3, -5.72);
    scene.add(eyeGem);

    const checkSequence = (clickedObject) => {
        if (isSolved) return;

        const id = clickedObject.userData.id;
        playerInput.push(id);

        gsap.to(clickedObject.material, {
            emissiveIntensity: 2,
            duration: 0.2,
            yoyo: true,
            repeat: 1,
        });

        const currentIndex = playerInput.length - 1;

        if (playerInput[currentIndex] !== correctSequence[currentIndex]) {
            playerInput = [];
            console.log("Les portes du tombeau risquent de se refermer, recommencez !");
            onProgress({
                type: 'error',
                found: 0,
                total: correctSequence.length,
                message: t('experience.game.room1.wrongOrder'),
            });

            symbols.forEach(s => {
                gsap.to(s.material.color, {
                    r: 0.88,
                    g: 0.35,
                    b: 0.24,
                    duration: 0.2,
                    yoyo: true,
                    repeat: 1,
                    onComplete: () => s.material.color.set(0xf3dfb0),
                });
            });
            return;
        }

        onProgress({
            type: 'progress',
            found: playerInput.length,
            total: correctSequence.length,
            message: t('experience.game.room1.symbolValid', {
                label: clickedObject.userData.label,
                found: playerInput.length,
                total: correctSequence.length,
            }),
        });

        if (playerInput.length === correctSequence.length) {
            isSolved = true;
            console.log("Séquence correcte ! Foncez vers la prochaine salle pour survivre.");
            gsap.to(eyeGem.material, {
                emissiveIntensity: 1.1,
                duration: 0.35,
                yoyo: true,
                repeat: 1,
            });
            onProgress({
                type: 'success',
                found: correctSequence.length,
                total: correctSequence.length,
                message: t('experience.game.room1.solved'),
            });
            onWin();
        }
    };

    // --- ANIMATIONS D'AMBIANCE ---

    // Animation pour attirer l'attention sur la frise au chargement
    gsap.to(friezeBand.material, {
        emissiveIntensity: 0.65,
        duration: 1.2,
        yoyo: true,
        repeat: 3, // Clignote 3 fois (aller-retour)
        ease: 'power1.inOut',
        onComplete: () => {
            gsap.to(friezeBand.material, { emissiveIntensity: 0.05, duration: 1 });
        }
    });

    gsap.to(haze.material, {
        opacity: 0.12,
        duration: 2.6,
        yoyo: true,
        repeat: -1,
        ease: 'sine.inOut',
    });

    torchFlames.forEach((flame, index) => {
        gsap.to(flame.scale, {
            x: 1.06,
            y: 1.24,
            z: 1.06,
            duration: 0.24 + index * 0.04,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
        });

        gsap.to(flame.material, {
            emissiveIntensity: 1.55,
            duration: 0.34 + index * 0.04,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
        });
    });

    torchLights.forEach((light, index) => {
        gsap.to(light, {
            intensity: 1.45,
            duration: 0.38 + index * 0.04,
            yoyo: true,
            repeat: -1,
            ease: 'sine.inOut',
        });
    });

    return { symbols, checkSequence, doorGroup, leftDoor, rightDoor };
};