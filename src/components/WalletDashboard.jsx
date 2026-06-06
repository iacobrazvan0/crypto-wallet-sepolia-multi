import { useEffect, useState } from 'react';
import Receive from './Receive.jsx';
import SendTransaction from './SendTransaction.jsx';
import TransactionHistory from './TransactionHistory.jsx';
import { getBalance, NETWORK_NAME } from '../services/blockchainService.js';

export default function WalletDashboard({ wallet, walletRecord, onLogout }) {
  const [balance, setBalance] = useState('0');
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [refreshHistoryKey, setRefreshHistoryKey] = useState(0);

  const loadBalance = async () => {
    setLoadingBalance(true);
    try {
      const currentBalance = await getBalance(wallet.address);
      setBalance(currentBalance);
    } finally {
      setLoadingBalance(false);
    }
  };

  useEffect(() => {
    loadBalance();
  }, [wallet.address]);

  return (
    <div className="dashboard">
      <section className="card full">
        <div className="wallet-top">
          <div>
            <p className="eyebrow">{NETWORK_NAME}</p>
            <h2>{walletRecord.name}</h2>
          </div>

          <button onClick={onLogout}>
            Lock
          </button>
        </div>

        <p><strong>Address:</strong></p>
        <code>{wallet.address}</code>

        <div className="balance">
          <span>Balance:</span>
          <strong>{loadingBalance ? 'Loading...' : `${balance} ETH`}</strong>
          <button onClick={loadBalance}>Refresh</button>
        </div>
      </section>

      <Receive address={wallet.address} />

      <SendTransaction
        wallet={wallet}
        walletRecord={walletRecord}
        onTransactionSent={() => {
          loadBalance();
          setRefreshHistoryKey((value) => value + 1);
        }}
      />

      <TransactionHistory walletRecord={walletRecord} refreshKey={refreshHistoryKey} />
    </div>
  );
}
