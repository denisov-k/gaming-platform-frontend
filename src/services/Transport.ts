import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import Config from './Config';

type UnauthorizedHandler = () => void;

/**
 * Http transport
 * @param {object} options дефолтные настройки @default {} @see https://www.npmjs.com/package/axios
 */
export default class ServiceTransport {
    private axios: AxiosInstance;
    private static unauthorizedHandler: UnauthorizedHandler | null = null;

    constructor(options?: AxiosRequestConfig) {
        this.axios = axios.create(options);
        this.axios.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error?.response?.status === 401 && ServiceTransport.unauthorizedHandler) {
                    ServiceTransport.unauthorizedHandler();
                }

                return Promise.reject(error);
            }
        );
    }

    static setUnauthorizedHandler(handler: UnauthorizedHandler | null) {
        ServiceTransport.unauthorizedHandler = handler;
    }

    /**
     * Создает новый http request
     * @param {string} url                  ссылка api метода @example '/user/edit'
     * @param {object} params               params @default {}
     * @param {function} responseHandler    custom response handler,который орабатывает response @default null @example (response) => { return response.data; }
     * @param {string} method               method @default 'get'
     * @param {object} options              request options @default {} @see https://www.npmjs.com/package/axios
     * @return {Promise}                    promise, имеет параметр 'id' для отмены request @see this.cancelRequest()
     */
    request(
        url: string,
        params: object = {},
        method: string = 'get',
        options: AxiosRequestConfig = {}
    ): Promise<any> {
        const request: AxiosRequestConfig = {
            method,
            baseURL: Config.data.api.http.baseURL,
            url,
            withCredentials: true,
            params: {},
            data: {},
            ...options
        };

        request[method === 'get' ? 'params' : 'data'] = params;

        return this.axios.request(request)
    }
}
