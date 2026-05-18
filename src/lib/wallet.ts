import {
  isConnected,
  getPublicKey,
  signTransaction,
} from "@stellar/freighter-api";

export async function checkFreighterInstalled(): Promise<boolean> {
  const result = await isConnected();
  return result.isConnected;
}

export async function connectWallet(): Promise<string> {
  const installed = await checkFreighterInstalled();
  if (!installed) throw new Error("Freighter wallet not installed");
  const result = await getPublicKey();
  if (result.error) throw new Error(result.error);
  return result.publicKey;
}

export async function signTx(xdr: string, network: string): Promise<string> {
  const result = await signTransaction(xdr, { networkPassphrase: network });
  if (result.error) throw new Error(result.error);
  return result.signedTxXdr;
}
