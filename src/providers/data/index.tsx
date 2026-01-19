import graphqlDataProvider, { 
    GraphQLClient,
    liveProvider as graphqlLiveProvider
 } from "@refinedev/nestjs-query";
import { fetchWrapper } from "./fetch-wrapper";
import { createClient } from "graphql-ws";

export const API_BASE_URL = 'https://api.crm.refine.dev'
export const API_URL = `${API_BASE_URL}/graphql`
export const WS_URL = 'wss://api.crm.refine.dev/graphql'

export const client = new GraphQLClient(API_URL, {
    fetch: (url: string, options: RequestInit) => {
        try {
            return fetchWrapper(url, options);
        } catch (error) {
            return Promise.reject(error as Error);
        }
    }
});

const baseWsClient = typeof window !== 'undefined' 
? createClient({
    url: WS_URL,
    connectionParams: () => {
        const accessToken = localStorage.getItem('access_token');
        return {
            headers: {
                authorization: `Bearer ${accessToken}`,
            },
        };
    },
}) : undefined;

export const wsClient = baseWsClient ? {
    ...baseWsClient,
    subscribe: (payload: any, sink: any) => {
        const wrappedSink = {
            ...sink,
            next: (message: any) => {
                try {
                    if (!message || typeof message !== 'object') {
                        return;
                    }

                    if (message.data && typeof message.data === 'object') {
                        const dataKeys = Object.keys(message.data);
                        if (dataKeys.length > 0) {
                            const hasValidData = dataKeys.some(key => message.data[key] !== undefined);
                            if (hasValidData) {
                                sink.next(message);
                            }
                        }
                    }
                } catch (error) {
                    console.error('[WebSocket] Message validation error:', error);
                }
            },
            error: (error: any) => {
                console.error('[WebSocket] Subscription error:', error);
                if (sink.error) {
                    sink.error(error);
                }
            },
            complete: () => {
                if (sink.complete) {
                    sink.complete();
                }
            }
        };
        
        return baseWsClient.subscribe(payload, wrappedSink);
    },
    dispose: baseWsClient.dispose,
    terminate: baseWsClient.terminate,
} as any : undefined;

export const dataProvider = graphqlDataProvider(client);

const baseLiveProvider = wsClient ? graphqlLiveProvider(wsClient) : undefined;

export const liveProvider = baseLiveProvider ? {
    subscribe: (options: any) => {
        const wrappedCallback = (data: any) => {
            try {
                if (data !== undefined && data !== null) {
                    options.callback(data);
                }
            } catch (error) {
                console.error('[LiveProvider] Subscription callback error:', error);
            }
        };

        return baseLiveProvider.subscribe({
            ...options,
            callback: wrappedCallback,
        });
    },
    unsubscribe: baseLiveProvider.unsubscribe,
} : undefined;