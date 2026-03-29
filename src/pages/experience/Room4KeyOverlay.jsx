import React from "react";
import "./game.css";

const Room4KeyOverlay = ({ visible }) => {
  if (!visible) return null;
  return (
    <div className="room4-key-overlay">
      <div className="room4-key-overlay-content">
        <h4>Rappels des touches</h4>
        <ul>
          <li><b>Z</b> / <b>Q</b> / <b>S</b> / <b>D</b> : Déplacement</li>
          <li><b>ESPACE</b> : Action / Interagir</li>
          <li><b>F</b> : Activer/Désactiver la lampe UV</li>
          <li><b>ESC</b> : Quitter / Menu</li>
        </ul>
        <span className="room4-key-overlay-close">Appuyez sur n'importe quelle touche pour fermer</span>
      </div>
    </div>
  );
};

export default Room4KeyOverlay;
