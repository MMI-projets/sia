import {useTranslation} from "react-i18next";
import "./stepIndicator.css";

export default function StepIndicator({
  steps,
  activeStep,
  label,
  className = "",
  showInactiveAfterLabel = false,
}) {
  const {t} = useTranslation();
  const rootClassName = ["step-indicator", "ticketing-step-indicator", className].filter(Boolean).join(" ");
  const progressAria = t("ticketing.step.progressAria");

  if (!label) {
    return (
      <div className={rootClassName} aria-label={progressAria}>
        {steps.map((step) => (
          <span
            key={step}
            className={`step-badge ticketing-step-indicator-badge${step === activeStep ? " active" : ""}`}
          >
            {step}
          </span>
        ))}
      </div>
    );
  }

  if (!showInactiveAfterLabel) {
    return (
      <div className={rootClassName} aria-label={progressAria}>
        {steps.map((step) => (
          <span
            key={step}
            className={`step-badge ticketing-step-indicator-badge${step === activeStep ? " active" : ""}`}
          >
            {step}
          </span>
        ))}
        <small className="step-complement-label ticketing-step-indicator-label">{label}</small>
      </div>
    );
  }

  const before = steps.filter((step) => step <= activeStep);
  const after = steps.filter((step) => step > activeStep);

  return (
    <div className={rootClassName} aria-label={progressAria}>
      {before.map((step) => (
        <span
          key={step}
          className={`step-badge ticketing-step-indicator-badge${step === activeStep ? " active" : ""}`}
        >
          {step}
        </span>
      ))}
      <small className="step-complement-label ticketing-step-indicator-label">{label}</small>
      {after.map((step) => (
        <span key={step} className="step-badge ticketing-step-indicator-badge">
          {step}
        </span>
      ))}
    </div>
  );
}
