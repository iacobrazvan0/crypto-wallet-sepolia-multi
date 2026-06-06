import { useState } from 'react';
import { walletFromPrivateKey } from '../services/blockchainService.js';
import { addWalletRecord } from '../services/storageService.js';

export default function ImportWallet({ onSaved }) {
  const [name, setName] = useState('');
  const [privateKey, setPrivateKey] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const importWallet = async () => {
    try {
      const wallet = walletFromPrivateKey(privateKey.trim());

      await addWalletRecord({
        name,
        privateKey: wallet.privateKey,
        address: wallet.address,
        password
      });

      setName('');
      setPrivateKey('');
      setPassword('');
      onSaved();
    } catch (err) {
      setError(err.message || 'Private key invalid.');
    }
  };

  return (
    <section className="card">
      <h2>Import Wallet</h2>
      <p>Importă un wallet existent prin private key. Folosește doar chei de testnet.</p>

      <input
        placeholder="Nume wallet, ex: Faucet Test"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />

      <textarea
        placeholder="Private key"
        value={privateKey}
        onChange={(event) => setPrivateKey(event.target.value)}
      />

      <input
        type="password"
        placeholder="Parolă pentru acest wallet, minim 8 caractere"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <button className="primary" onClick={importWallet}>
        Importă și salvează criptat
      </button>

      {error && <p className="error">{error}</p>}
    </section>
  );
}
