import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';

export default function WhatsAppIcon({ size, className = '' }) {
  return (
    <FontAwesomeIcon
      icon={faWhatsapp}
      style={size ? { fontSize: size } : undefined}
      className={className}
      aria-hidden="true"
    />
  );
}
