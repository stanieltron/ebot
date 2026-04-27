import dotenv from 'dotenv';
dotenv.config();

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required env var: ${name} — copy .env.example to .env`);
  return value;
};

const validateUrl = (url, protocol) => {
  if (!url.startsWith(protocol)) {
    throw new Error(`Invalid URL: ${url}. Must start with ${protocol}`);
  }
  return url;
};

export const config = {
  port: parseInt(process.env.PORT ?? '3000', 10),
  localtunnelSubdomain: process.env.LOCALTUNNEL_SUBDOMAIN || null,

  rpc: {
    wsUrl:    validateUrl(process.env.WS_RPC_URL  ?? 'ws://localhost:8545', 'ws'),
    httpUrl:  validateUrl(process.env.HTTP_RPC_URL ?? 'http://localhost:8545', 'http'),
    infuraFs: validateUrl(requireEnv('INFURA_FS_URL'), 'http'),
    infuraBs: validateUrl(requireEnv('INFURA_BS_URL'), 'http'),
  },

  wallets: {
    fsKeystorePath: process.env.FS_WALLET_PATH ?? 'wallets/wallet.json',
    bsKeystorePath: process.env.BS_WALLET_PATH ?? 'wallets/walletbs.json',
    fsPassword: requireEnv('FS_WALLET_PASSWORD'),
    bsPassword: requireEnv('BS_WALLET_PASSWORD'),
  },

  gasStation: {
    apiKey:        process.env.ETH_GAS_STATION_API_KEY ?? '',
    pollIntervalMs: parseInt(process.env.GAS_POLL_INTERVAL_MS ?? '60000', 10),
  },
};
