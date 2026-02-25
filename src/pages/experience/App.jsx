import React, { useEffect, useRef } from 'react';
import './game.css'; // Assure-toi d'avoir un fichier CSS pour styliser ton jeu
// Importe ta logique JS (il faudra peut-être adapter les exports dans ces fichiers)
import {  } from './scene.js'; 

const Experience = () => {
  const gameContainerRef = useRef(null);

  useEffect(() => {
    // Cette fonction s'exécute quand le composant est affiché
    // On initialise le jeu ici
    //initScene(gameContainerRef.current);

    return () => {
      // Optionnel : Nettoyage (couper le son, arrêter les animations) 
      // quand l'utilisateur quitte le jeu
    };
  }, []);

  return (
    <div className="escape-game-wrapper">
      {/* Tout ce qui était dans le <body> de game.html va ici */}
      <h1>Mon Escape Game</h1>
      <div id="game-canvas-container" ref={gameContainerRef}>
        {/* Ton canvas ou tes éléments de jeu s'injecteront ici */}
      </div>
      
      <div className="ui-overlay">
        <button onClick={() => console.log("Inventaire")}>Sac</button>
      </div>
    </div>
  );
};

export default Experience;