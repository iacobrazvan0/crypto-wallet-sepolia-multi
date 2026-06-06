import { useRef, useState } from 'react';
import { deleteWalletRecord, importWalletRecords } from '../services/storageService.js';
import { downloadWalletsCsv, readWalletsCsv } from '../services/csvService.js';

export default function WalletList({ wallets, onRefresh, onSelect }) {
  const fileInputRef = useRef(null);
  const [message, setMessage] = useState('');

  const handleDelete = (wallet) => {
    const confirmed = window.confirm(`Ștergi wallet-ul "${wallet.name}" din browser?`);
    if (!confirmed) return;

    deleteWalletRecord(wallet.id);
    onRefresh();
  };

  const handleImportCsv = async (event) => {
    try {
      const file = event.target.files?.[0];
      if (!file) return;

      const records = await readWalletsCsv(file);
      const importedCount = importWalletRecords(records);

      setMessage(`Wallet-uri importate: ${importedCount}`);
      onRefresh();
    } catch (err) {
      setMessage(err.message);
    } finally {
      event.target.value = '';
    }
  };

  return (
    <section className="card full">
      <div className="wallet-top">
        <div>
          <h2>Wallet-uri salvate</h2>
          <p>Poți avea mai multe wallet-uri. CSV-ul conține cheile criptate, nu parola.</p>
        </div>

        <div className="row">
          <button onClick={() => downloadWalletsCsv(wallets)} disabled={wallets.length === 0}>
            Export wallet-uri CSV
          </button>

          <button onClick={() => fileInputRef.current?.click()}>
            Import wallet-uri CSV
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleImportCsv}
          />
        </div>
      </div>

      {wallets.length === 0 ? (
        <p>Nu ai wallet-uri salvate. Creează unul nou sau importă din CSV.</p>
      ) : (
        <div className="wallet-grid">
          {wallets.map((wallet) => (
            <div className="wallet-item" key={wallet.id}>
              <h3>{wallet.name}</h3>
              <code>{wallet.address}</code>

              <div className="row">
                <button className="primary" onClick={() => onSelect(wallet)}>
                  Deschide
                </button>

                <button className="danger" onClick={() => handleDelete(wallet)}>
                  Șterge
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {message && <p className="info-text">{message}</p>}
    </section>
  );
}
