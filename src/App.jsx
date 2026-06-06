import { useEffect, useState } from 'react';
import CreateWallet from './components/CreateWallet.jsx';
import ImportWallet from './components/ImportWallet.jsx';
import WalletList from './components/WalletList.jsx';
import UnlockWallet from './components/UnlockWallet.jsx';
import WalletDashboard from './components/WalletDashboard.jsx';
import { getWallets } from './services/storageService.js';

export default function App() {
  const [walletRecords, setWalletRecords] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [activeWallet, setActiveWallet] = useState(null);

  const refreshWallets = () => {
    setWalletRecords(getWallets());
  };

  useEffect(() => {
    refreshWallets();
  }, []);

  const handleUnlocked = (wallet, record) => {
    setActiveWallet({
      wallet,
      record
    });
    setSelectedRecord(null);
  };

  const handleLock = () => {
    setActiveWallet(null);
    setSelectedRecord(null);
    refreshWallets();
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <p className="eyebrow">Ethereum Sepolia Testnet</p>
          <h1>Multi Secure Crypto Wallet</h1>
          <p>
            Wallet educațional non-custodial. Poți avea mai multe wallet-uri, export/import CSV,
            iar cheile private sunt criptate local cu parola ta.
          </p>
        </div>
      </header>

      <main className="layout">
        {!activeWallet && (
          <>
            <WalletList
              wallets={walletRecords}
              onRefresh={refreshWallets}
              onSelect={setSelectedRecord}
            />

            {selectedRecord && (
              <UnlockWallet
                record={selectedRecord}
                onUnlocked={handleUnlocked}
                onCancel={() => setSelectedRecord(null)}
              />
            )}

            <CreateWallet onSaved={refreshWallets} />
            <ImportWallet onSaved={refreshWallets} />
          </>
        )}

        {activeWallet && (
          <WalletDashboard
            wallet={activeWallet.wallet}
            walletRecord={activeWallet.record}
            onLogout={handleLock}
          />
        )}
      </main>
    </div>
  );
}
