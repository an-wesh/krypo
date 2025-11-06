import axios from 'axios';

const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || '';
const BSCSCAN_API_KEY = process.env.BSCSCAN_API_KEY || '';

export const etherscanApi = {
  async getRecentTransactions(address: string, blockchain: 'ethereum' | 'bsc' = 'ethereum') {
    const baseUrl = blockchain === 'ethereum'
      ? 'https://api.etherscan.io/api'
      : 'https://api.bscscan.com/api';

    const apiKey = blockchain === 'ethereum' ? ETHERSCAN_API_KEY : BSCSCAN_API_KEY;

    if (!apiKey) {
      console.warn(`${blockchain.toUpperCase()} API key not configured`);
      return [];
    }

    try {
      const response = await axios.get(baseUrl, {
        params: {
          module: 'account',
          action: 'txlist',
          address,
          startblock: 0,
          endblock: 99999999,
          page: 1,
          offset: 10,
          sort: 'desc',
          apikey: apiKey,
        },
      });

      if (response.data.status === '1') {
        return response.data.result;
      }
      return [];
    } catch (error) {
      console.error(`${blockchain} API error:`, error);
      return [];
    }
  },

  async getTokenTransfers(contractAddress: string, blockchain: 'ethereum' | 'bsc' = 'ethereum') {
    const baseUrl = blockchain === 'ethereum'
      ? 'https://api.etherscan.io/api'
      : 'https://api.bscscan.com/api';

    const apiKey = blockchain === 'ethereum' ? ETHERSCAN_API_KEY : BSCSCAN_API_KEY;

    if (!apiKey) {
      return [];
    }

    try {
      const response = await axios.get(baseUrl, {
        params: {
          module: 'account',
          action: 'tokentx',
          contractaddress: contractAddress,
          page: 1,
          offset: 20,
          sort: 'desc',
          apikey: apiKey,
        },
      });

      if (response.data.status === '1') {
        return response.data.result;
      }
      return [];
    } catch (error) {
      console.error(`${blockchain} token transfer error:`, error);
      return [];
    }
  },
};

export async function detectWhaleTransactions(
  contractAddress: string,
  thresholdUSD: number = 100000,
  blockchain: 'ethereum' | 'bsc' = 'ethereum'
) {
  const transfers = await etherscanApi.getTokenTransfers(contractAddress, blockchain);

  return transfers.filter((tx: any) => {
    const valueInTokens = parseInt(tx.value) / Math.pow(10, parseInt(tx.tokenDecimal));
    const estimatedUSD = valueInTokens * 1;
    return estimatedUSD >= thresholdUSD;
  });
}
