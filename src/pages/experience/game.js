import * as THREE from 'three';
import { creatRoom1 } from './rooms/room1'; // Attention à l'orthographe 'creat' si tu l'as écrit ainsi
import { transitionToRoom2 } from './controls';

export const initGame = (canvas) => {
    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111); // Un fond sombre pour l'ambiance pyramide

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 5); // Un peu plus haut pour bien voir les symboles

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // --- Ajout des Lumières (Obligatoire pour MeshStandardMaterial) ---
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xffaa00, 15); // Lumière de torche
    pointLight.position.set(0, 3, 2);
    scene.add(pointLight);

    // --- Initialiser la Salle 1 ---
    // On récupère room1 qui contient { symbols, checkSequence, leftDoor, rightDoor }
    const room1 = creatRoom1(scene, () => {
        console.log("Victoire ! Transition en cours...");
        transitionToRoom2(camera, room1);
    });

    // Raycaster pour détecter les clics
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    window.addEventListener('click', (event) => {
        // Calcul de la position de la souris
        mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        
        raycaster.setFromCamera(mouse, camera);

        // On vérifie l'intersection avec les symboles
        const intersects = raycaster.intersectObjects(room1.symbols);
        if (intersects.length > 0) {
            // IMPORTANT : Utiliser le nom exact de la fonction définie dans room1.js
            room1.checkSequence(intersects[0].object);
        }
    });

    // Gestion du redimensionnement de la fenêtre
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Boucle d'animation
    const animate = () => {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    };
    animate();
};