# eVault | Legal record verification

**Solidity · Ethereum · ethers.js · Node.js**  
Portfolio reconstruction by Varun Dalawayi with AI assistance. The original source was lost. This edition focuses on the chain of review and does not recreate the original IPFS storage layer.

Can a reviewer tell whether a file matches the one submitted? The browser hashes a sample file locally. A Solidity registry records its fingerprint and whether a second account has reviewed it. No document bytes are uploaded.

## Try it in two minutes

Use Node.js 24 and npm. From the project directory:

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:3200 and select a small, synthetic text file. Choose **Lawyer · File**, then **Judge · Review**. Verify the same file again to see **Reviewed**. Change a single character, save and reselect it. The new fingerprint should show **Unknown digest**. Renaming the file alone leaves the fingerprint unchanged.

## Code tour

| Question | Where to look |
| --- | --- |
| How are role checks enforced? | [Registry.sol](Registry.sol) binds the deploying account and a different reviewer to a three-state lifecycle. |
| How is a transaction confirmed? | [server.js](server.js) compiles the contract, deploys it to a local Ganache chain and waits for receipts. |
| What leaves the browser? | [index.html](index.html) uses Web Crypto to send only a SHA-256 digest. |
| How are negative cases tested? | [registry.test.js](registry.test.js) checks wrong roles, duplicate filing, invalid transitions and modified input. |

## Scope

Both simulated wallets are controlled by one local server. The contract distinguishes accounts, but the demo lets one visitor act as both. Restarting resets the chain. Ganache may fall back to JavaScript bindings. No public chain, real credentials, wallet extension or funds are needed. Use synthetic data only. A matching fingerprint does not establish ownership or legal validity.
