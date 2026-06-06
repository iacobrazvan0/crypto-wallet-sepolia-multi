import { useEffect, useState } from 'react';
import { clearHistory, getHistory } from '../services/storageService.js';
import { downloadHistoryCsv } from '../services/csvService.js';

export default function TransactionHistory({ walletRecord, refreshKey }) {
  const [history, setHistory] = useState([]);

  const loadHistory = () => {
    setHistory(getHistory(walletRecord.id));
  };

  useEffect(() => {
    loadHistory();
  }, [refreshKey, walletRecord.id]);

  const handleClear = () => {
    const confirmed = window.confirm('Ștergi istoricul local pentru acest wallet?');
    if (!confirmed) return;

    clearHistory(walletRecord.id);
    loadHistory();
  };

  return (
    <section className="card full">
      <div className="wallet-top">
        <div>
          <h2>Transaction History</h2>
          <p>Istoric local pentru wallet-ul curent.</p>
        </div>

        <div className="row">
          <button onClick={() => downloadHistoryCsv(history, walletRecord.name)} disabled={history.length === 0}>
            Export CSV
          </button>

          <button className="danger" onClick={handleClear} disabled={history.length === 0}>
            Clear
          </button>
        </div>
      </div>

      {history.length === 0 ? (
        <p>Nu există tranzacții salvate local.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Tip</th>
                <th>To</th>
                <th>Suma</th>
                <th>Hash</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.createdAt).toLocaleString()}</td>
                  <td>{item.type}</td>
                  <td><code>{item.to}</code></td>
                  <td>{item.amountEth} ETH</td>
                  <td>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${item.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Vezi
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
