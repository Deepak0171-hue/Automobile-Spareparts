const AlertMessage = ({ type = 'danger', message, onClose }) => {
  if (!message) return null;
  const text = typeof message === 'object'
    ? Object.values(message).flat().join(' ')
    : message;

  return (
    <div className={`alert alert-${type} alert-dismissible fade show`} role="alert">
      {text}
      {onClose && (
        <button type="button" className="btn-close" onClick={onClose} aria-label="Close" />
      )}
    </div>
  );
};

export default AlertMessage;
