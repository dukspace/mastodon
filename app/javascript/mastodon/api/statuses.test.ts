import { apiRequestDelete, apiRequestPut } from 'mastodon/api';

import { apiDeleteStatusReaction, apiPutStatusReaction } from './statuses';

vi.mock('mastodon/api', () => ({
  apiRequestDelete: vi.fn(),
  apiRequestPut: vi.fn(),
}));

describe('status reactions', () => {
  test('encodes a Unicode sequence as one path segment', async () => {
    await apiPutStatusReaction('12', '👩🏽‍💻');
    expect(apiRequestPut).toHaveBeenCalledWith(
      `v1/statuses/12/emoji_reactions/${encodeURIComponent('👩🏽‍💻')}`,
    );
  });

  test('removes only the selected remote shortcode', async () => {
    await apiDeleteStatusReaction('12', 'cat', 'remote.example');
    expect(apiRequestDelete).toHaveBeenCalledWith(
      'v1/statuses/12/emoji_reactions/cat%40remote.example',
    );
  });
});
