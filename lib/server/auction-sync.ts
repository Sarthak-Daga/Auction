
import type { AuctionState } from "@/lib/types";

type AuctionListener = (state: AuctionState) => void;

type AuctionSyncStore = {
  state: AuctionState | null;
  listeners: Set<AuctionListener>;
};

// Keep one shared store across server-side module reloads.
const globalForAuction = globalThis as typeof globalThis & {
  auctionSyncStore?: AuctionSyncStore;
};

const store =
  globalForAuction.auctionSyncStore ??
  (globalForAuction.auctionSyncStore = {
    state: null,
    listeners: new Set<AuctionListener>(),
  });

export function getAuctionState() {
  return store.state;
}

export function publishAuctionState(state: AuctionState) {
  store.state = state;

  for (const listener of store.listeners) {
    listener(state);
  }
}

export function subscribeToAuctionState(listener: AuctionListener) {
  store.listeners.add(listener);

  return () => {
    store.listeners.delete(listener);
  };
}
