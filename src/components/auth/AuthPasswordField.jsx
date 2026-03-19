import EyeIcon from "../../pages/Auth/EyeIcon";
import "./authFields.css";

export default function AuthPasswordField({
  id,
  name,
  label,
  placeholder,
  value,
  onChange,
  showPassword,
  onTogglePassword,
  autoComplete = "current-password",
  required = false,
  hideLabel = false,
  buttonRef,
  inputClassName = "form-input form-input--password",
  wrapperClassName = "",
  inputWrapClassName = "",
  labelClassName = "",
  buttonClassName = "",
  inputAriaLabel,
  toggleAriaLabelOpen = "Afficher",
  toggleAriaLabelClose = "Masquer",
}) {
  const fieldClassName = ["form-field", "auth-field", wrapperClassName].filter(Boolean).join(" ");
  const computedLabelClassName = [
    hideLabel ? "auth-field-label auth-field-label--visually-hidden" : "auth-field-label",
    labelClassName,
  ]
    .filter(Boolean)
    .join(" ");
  const fieldInputWrapClassName = ["form-input-wrap", "auth-field-input-wrap", inputWrapClassName]
    .filter(Boolean)
    .join(" ");
  const toggleClassName = ["eye-button", "auth-field-eye-button", buttonClassName].filter(Boolean).join(" ");

  return (
    <div className={fieldClassName}>
      <label htmlFor={id} className={computedLabelClassName}>
        {label}
      </label>
      <div className={fieldInputWrapClassName}>
        <input
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          className={inputClassName}
          aria-label={inputAriaLabel}
        />
        <button
          ref={buttonRef}
          type="button"
          className={toggleClassName}
          onClick={onTogglePassword}
          aria-label={showPassword ? toggleAriaLabelClose : toggleAriaLabelOpen}
        >
          <EyeIcon open={showPassword} />
        </button>
      </div>
    </div>
  );
}
