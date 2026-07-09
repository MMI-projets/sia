import { useTranslation } from "react-i18next";
import "./game.css";

const Room4KeyOverlay = ({ visible }) => {
  const { t } = useTranslation();

  if (!visible) return null;

  return (
    <div className="room4-key-overlay">
      <div className="room4-key-overlay-content">
        <h4>{t("experience.keyOverlay.title")}</h4>
        <ul>
          <li><b>Z</b> / <b>Q</b> / <b>S</b> / <b>D</b> : {t("experience.keyOverlay.move")}</li>
          <li><b>ESPACE</b> : {t("experience.keyOverlay.action")}</li>
          <li><b>F</b> : {t("experience.keyOverlay.uv")}</li>
          <li><b>ESC</b> : {t("experience.keyOverlay.quit")}</li>
        </ul>
        <span className="room4-key-overlay-close">{t("experience.keyOverlay.close")}</span>
      </div>
    </div>
  );
};

export default Room4KeyOverlay;
