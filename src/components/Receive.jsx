import { QRCodeCanvas } from 'qrcode.react';

export default function Receive({ address }) {
  const copyAddress = async () => {
    await navigator.clipboard.writeText(address);
    alert('Adresa a fost copiată.');
  };

  return (
    <section className="card">
      <h2>Receive</h2>
      <p>Folosește această adresă pentru a primi test ETH pe Sepolia.</p>

      <div className="qr-wrap">
        <QRCodeCanvas value={address} size={180} />
      </div>

      <code>{address}</code>

      <button onClick={copyAddress}>
        Copiază adresa
      </button>
    </section>
  );
}
