import { useState } from 'react';
import { connectWallet } from '../services/blockchainService.js';
import { decryptWalletRecord } from '../services/storageService.js';

export default function UnlockWallet({ record, onUnlocked, onCancel }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const unlock = async () => {
    try {
      const decrypted = await decryptWalletRecord(record, password);
      const wallet = connectWallet(decrypted.privateKey);
      onUnlocked(wallet, record);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card full">
      <h2>Unlock: {record.name}</h2>

      <p>Adresă:</p>
      <code>{record.address}</code>

      <input
        type="password"
        placeholder="Parola wallet-ului"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') unlock();
        }}
      />

      <div className="row left">
        <button className="primary" onClick={unlock}>
          Deblochează
        </button>

        <button onClick={onCancel}>
          Anulează
        </button>
      </div>

      {error && <p className="error">{error}</p>}
    </section>
  );
}
