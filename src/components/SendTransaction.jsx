import { useState } from 'react';
import { getGasEstimate, isValidAddress, NETWORK_NAME, sendTransaction } from '../services/blockchainService.js';
import { addHistoryItem } from '../services/storageService.js';

export default function SendTransaction({ wallet, walletRecord, onTransactionSent }) {
  const [to, setTo] = useState('');
  const [amountEth, setAmountEth] = useState('');
  const [status, setStatus] = useState('');
  const [gas, setGas] = useState(null);
  const [error, setError] = useState('');

  const estimateGas = async () => {
    setError('');
    setGas(null);

    try {
      if (!isValidAddress(to)) {
        throw new Error('Adresa destinatarului este invalidă.');
      }

      if (!amountEth || Number(amountEth) <= 0) {
        throw new Error('Suma trebuie să fie mai mare decât 0.');
      }

      const result = await getGasEstimate(wallet, to, amountEth);
      setGas(result);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSend = async () => {
    setError('');
    setStatus('');

    try {
      if (!isValidAddress(to)) {
        throw new Error('Adresa destinatarului este invalidă.');
      }

      if (!amountEth || Number(amountEth) <= 0) {
        throw new Error('Suma trebuie să fie mai mare decât 0.');
      }

      const confirmed = window.confirm(`Trimiți ${amountEth} ETH către ${to}?`);
      if (!confirmed) return;

      setStatus('Se trimite tranzacția...');
      const tx = await sendTransaction(wallet, to, amountEth);

      addHistoryItem(walletRecord.id, {
        type: 'SEND',
        network: NETWORK_NAME,
        from: wallet.address,
        to,
        amountEth,
        txHash: tx.hash,
        status: 'sent'
      });

      setStatus(`Tranzacție trimisă: ${tx.hash}`);
      setTo('');
      setAmountEth('');
      setGas(null);
      onTransactionSent();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="card">
      <h2>Send</h2>
      <p>Trimite test ETH pe Sepolia.</p>

      <input
        placeholder="Adresa destinatarului"
        value={to}
        onChange={(event) => setTo(event.target.value)}
      />

      <input
        placeholder="Suma în ETH, ex: 0.001"
        value={amountEth}
        onChange={(event) => setAmountEth(event.target.value)}
      />

      <div className="row">
        <button onClick={estimateGas}>
          Estimează gas
        </button>

        <button className="primary" onClick={handleSend}>
          Trimite
        </button>
      </div>

      {gas && (
        <div className="info">
          <p>Gas limit: {gas.gasLimit}</p>
          <p>Gas price: {gas.gasPrice} gwei</p>
        </div>
      )}

      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
