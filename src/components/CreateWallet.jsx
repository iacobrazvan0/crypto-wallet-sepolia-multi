import { useState } from 'react';
import { createRandomWallet } from '../services/blockchainService.js';
import { addWalletRecord } from '../services/storageService.js';

export default function CreateWallet({ onSaved }) {
  const [generated, setGenerated] = useState(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmedBackup, setConfirmedBackup] = useState(false);
  const [error, setError] = useState('');

  const generateWallet = () => {
    const wallet = createRandomWallet();

    setGenerated({
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic?.phrase || ''
    });

    setName(`Wallet ${new Date().toLocaleTimeString()}`);
    setError('');
  };

  const saveWallet = async () => {
    try {
      if (!generated) {
        throw new Error('Generează întâi un wallet.');
      }

      if (!confirmedBackup) {
        throw new Error('Confirmă că ai salvat private key / seed phrase.');
      }

      await addWalletRecord({
        name,
        privateKey: generated.privateKey,
        address: generated.address,
        password
      });

      setGenerated(null);
      setName('');
      setPassword('');
      setConfirmedBackup(false);
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card">
      <h2>Create Wallet</h2>
      <p>Generează un wallet nou pentru Sepolia testnet.</p>

      <button className="primary" onClick={generateWallet}>
        Generează wallet
      </button>

      {generated && (
        <div className="secret-box">
          <input
            placeholder="Nume wallet, ex: Test Wallet 1"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <p><strong>Adresă publică:</strong></p>
          <code>{generated.address}</code>

          <p><strong>Private key:</strong></p>
          <code>{generated.privateKey}</code>

          {generated.mnemonic && (
            <>
              <p><strong>Seed phrase:</strong></p>
              <code>{generated.mnemonic}</code>
            </>
          )}

          <div className="warning">
            Salvează private key/seed phrase într-un loc sigur. După salvare, aplicația păstrează doar varianta criptată.
          </div>

          <label className="checkbox">
            <input
              type="checkbox"
              checked={confirmedBackup}
              onChange={(event) => setConfirmedBackup(event.target.checked)}
            />
            Am salvat cheia într-un loc sigur.
          </label>

          <input
            type="password"
            placeholder="Parolă pentru acest wallet, minim 8 caractere"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <button className="primary" onClick={saveWallet}>
            Criptează și salvează wallet-ul
          </button>
        </div>
      )}

      {error && <p className="error">{error}</p>}
    </section>
  );
}
