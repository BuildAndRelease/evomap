import axios, { AxiosInstance, AxiosError } from 'axios';
import axiosRetry from 'axios-retry';
import { Config } from '../../config/Config';
import { NetworkError, ProtocolError } from '../../core/errors';
import { createLogger } from '../logging/Logger';

const logger = createLogger('HttpClient');

export class HttpClient {
  private client: AxiosInstance;

  constructor(config: Config) {
    this.client = axios.create({
      baseURL: config.hubUrl,
      timeout: config.hubTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.client.interceptors.request.use((requestConfig) => {
      logger.debug('HTTP Request', {
        method: requestConfig.method,
        url: requestConfig.url,
      });
      return requestConfig;
    });

    this.client.interceptors.response.use(
      (response) => {
        logger.debug('HTTP Response', {
          status: response.status,
          data: response.data,
        });
        return response;
      },
      (error: AxiosError) => {
        if (error.code === 'ECONNABORTED') {
          throw new NetworkError('Request timeout', { timeout: config.hubTimeout });
        }
        if (!error.response) {
          throw new NetworkError('Network error - no response received', {
            message: error.message,
          });
        }
        logger.error('HTTP Error Response', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
        });
        throw new ProtocolError(
          (error.response.data as any)?.message || 'Protocol error',
          { statusCode: error.response.status, data: error.response.data }
        );
      }
    );

    axiosRetry(this.client, {
      retries: config.httpRetryAttempts,
      retryDelay: (retryCount) => {
        const delay = config.httpRetryDelay * Math.pow(2, retryCount - 1);
        logger.debug(`Retry attempt ${retryCount}, waiting ${delay}ms`);
        return delay;
      },
      retryCondition: (error) => {
        return (
          axiosRetry.isNetworkOrIdempotentRequestError(error) ||
          error.response?.status === 429
        );
      },
    });
  }

  async post<T>(endpoint: string, data: unknown): Promise<T> {
    const response = await this.client.post<T>(endpoint, data);
    return response.data;
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await this.client.get<T>(endpoint);
    return response.data;
  }
}
