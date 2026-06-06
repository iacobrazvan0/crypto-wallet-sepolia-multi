# Multi Sepolia Crypto Wallet

Aplicație wallet crypto educațională pentru Ethereum Sepolia Testnet.

## Ce are nou

- suport pentru mai multe wallet-uri
- fiecare wallet are nume propriu
- fiecare private key este criptat cu parola aleasă
- parolele NU sunt salvate
- wallet-urile se pot exporta în CSV
- wallet-urile se pot importa din CSV
- CSV-ul conține date criptate, nu private key în plain text
- deblocare wallet cu parola lui
- balanță Sepolia
- send test ETH
- receive QR
- istoric local exportabil CSV

## Instalare

```bash
npm install
npm run dev
```

## Important

CSV-ul poate fi folosit ca backup/import, dar parola nu se salvează niciodată.
Dacă pierzi parola unui wallet, datele criptate din CSV nu mai pot fi decriptate.




Am folosit ETH sepolia de test luati de la google cloud, am verificat tranferul de priimire pe https://sepolia.etherscan.io/. 

Am facut o tranzactie intre walleturi. 

Wallet 1 0x652A428308D765B52ad36d681ddE14785D98b24c
Wallet 2 0xC0f3833B7e7216EEcD9f6bC2c7927A7aA36Ab58B 

Parolele la walleturi sunt IacobRazvan