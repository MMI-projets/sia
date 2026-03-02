import * as THREE from 'three';
import gsap from 'gsap';

export const createRoom3 = (scene, onWin, onProgress = () => {}) => {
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

	const sarcophagusBase = new THREE.Mesh(
		new THREE.BoxGeometry(3.4, 1.3, 1.8),
		new THREE.MeshStandardMaterial({
			color: 0x9e8252,
			roughness: 0.85,
			metalness: 0.08,
		})
	);
	sarcophagusBase.position.set(0, 0.65, -1.3);
	room3Group.add(sarcophagusBase);

	const sarcophagusLid = new THREE.Mesh(
		new THREE.BoxGeometry(3.6, 0.45, 2.0),
		new THREE.MeshStandardMaterial({
			color: 0xb3925d,
			roughness: 0.82,
			metalness: 0.1,
		})
	);
	sarcophagusLid.position.set(0, 1.45, -1.3);
	room3Group.add(sarcophagusLid);

	const leverConfigs = [
		{ x: -3.6, z: -1.9, isReal: true },
		{ x: -2.2, z: -0.8, isReal: false },
		{ x: -0.9, z: -2.3, isReal: true },
		{ x: 0.8, z: -0.6, isReal: false },
		{ x: 2.3, z: -2.1, isReal: true },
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
				color: config.isReal ? 0x9f8250 : 0x6f5a3c,
				emissive: config.isReal ? 0x46331c : 0x2f2418,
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
				color: config.isReal ? 0x5eb4c5 : 0x8a6b3f,
				emissive: config.isReal ? 0x3f99ab : 0x5a3c1a,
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
		new THREE.SphereGeometry(0.16, 16, 16),
		new THREE.MeshStandardMaterial({
			color: 0x4a6a90,
			emissive: 0x2f4f76,
			emissiveIntensity: 0.35,
			roughness: 0.4,
			metalness: 0.2,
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

	return { levers: leverHandles, pullLever };
};
