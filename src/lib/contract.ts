import {
  Contract,
  SorobanRpc,
  TransactionBuilder,
  Transaction,
  BASE_FEE,
  nativeToScVal,
  scValToNative,
} from "@stellar/stellar-sdk";
import type { xdr } from "@stellar/stellar-sdk";
import type { AspirantProfile } from "@/types";
import { NETWORK_PASSPHRASE } from "@/lib/network";

const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL!;
const CONTRACT_ID = process.env.NEXT_PUBLIC_CONTRACT_ID!;

// Lazy-initialised so missing env vars don't crash at module load during build
let _server: SorobanRpc.Server | null = null;
let _contract: Contract | null = null;

function getServer() {
  if (!_server) _server = new SorobanRpc.Server(RPC_URL);
  return _server;
}

function getContract() {
  if (!_contract) _contract = new Contract(CONTRACT_ID);
  return _contract;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

async function buildAndSimulate(
  sourcePublicKey: string,
  method: string,
  args: xdr.ScVal[]
): Promise<Transaction> {
  const server = getServer();
  const account = await server.getAccount(sourcePublicKey);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(getContract().call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(sim)) throw new Error(sim.error);
  return SorobanRpc.assembleTransaction(tx, sim).build() as Transaction;
}

/** Submit a signed XDR string and wait for confirmation. */
export async function submitTransaction(signedXdr: string): Promise<void> {
  const server = getServer();
  const tx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE) as Transaction;
  const res = await server.sendTransaction(tx);
  if (res.status === "ERROR") throw new Error(res.errorResult?.result().toString());

  // Poll until confirmed
  let attempts = 0;
  while (attempts < 20) {
    await new Promise((r) => setTimeout(r, 1500));
    const poll = await server.getTransaction(res.hash);
    if (poll.status === SorobanRpc.Api.GetTransactionStatus.SUCCESS) return;
    if (poll.status === SorobanRpc.Api.GetTransactionStatus.FAILED)
      throw new Error("Transaction failed on-chain");
    attempts++;
  }
  throw new Error("Transaction confirmation timed out");
}

/** Simulate a read-only call without needing a funded account. */
async function simulateReadOnly(
  method: string,
  args: xdr.ScVal[]
): Promise<xdr.ScVal | undefined> {
  const server = getServer();
  // Use a well-known testnet account as a dummy source for read-only sims
  const DUMMY = "GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN";
  const account = await server.getAccount(DUMMY);
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(getContract().call(method, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (SorobanRpc.Api.isSimulationError(sim)) throw new Error(sim.error);
  return (sim as SorobanRpc.Api.SimulateTransactionSuccessResponse).result?.retval;
}

// ── Mutations (return assembled tx for signing + submission) ─────────────────

export async function registerProfile(
  player: string,
  sport: string,
  position: string,
  age: number,
  ipfsHash: string
): Promise<Transaction> {
  return buildAndSimulate(player, "register_profile", [
    nativeToScVal(player, { type: "address" }),
    nativeToScVal(sport, { type: "symbol" }),
    nativeToScVal(position, { type: "symbol" }),
    nativeToScVal(age, { type: "u32" }),
    nativeToScVal(ipfsHash, { type: "string" }),
  ]);
}

export async function updateProfile(
  player: string,
  ipfsHash: string
): Promise<Transaction> {
  return buildAndSimulate(player, "update_profile", [
    nativeToScVal(player, { type: "address" }),
    nativeToScVal(ipfsHash, { type: "string" }),
  ]);
}

export async function initiateContact(
  scout: string,
  player: string
): Promise<Transaction> {
  return buildAndSimulate(scout, "initiate_contact", [
    nativeToScVal(scout, { type: "address" }),
    nativeToScVal(player, { type: "address" }),
  ]);
}

// ── Read-only queries (no account needed from caller) ────────────────────────

export async function getProfile(player: string): Promise<AspirantProfile> {
  const retval = await simulateReadOnly("get_profile", [
    nativeToScVal(player, { type: "address" }),
  ]);
  if (!retval) throw new Error("No profile found");
  return scValToNative(retval) as AspirantProfile;
}

export async function hasContacted(
  scout: string,
  player: string
): Promise<boolean> {
  const retval = await simulateReadOnly("has_contacted", [
    nativeToScVal(scout, { type: "address" }),
    nativeToScVal(player, { type: "address" }),
  ]);
  return retval ? (scValToNative(retval) as boolean) : false;
}

export async function isVerifiedScout(scout: string): Promise<boolean> {
  const retval = await simulateReadOnly("is_verified_scout", [
    nativeToScVal(scout, { type: "address" }),
  ]);
  return retval ? (scValToNative(retval) as boolean) : false;
}
