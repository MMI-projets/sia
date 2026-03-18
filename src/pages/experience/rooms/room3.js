import * as THREE from 'three';
import gsap from 'gsap';

export const createRoom3 = (scene, onWin, onProgress = () => { }) => {
	const room3Group = new THREE.Group();
	room3Group.position.set(0, 0, -22);
	scene.add(room3Group);

	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(14, 10),
		new THREE.MeshStandardMaterial({
			color: 0x8f7d5a,
			roughness: 0.92,
			metalness: 0.04,
		})
	);
	floor.rotation.x = -Math.PI / 2;
	room3Group.add(floor);

	const backWall = new THREE.Mesh(
		new THREE.PlaneGeometry(12, 6.5),
		new THREE.MeshStandardMaterial({
			color: 0xc8b186,
			roughness: 0.95,
			metalness: 0.02,
		})
	);
	backWall.position.set(0, 3.25, -3.8);
	room3Group.add(backWall);

	const torchFlames = [];
	const torchLights = [];

	const createTorch = (x) => {
		const holder = new THREE.Mesh(
			new THREE.CylinderGeometry(0.06, 0.08, 0.58, 10),
			new THREE.MeshStandardMaterial({ color: 0x6a4f31, roughness: 0.76, metalness: 0.16 })
		);
		holder.position.set(x, 2.2, -3.56);
		holder.rotation.z = x < 0 ? 0.25 : -0.25;
		room3Group.add(holder);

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
		flame.position.set(x, 2.5, -3.54);
		room3Group.add(flame);

		const light = new THREE.PointLight(0xffb35a, 1.25, 4.8, 2);
		light.position.set(x, 2.6, -3.35);
		room3Group.add(light);

		torchFlames.push(flame);
		torchLights.push(light);
	};

	createTorch(-4.4);
	createTorch(4.4);

	const createSarcophagusStoneTextures = () => {
		const colorCanvas = document.createElement('canvas');
		colorCanvas.width = 512;
		colorCanvas.height = 512;
		const colorCtx = colorCanvas.getContext('2d');

		const bumpCanvas = document.createElement('canvas');
		bumpCanvas.width = 512;
		bumpCanvas.height = 512;
		const bumpCtx = bumpCanvas.getContext('2d');

		const baseGradient = colorCtx.createLinearGradient(0, 0, 512, 512);
		baseGradient.addColorStop(0, '#b9aa8a');
		baseGradient.addColorStop(0.55, '#a29170');
		baseGradient.addColorStop(1, '#8e7c5f');
		colorCtx.fillStyle = baseGradient;
		colorCtx.fillRect(0, 0, 512, 512);

		bumpCtx.fillStyle = '#8a8a8a';
		bumpCtx.fillRect(0, 0, 512, 512);

		for (let i = 0; i < 3200; i += 1) {
			const x = Math.random() * 512;
			const y = Math.random() * 512;
			const size = 1 + Math.random() * 5;
			const alpha = 0.04 + Math.random() * 0.08;

			colorCtx.fillStyle = `rgba(58, 46, 31, ${alpha})`;
			colorCtx.fillRect(x, y, size, size);

			const bumpValue = Math.floor(112 + Math.random() * 68);
			bumpCtx.fillStyle = `rgb(${bumpValue}, ${bumpValue}, ${bumpValue})`;
			bumpCtx.fillRect(x, y, size, size);
		}

		for (let i = 0; i < 32; i += 1) {
			const startX = Math.random() * 512;
			const startY = Math.random() * 512;
			const endX = startX + (Math.random() * 220 - 110);
			const endY = startY + (Math.random() * 220 - 110);

			colorCtx.strokeStyle = 'rgba(45, 34, 23, 0.2)';
			colorCtx.lineWidth = 1 + Math.random() * 1.5;
			colorCtx.beginPath();
			colorCtx.moveTo(startX, startY);
			colorCtx.lineTo(endX, endY);
			colorCtx.stroke();

			bumpCtx.strokeStyle = 'rgba(40, 40, 40, 0.26)';
			bumpCtx.lineWidth = 1 + Math.random() * 1.4;
			bumpCtx.beginPath();
			bumpCtx.moveTo(startX, startY);
			bumpCtx.lineTo(endX, endY);
			bumpCtx.stroke();
		}

		const stoneColorMap = new THREE.CanvasTexture(colorCanvas);
		stoneColorMap.wrapS = THREE.RepeatWrapping;
		stoneColorMap.wrapT = THREE.RepeatWrapping;
		stoneColorMap.repeat.set(1.6, 1.2);
		stoneColorMap.colorSpace = THREE.SRGBColorSpace;

		const stoneBumpMap = new THREE.CanvasTexture(bumpCanvas);
		stoneBumpMap.wrapS = THREE.RepeatWrapping;
		stoneBumpMap.wrapT = THREE.RepeatWrapping;
		stoneBumpMap.repeat.set(1.6, 1.2);

		return { stoneColorMap, stoneBumpMap };
	};

	const { stoneColorMap, stoneBumpMap } = createSarcophagusStoneTextures();

	const sarcophagusBase = new THREE.Mesh(
		new THREE.BoxGeometry(3.4, 1.3, 1.8),
		new THREE.MeshStandardMaterial({
			map: stoneColorMap,
			bumpMap: stoneBumpMap,
			bumpScale: 0.085,
			roughness: 0.92,
			metalness: 0.03,
		})
	);
	sarcophagusBase.position.set(0, 0.65, -1.3);
	room3Group.add(sarcophagusBase);

	const sarcophagusLid = new THREE.Mesh(
		new THREE.BoxGeometry(3.6, 0.45, 2.0),
		new THREE.MeshStandardMaterial({
			map: stoneColorMap,
			bumpMap: stoneBumpMap,
			bumpScale: 0.12,
			roughness: 0.9,
			metalness: 0.02,
		})
	);
	sarcophagusLid.position.set(0, 1.45, -1.3);
	room3Group.add(sarcophagusLid);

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

	const leverConfigs = [
		{ x: -3.6, z: -1.9, isReal: true },
		{ x: -2.9, z: -1.2, isReal: false },
		{ x: -2.2, z: -0.8, isReal: false },
		{ x: -0.9, z: -2.3, isReal: true },
		{ x: -0.1, z: -1.5, isReal: false },
		{ x: 0.8, z: -0.6, isReal: false },
		{ x: 2.3, z: -2.1, isReal: true },
		{ x: 3.0, z: -1.4, isReal: false },
		{ x: 3.7, z: -1.0, isReal: false },
	];

	const leverHandles = [];
	const totalRealLevers = leverConfigs.filter(config => config.isReal).length;
	let foundRealLevers = 0;
	let isSolved = false;

	const createLever = (config, id) => {
		const base = new THREE.Mesh(
			new THREE.CylinderGeometry(0.12, 0.16, 0.2, 12),
			new THREE.MeshStandardMaterial({
				color: 0x5f4a30,
				roughness: 0.85,
				metalness: 0.12,
			})
		);
		base.position.set(config.x, 0.1, config.z);
		room3Group.add(base);

		const pivot = new THREE.Group();
		pivot.position.set(config.x, 0.18, config.z);
		room3Group.add(pivot);

		const handle = new THREE.Mesh(
			new THREE.BoxGeometry(0.1, 0.7, 0.1),
			new THREE.MeshStandardMaterial({
				color: 0x7b6242,
				emissive: 0x2f2418,
				emissiveIntensity: 0.18,
				roughness: 0.65,
				metalness: 0.25,
			})
		);
		handle.position.y = 0.35;
		pivot.add(handle);

		const knob = new THREE.Mesh(
			new THREE.SphereGeometry(0.12, 12, 12),
			new THREE.MeshStandardMaterial({
				color: 0x8a6b3f,
				emissive: 0x5a3c1a,
				emissiveIntensity: 0.35,
				roughness: 0.35,
				metalness: 0.3,
			})
		);
		knob.position.y = 0.75;
		pivot.add(knob);

		handle.userData = {
			leverId: id,
			isReal: config.isReal,
			pivot,
			pulled: false,
			solvedState: false,
		};

		leverHandles.push(handle);
	};

	leverConfigs.forEach((config, index) => createLever(config, index));

	const signalOrb = new THREE.Mesh(
		new THREE.OctahedronGeometry(0.18, 0),
		new THREE.MeshStandardMaterial({
			color: 0xc79a45,
			emissive: 0x8f5f2f,
			emissiveIntensity: 0.35,
			roughness: 0.36,
			metalness: 0.34,
		})
	);
	signalOrb.position.set(0, 2.35, -3.55);
	room3Group.add(signalOrb);

	const pullLever = (leverMesh) => {
		if (!leverMesh || isSolved) return;

		const data = leverMesh.userData;
		if (!data || data.pulled) return;

		data.pulled = true;

		gsap.to(data.pivot.rotation, {
			x: -0.85,
			duration: 0.22,
			ease: 'power2.out',
			onComplete: () => {
				gsap.to(data.pivot.rotation, {
					x: -0.65,
					duration: 0.12,
					ease: 'power1.out',
				});
			},
		});

		if (data.isReal) {
			foundRealLevers += 1;
			data.solvedState = true;
			leverMesh.material.emissiveIntensity = 0.42;

			onProgress({
				status: 'ok',
				found: foundRealLevers,
				total: totalRealLevers,
				message: `Bon levier trouvé (${foundRealLevers}/${totalRealLevers}).`,
			});

			if (foundRealLevers === totalRealLevers) {
				isSolved = true;

				gsap.to(signalOrb.material, {
					emissiveIntensity: 1.15,
					duration: 0.3,
					yoyo: true,
					repeat: 1,
				});

				gsap.to(sarcophagusLid.position, {
					y: 1.95,
					duration: 0.65,
					ease: 'power2.out',
				});

				gsap.to(sarcophagusLid.rotation, {
					x: -0.22,
					duration: 0.65,
					ease: 'power2.out',
				});

				onProgress({
					status: 'completed',
					found: foundRealLevers,
					total: totalRealLevers,
					message: 'Les 3 vrais leviers sont activés. Sarcophage ouvert !',
				});

				onWin();
			}
			return;
		}

		leverMesh.material.emissiveIntensity = 0.05;
		onProgress({
			status: 'fake',
			found: foundRealLevers,
			total: totalRealLevers,
			message: 'Faux levier. Continue tes recherches.',
		});
	};

	torchFlames.forEach((flame, index) => {
		gsap.to(flame.scale, {
			x: 1.06,
			y: 1.22,
			z: 1.06,
			duration: 0.26 + index * 0.05,
			yoyo: true,
			repeat: -1,
			ease: 'sine.inOut',
		});

		gsap.to(flame.material, {
			emissiveIntensity: 1.55,
			duration: 0.36 + index * 0.05,
			yoyo: true,
			repeat: -1,
			ease: 'sine.inOut',
		});
	});

	torchLights.forEach((light, index) => {
		gsap.to(light, {
			intensity: 1.5,
			duration: 0.4 + index * 0.05,
			yoyo: true,
			repeat: -1,
			ease: 'sine.inOut',
		});
	});

	gsap.to(projectorLeft, {
		intensity: 1.2,
		duration: 1.6,
		yoyo: true,
		repeat: -1,
		ease: 'sine.inOut',
	});

	gsap.to(projectorRight, {
		intensity: 1.08,
		duration: 1.85,
		yoyo: true,
		repeat: -1,
		ease: 'sine.inOut',
	});

	return { group: room3Group, levers: leverHandles, pullLever };
};
