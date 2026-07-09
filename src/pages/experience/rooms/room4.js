import * as THREE from 'three';
import gsap from 'gsap';

export const createRoom4 = (scene, camera, onWin, onProgress = () => { }, t = (key) => key) => {
	const room4Group = new THREE.Group();
	room4Group.position.set(0, 0, -34);
	scene.add(room4Group);

	const createSandTexture = () => {
		const canvas = document.createElement('canvas');
		canvas.width = 1024;
		canvas.height = 1024;
		const ctx = canvas.getContext('2d');

		const baseGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
		baseGradient.addColorStop(0, '#cda55f');
		baseGradient.addColorStop(0.45, '#b98f4d');
		baseGradient.addColorStop(1, '#9c7440');
		ctx.fillStyle = baseGradient;
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		for (let i = 0; i < 6200; i += 1) {
			const alpha = 0.03 + Math.random() * 0.08;
			ctx.fillStyle = Math.random() > 0.5
				? `rgba(248, 220, 160, ${alpha})`
				: `rgba(116, 82, 42, ${alpha * 0.85})`;
			const size = 1 + Math.random() * 2.2;
			ctx.beginPath();
			ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, size, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.strokeStyle = 'rgba(78, 56, 29, 0.24)';
		ctx.lineWidth = 2;
		for (let i = 0; i < 80; i += 1) {
			const y = 20 + i * 13;
			ctx.beginPath();
			ctx.moveTo(0, y);
			for (let x = 0; x <= canvas.width; x += 32) {
				const waveY = y + Math.sin((x + i * 14) * 0.032) * (1.5 + (i % 3));
				ctx.lineTo(x, waveY);
			}
			ctx.stroke();
		}

		const texture = new THREE.CanvasTexture(canvas);
		texture.wrapS = THREE.RepeatWrapping;
		texture.wrapT = THREE.RepeatWrapping;
		texture.repeat.set(3.4, 2.8);
		texture.colorSpace = THREE.SRGBColorSpace;
		return texture;
	};

	const createSandBumpTexture = () => {
		const canvas = document.createElement('canvas');
		canvas.width = 1024;
		canvas.height = 1024;
		const ctx = canvas.getContext('2d');

		ctx.fillStyle = '#7f7f7f';
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		for (let i = 0; i < 7600; i += 1) {
			const shade = Math.floor(92 + Math.random() * 84);
			ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
			const size = 0.8 + Math.random() * 2;
			ctx.beginPath();
			ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, size, 0, Math.PI * 2);
			ctx.fill();
		}

		ctx.strokeStyle = 'rgba(170, 170, 170, 0.32)';
		ctx.lineWidth = 1.4;
		for (let i = 0; i < 120; i += 1) {
			const y = i * 9;
			ctx.beginPath();
			ctx.moveTo(0, y);
			for (let x = 0; x <= canvas.width; x += 24) {
				ctx.lineTo(x, y + Math.sin((x + i * 12) * 0.05) * 1.6);
			}
			ctx.stroke();
		}

		const texture = new THREE.CanvasTexture(canvas);
		texture.wrapS = THREE.RepeatWrapping;
		texture.wrapT = THREE.RepeatWrapping;
		texture.repeat.set(3.4, 2.8);
		return texture;
	};

	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(14, 11),
		new THREE.MeshStandardMaterial({
			map: createSandTexture(),
			bumpMap: createSandBumpTexture(),
			bumpScale: 0.2,
			roughness: 0.95,
			metalness: 0.03,
		})
	);
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	room4Group.add(floor);

	const leftWall = new THREE.Mesh(
		new THREE.PlaneGeometry(11, 6.2),
		new THREE.MeshStandardMaterial({ color: 0x6a3a31, roughness: 0.9, metalness: 0.02 })
	);
	leftWall.rotation.y = Math.PI / 2;
	leftWall.position.set(-5.5, 3.1, -2.2);
	room4Group.add(leftWall);

	const rightWall = leftWall.clone();
	rightWall.rotation.y = -Math.PI / 2;
	rightWall.position.x = 5.5;
	room4Group.add(rightWall);

	const backWall = new THREE.Mesh(
		new THREE.PlaneGeometry(11, 6.2),
		new THREE.MeshStandardMaterial({ color: 0x6a3a31, roughness: 0.9, metalness: 0.02 })
	);
	backWall.position.set(0, 3.1, -5.4);
	room4Group.add(backWall);

	const createBaseTexture = () => {
		const canvas = document.createElement('canvas');
		canvas.width = 1024;
		canvas.height = 512;
		const ctx = canvas.getContext('2d');

		ctx.fillStyle = '#5f3a2f';
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		for (let i = 0; i < 140; i++) {
			const alpha = 0.04 + Math.random() * 0.06;
			ctx.fillStyle = `rgba(255, 230, 190, ${alpha})`;
			ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 8 + Math.random() * 24, 2 + Math.random() * 10);
		}

		ctx.strokeStyle = 'rgba(35, 20, 16, 0.45)';
		ctx.lineWidth = 3;
		for (let i = 0; i < 18; i++) {
			const y = 28 + i * 26;
			ctx.beginPath();
			ctx.moveTo(20, y);
			ctx.lineTo(1000, y + (Math.random() * 8 - 4));
			ctx.stroke();
		}

		return new THREE.CanvasTexture(canvas);
	};

	const createHiddenTexture = () => {
		const canvas = document.createElement('canvas');
		canvas.width = 1024;
		canvas.height = 512;
		const ctx = canvas.getContext('2d');

		ctx.clearRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = 'rgba(170, 80, 255, 0.08)';
		ctx.fillRect(0, 0, canvas.width, canvas.height);

		ctx.fillStyle = '#e8a8ff';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.font = 'bold 86px Arial';
		ctx.fillText(t('experience.game.room4.wallThanks'), canvas.width / 2, canvas.height / 2 - 38);

		ctx.font = 'bold 58px Arial';
		ctx.fillStyle = '#c67cff';
		ctx.fillText(t('experience.game.room4.wallText'), canvas.width / 2, canvas.height / 2 + 52);

		return new THREE.CanvasTexture(canvas);
	};

	const plaqueBase = new THREE.Mesh(
		new THREE.PlaneGeometry(8.8, 3.7),
		new THREE.MeshStandardMaterial({
			map: createBaseTexture(),
			roughness: 0.9,
			metalness: 0.03,
		})
	);
	plaqueBase.position.set(0, 2.8, -5.2);
	room4Group.add(plaqueBase);

	const plaqueHidden = new THREE.Mesh(
		new THREE.PlaneGeometry(8.82, 3.72),
		new THREE.MeshStandardMaterial({
			map: createHiddenTexture(),
			transparent: true,
			opacity: 0,
			emissive: 0x8a3cff,
			emissiveIntensity: 0.45,
			depthWrite: false,
			blending: THREE.AdditiveBlending,
		})
	);
	plaqueHidden.position.set(0, 2.8, -5.16);
	room4Group.add(plaqueHidden);

	const uvLight = new THREE.SpotLight(0xaa00ff, 0, 15, Math.PI / 7, 0.35, 1.2);
	uvLight.position.copy(camera.position);
	scene.add(uvLight);

	const uvTarget = new THREE.Object3D();
	scene.add(uvTarget);
	uvLight.target = uvTarget;

	const uvGlow = new THREE.Mesh(
		new THREE.CircleGeometry(0.26, 24),
		new THREE.MeshBasicMaterial({
			color: 0xbb55ff,
			transparent: true,
			opacity: 0,
			blending: THREE.AdditiveBlending,
			depthWrite: false,
		})
	);
	uvGlow.position.set(0, 2.8, -5.12);
	room4Group.add(uvGlow);

	const revealZones = [
		{ x: -0.58, y: 0.24, radius: 0.56, progress: 0 },
		{ x: 0, y: -0.16, radius: 0.62, progress: 0 },
		{ x: 0.54, y: 0.28, radius: 0.56, progress: 0 },
	];
	const zoneCount = revealZones.length;
	const zoneActivationThreshold = 0.72;
	const announcedZones = new Set();
	const localHitSmoothing = 0.22;
	const zoneGainMultiplier = 0.82;
	const edgeGainMultiplier = 0.18;
	const revealSolveThreshold = 0.985;
	const hintCooldownMs = 420;

	let uvActive = false;
	let revealProgress = 0;
	let lastPercent = -1;
	let lastHeatHint = '';
	let lastHintTimestamp = 0;
	let solved = false;

	const centerRaycaster = new THREE.Raycaster();
	const centerNdc = new THREE.Vector2(0, 0);
	const viewDir = new THREE.Vector3();
	const uvTargetOffset = new THREE.Vector3();
	const localHitVector = new THREE.Vector3();
	const smoothedLocalHit = new THREE.Vector2();
	const targetLocalHit = new THREE.Vector2();
	let hasSmoothedHit = false;

	const toggleUvLamp = () => {
		uvActive = !uvActive;

		gsap.to(uvLight, {
			intensity: uvActive ? 5.5 : 0,
			duration: 0.25,
			ease: 'power2.out',
		});

		onProgress({
			status: 'uv',
			uvActive,
			reveal: revealProgress,
			message: uvActive ? t('experience.game.room4.uvOn') : t('experience.game.room4.uvOff'),
		});
	};

	const update = (deltaSeconds) => {
		camera.getWorldDirection(viewDir);

		uvLight.position.copy(camera.position);
		uvTargetOffset.copy(viewDir).multiplyScalar(8);
		uvTarget.position.copy(camera.position).add(uvTargetOffset);

		if (!uvActive || solved) {
			uvGlow.material.opacity = 0;
			plaqueHidden.material.opacity = Math.max(plaqueHidden.material.opacity - deltaSeconds * 0.6, revealProgress * 0.9);
			return;
		}

		centerRaycaster.setFromCamera(centerNdc, camera);
		const intersects = centerRaycaster.intersectObject(plaqueHidden);

		if (intersects.length > 0) {
			const hit = intersects[0].point;
			uvGlow.position.copy(hit);
			uvGlow.position.z += 0.03;
			uvGlow.material.opacity = 0.55;

			localHitVector.copy(hit);
			plaqueHidden.worldToLocal(localHitVector);

			if (!hasSmoothedHit) {
				smoothedLocalHit.set(localHitVector.x, localHitVector.y);
				hasSmoothedHit = true;
			} else {
				targetLocalHit.set(localHitVector.x, localHitVector.y);
				smoothedLocalHit.lerp(targetLocalHit, localHitSmoothing);
			}

			let nearestZone = null;
			let nearestDistance = Number.POSITIVE_INFINITY;
			revealZones.forEach((zone, index) => {
				const dx = smoothedLocalHit.x - zone.x;
				const dy = smoothedLocalHit.y - zone.y;
				const distance = Math.sqrt(dx * dx + dy * dy);
				if (distance < nearestDistance) {
					nearestDistance = distance;
					nearestZone = zone;
				}

				if (zone.progress >= 1) {
					return;
				}

				if (distance <= zone.radius) {
					const centerFactor = 1 - distance / zone.radius;
					const gain = (centerFactor * zoneGainMultiplier + edgeGainMultiplier) * deltaSeconds;
					zone.progress = Math.min(1, zone.progress + gain);

					if (zone.progress >= zoneActivationThreshold && !announcedZones.has(index)) {
						announcedZones.add(index);
						onProgress({
							status: 'zone',
							reveal: revealProgress,
							message: `Trace UV ${announcedZones.size}/${zoneCount} révélée.`,
						});
					}
				} else if (distance <= zone.radius * 1.18 && zone.progress < zoneActivationThreshold) {
					zone.progress = Math.max(0, zone.progress - deltaSeconds * 0.03);
				}
			});

			const heatHint =
				nearestZone && nearestDistance <= nearestZone.radius * 0.45
					? 'hot'
					: nearestZone && nearestDistance <= nearestZone.radius * 0.9
						? 'warm'
						: 'cold';

			const now = performance.now();
			if (heatHint !== lastHeatHint && now - lastHintTimestamp > hintCooldownMs) {
				lastHeatHint = heatHint;
				lastHintTimestamp = now;
				onProgress({
					status: 'hint',
					reveal: revealProgress,
					message:
						heatHint === 'hot'
							? t('experience.game.room4.hintClose')
							: heatHint === 'warm'
								? t('experience.game.room4.hintWarm')
								: t('experience.game.room4.hintCold'),
				});
			}

			const zoneTotal = revealZones.reduce((sum, zone) => sum + zone.progress, 0);
			revealProgress = Math.min(1, zoneTotal / zoneCount);
			plaqueHidden.material.opacity = Math.max(plaqueHidden.material.opacity, revealProgress);

			const percent = Math.floor(revealProgress * 100);
			if (percent !== lastPercent && percent % 4 === 0) {
				lastPercent = percent;
				onProgress({
					status: 'progress',
					reveal: revealProgress,
					message:
						announcedZones.size < zoneCount
							? `Message révélé à ${percent}% • Cherche encore ${zoneCount - announcedZones.size} trace(s) UV.`
							: `Message révélé à ${percent}%`,
				});
			}

			if (!solved && revealProgress >= revealSolveThreshold) {
				solved = true;
				revealProgress = 1;

				gsap.to(plaqueHidden.material, {
					opacity: 1,
					duration: 0.35,
					ease: 'power2.out',
				});

				onProgress({
					status: 'completed',
					reveal: 1,
					message: t('experience.game.room4.revealed'),
				});
				onWin();
			}
			return;
		}

		uvGlow.material.opacity = Math.max(uvGlow.material.opacity - deltaSeconds * 1.2, 0);
		plaqueHidden.material.opacity = Math.max(plaqueHidden.material.opacity - deltaSeconds * 0.25, revealProgress * 0.85);
	};
	// =========================
	// UI HUD (touches affichées)
	// =========================
	const createRoom4HUD = () => {
		const hud = document.createElement('div');
		hud.className = 'room4-key-hud';

		hud.innerHTML = `
		<div class="room4-key-hud-content">
			<h4>Commandes UV</h4>
			<ul>
				<li>Activer lampe <b>F</b></li>
				<li>Observer <b>Souris</b></li>
				<li>Se déplacer <b>ZQSD</b></li>
			</ul>
		</div>
	`;

		const container = document.getElementById('game-canvas-container');
		if (container) container.appendChild(hud);
	};

	createRoom4HUD();

	return { group: room4Group, toggleUvLamp, update };
};
