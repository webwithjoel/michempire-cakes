export default function ThankYou({ onClose }) {
  return (
    <div className="thank-you" role="status">
      <span className="thank-you__badge">✓</span>
      <h3>Your message is ready</h3>
      <p>Your message is ready. If you chose an inspiration photo, please attach it in the WhatsApp chat.</p>
      <p>For events, Mich Empire will reply with a final quote.</p>
      <button type="button" className="button button--cocoa" onClick={onClose}>Continue shopping</button>
    </div>
  )
}
