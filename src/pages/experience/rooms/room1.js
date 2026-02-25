import * as THREE from 'three';
import gsap from 'gsap';

export const creatRoom1 = (scene, onWin) => {
    const symbols = [];
    const correctSequence = [0, 2, 1, 3]; 
    let playerInput = [];

    // --- 1. Création des Hiéroglyphes ---
    const geometry = new THREE.PlaneGeometry(1, 1);

    for (let i = 0; i < 4; i++) {
        // Note: MeshStandardMaterial est mieux pour l'emissiveIntensity
        const material = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 0,
        });

        const symbol = new THREE.Mesh(geometry, material);
        symbol.position.set(i * 1.5 - 2.25, 1.5, -5); 
        symbol.userData = { id: i }; 

        symbols.push(symbol);
        scene.add(symbol);
    }

    // --- 2. Création de la Porte ---
    const doorGroup = new THREE.Group();
    const doorGeometry = new THREE.BoxGeometry(3, 5, 0.5);
    const doorMaterial = new THREE.MeshStandardMaterial({ color: 0x555555 });

    const leftDoor = new THREE.Mesh(doorGeometry, doorMaterial);
    leftDoor.position.x = -1.5; 

    const rightDoor = new THREE.Mesh(doorGeometry, doorMaterial);
    rightDoor.position.x = 1.5; 

    doorGroup.add(leftDoor, rightDoor);
    doorGroup.position.set(0, 2.5, -6); 
    scene.add(doorGroup);

    // --- 3. Logique de vérification ---
    // Ajout du paramètre 'clickedObject' pour que ça fonctionne au clic
    const checkSequence = (clickedObject) => {
        const id = clickedObject.userData.id;
        playerInput.push(id);

        // Animation de flash au clic
        gsap.to(clickedObject.material, { 
            emissiveIntensity: 2, 
            duration: 0.2, 
            yoyo: true, 
            repeat: 1 
        });

        const currentIndex = playerInput.length - 1;

        if (playerInput[currentIndex] !== correctSequence[currentIndex]) {
            playerInput = []; 
            console.log("Les portes du tombeau risquent de se refermer, recommencez !");
            
            // Petit feedback rouge d'erreur (optionnel)
            symbols.forEach(s => {
                gsap.to(s.material.color, { r: 1, g: 0, b: 0, duration: 0.2, yoyo: true, repeat: 1, onComplete: () => s.material.color.set(0xffffff) });
            });
            return;
        }

        if (playerInput.length === correctSequence.length) {
            console.log("Séquence correcte ! Foncez vers la prochaine salle pour survivre.");
            onWin(); 
        }
    }; 

    // On retourne tout à l'intérieur de la fonction
    return { symbols, checkSequence, doorGroup, leftDoor, rightDoor };
};