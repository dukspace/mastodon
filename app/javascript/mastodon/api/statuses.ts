import api, {
  apiRequestDelete,
  apiRequestPut,
  getAsyncRefreshHeader,
} from 'mastodon/api';
import type {
  ApiContextJSON,
  ApiStatusJSON,
} from 'mastodon/api_types/statuses';

import type { ApiQuotePolicy } from '../api_types/quotes';

export const apiGetContext = async (statusId: string) => {
  const response = await api().request<ApiContextJSON>({
    method: 'GET',
    url: `/api/v1/statuses/${statusId}/context`,
  });

  return {
    context: response.data,
    refresh: getAsyncRefreshHeader(response),
  };
};

export const apiSetQuotePolicy = async (
  statusId: string,
  policy: ApiQuotePolicy,
) => {
  return apiRequestPut<ApiStatusJSON>(
    `v1/statuses/${statusId}/interaction_policy`,
    {
      quote_approval_policy: policy,
    },
  );
};

const reactionPath = (statusId: string, name: string, domain?: string) => {
  const emoji = domain ? `${name}@${domain}` : name;
  return `v1/statuses/${statusId}/emoji_reactions/${encodeURIComponent(emoji)}` as const;
};

export const apiPutStatusReaction = async (
  statusId: string,
  name: string,
  domain?: string,
) => apiRequestPut<ApiStatusJSON>(reactionPath(statusId, name, domain));

export const apiDeleteStatusReaction = async (
  statusId: string,
  name: string,
  domain?: string,
) => apiRequestDelete<ApiStatusJSON>(reactionPath(statusId, name, domain));
