# DataXAPI

Community submission (`owner: community`), not submitted by DataXAPI.

## Docs

- [Authentication](https://dataxapi.com/docs/authentication/): create a key in
  [Console → Keys](https://dataxapi.com/console/keys/) and copy it when shown.
  Sprites sends `Authorization: Bearer <key>` to `https://api.dataxapi.com`.
  An empty scope list allows all endpoints; the probe works with any scope.
- Probe: `GET /v1/account`, documented under "What a key may do" on the
  [Authentication](https://dataxapi.com/docs/authentication/) page and as
  `account.get` in the [OpenAPI spec](https://dataxapi.com/openapi.json). It
  "answers for the key that asks" and is free, so it needs no scope, balance
  or budget, and it does not depend on any third-party post existing. It
  returns the balance, the key's budget and scopes and the rate limit
  (`Account` schema). The free catalog accepts anonymous calls and does not
  check the key; the cheapest data call (`GET /v1/x/posts/get`, $0.0003) is
  billed, needs `x.posts.get` in the key's scope and gives a billable 404 if
  the post is gone. A 200 must have `code: "ok"`, a nonempty `request_id`, a
  string `data.balance`, `data.currency` equal to `USD`, an object at
  `data.rate` and no top-level `message`.
- [Errors](https://dataxapi.com/docs/errors/) include `code`, `message`,
  `charged`, `retry` and `retry_after_seconds`. A bad key gives 401
  `unauthorized` (built-in `invalid_api_key`). A 403 `key_scope_denied` or
  402 `key_budget_exceeded` or `insufficient_balance` does not mean a bad key.
- [Billing](https://dataxapi.com/docs/billing/): pages are billed separately,
  by call, item or call plus speech recognition. Some empty pages and missing
  objects cost money. `X-Max-Price` caps the charge and `Idempotency-Key`
  deduplicates identical retries for 24 hours. Only these optional request
  headers are forwarded.
- [Rate limits](https://dataxapi.com/docs/rate-limits/) apply across keys:
  normally 1 request/s and 2 concurrent calls on trial, 5/s and 10 concurrent
  after topping up. Sprites forwards `Retry-After` on throttling and
  `X-RateLimit-Limit`, `X-RateLimit-Remaining` and `X-RateLimit-Reset`.
- Routes: stable platform GETs in the [catalog](https://api.dataxapi.com/v1/catalog/capabilities)
  and OpenAPI, listed below. User and member lists read public platform data;
  they cannot administer DataXAPI users or memberships. Preview contracts can
  change. Batch POSTs and `/v1/collect` can multiply spending, and `/v1/collections`
  reads stored results. These are omitted, as are key management, `/v1/usage`,
  `/v1/calls` and `/v1/runs` (usage, call history and runs) and the keyless
  `/v1/catalog` routes. `GET /v1/account` is forwarded because it is the
  probe; it is a free read and changes nothing.

| Route | Docs |
| --- | --- |
| `GET /v1/account` | [Authentication: What a key may do](https://dataxapi.com/docs/authentication/) |
| `GET /v1/bilibili/backup/users/videos/list` | [Bilibili user videos (backup)](https://dataxapi.com/apis/bilibili/backup/users/videos/list/) |
| `GET /v1/bilibili/comments/replies/list` | [Bilibili comment replies](https://dataxapi.com/apis/bilibili/comments/replies/list/) |
| `GET /v1/bilibili/trends/list` | [Bilibili hot searches](https://dataxapi.com/apis/bilibili/trends/list/) |
| `GET /v1/bilibili/users/get` | [Bilibili user profile](https://dataxapi.com/apis/bilibili/users/get/) |
| `GET /v1/bilibili/users/search` | [Bilibili user search](https://dataxapi.com/apis/bilibili/users/search/) |
| `GET /v1/bilibili/users/videos/list` | [Bilibili user videos](https://dataxapi.com/apis/bilibili/users/videos/list/) |
| `GET /v1/bilibili/videos/comments/list` | [Bilibili video comments](https://dataxapi.com/apis/bilibili/videos/comments/list/) |
| `GET /v1/bilibili/videos/get` | [Bilibili video detail](https://dataxapi.com/apis/bilibili/videos/get/) |
| `GET /v1/bilibili/videos/media/get` | [Bilibili video downloader](https://dataxapi.com/apis/bilibili/videos/media/get/) |
| `GET /v1/bilibili/videos/search` | [Bilibili video search](https://dataxapi.com/apis/bilibili/videos/search/) |
| `GET /v1/bilibili/videos/transcript/get` | [Bilibili video transcript (video to text)](https://dataxapi.com/apis/bilibili/videos/transcript/get/) |
| `GET /v1/bilibili/videos/trending` | [Bilibili popular videos](https://dataxapi.com/apis/bilibili/videos/trending/) |
| `GET /v1/douyin/backup/users/videos/list` | [Douyin user videos (backup)](https://dataxapi.com/apis/douyin/backup/users/videos/list/) |
| `GET /v1/douyin/backup/videos/search` | [Douyin video search (backup)](https://dataxapi.com/apis/douyin/backup/videos/search/) |
| `GET /v1/douyin/comments/replies/list` | [Douyin comment replies](https://dataxapi.com/apis/douyin/comments/replies/list/) |
| `GET /v1/douyin/hashtags/videos/list` | [Douyin hashtag videos](https://dataxapi.com/apis/douyin/hashtags/videos/list/) |
| `GET /v1/douyin/index/creators/videos/list` | [Douyin trend-index creator top videos](https://dataxapi.com/apis/douyin/index/creators/videos/list/) |
| `GET /v1/douyin/index/trends/list` | [Douyin trend-index live hot topics](https://dataxapi.com/apis/douyin/index/trends/list/) |
| `GET /v1/douyin/index/videos/search` | [Douyin trend-index keyword hot videos](https://dataxapi.com/apis/douyin/index/videos/search/) |
| `GET /v1/douyin/lives/search` | [Douyin live search](https://dataxapi.com/apis/douyin/lives/search/) |
| `GET /v1/douyin/music/get` | [Douyin music detail](https://dataxapi.com/apis/douyin/music/get/) |
| `GET /v1/douyin/music/search` | [Douyin music search](https://dataxapi.com/apis/douyin/music/search/) |
| `GET /v1/douyin/trends/list` | [Douyin hot search board](https://dataxapi.com/apis/douyin/trends/list/) |
| `GET /v1/douyin/users/get` | [Douyin user profile](https://dataxapi.com/apis/douyin/users/get/) |
| `GET /v1/douyin/users/search` | [Douyin user search](https://dataxapi.com/apis/douyin/users/search/) |
| `GET /v1/douyin/users/videos/list` | [Douyin user videos](https://dataxapi.com/apis/douyin/users/videos/list/) |
| `GET /v1/douyin/videos/comments/list` | [Douyin video comments](https://dataxapi.com/apis/douyin/videos/comments/list/) |
| `GET /v1/douyin/videos/get` | [Douyin video detail](https://dataxapi.com/apis/douyin/videos/get/) |
| `GET /v1/douyin/videos/media/get` | [Douyin video downloader, no watermark](https://dataxapi.com/apis/douyin/videos/media/get/) |
| `GET /v1/douyin/videos/metrics` | [Douyin video play count](https://dataxapi.com/apis/douyin/videos/metrics/) |
| `GET /v1/douyin/videos/related` | [Douyin related videos](https://dataxapi.com/apis/douyin/videos/related/) |
| `GET /v1/douyin/videos/search` | [Douyin video search](https://dataxapi.com/apis/douyin/videos/search/) |
| `GET /v1/douyin/videos/transcript/get` | [Douyin video transcript (video to text)](https://dataxapi.com/apis/douyin/videos/transcript/get/) |
| `GET /v1/douyin/videos/trending` | [Douyin trending videos](https://dataxapi.com/apis/douyin/videos/trending/) |
| `GET /v1/douyin/xingtu/videos/get` | [Douyin Xingtu video report: plays and completion rate](https://dataxapi.com/apis/douyin/xingtu/videos/get/) |
| `GET /v1/facebook/groups/posts/list` | [Facebook group posts](https://dataxapi.com/apis/facebook/groups/posts/list/) |
| `GET /v1/facebook/pages/get` | [Facebook page profile](https://dataxapi.com/apis/facebook/pages/get/) |
| `GET /v1/facebook/pages/posts/list` | [Facebook page posts](https://dataxapi.com/apis/facebook/pages/posts/list/) |
| `GET /v1/facebook/pages/reels/list` | [Facebook page reels](https://dataxapi.com/apis/facebook/pages/reels/list/) |
| `GET /v1/facebook/posts/comments/list` | [Facebook post comments](https://dataxapi.com/apis/facebook/posts/comments/list/) |
| `GET /v1/facebook/posts/get` | [Facebook post detail](https://dataxapi.com/apis/facebook/posts/get/) |
| `GET /v1/facebook/posts/transcript/get` | [Facebook video transcript](https://dataxapi.com/apis/facebook/posts/transcript/get/) |
| `GET /v1/instagram/comments/replies/list` | [Instagram comment replies](https://dataxapi.com/apis/instagram/comments/replies/list/) |
| `GET /v1/instagram/hashtags/posts/list` | [Instagram hashtag posts](https://dataxapi.com/apis/instagram/hashtags/posts/list/) |
| `GET /v1/instagram/locations/posts/list` | [Instagram location posts](https://dataxapi.com/apis/instagram/locations/posts/list/) |
| `GET /v1/instagram/posts/comments/list` | [Instagram post comments](https://dataxapi.com/apis/instagram/posts/comments/list/) |
| `GET /v1/instagram/posts/get` | [Instagram post detail](https://dataxapi.com/apis/instagram/posts/get/) |
| `GET /v1/instagram/posts/likers/list` | [Instagram post likers](https://dataxapi.com/apis/instagram/posts/likers/list/) |
| `GET /v1/instagram/posts/media/get` | [Instagram video and photo downloader](https://dataxapi.com/apis/instagram/posts/media/get/) |
| `GET /v1/instagram/posts/transcript/get` | [Instagram video transcript](https://dataxapi.com/apis/instagram/posts/transcript/get/) |
| `GET /v1/instagram/reels/search` | [Instagram reels search](https://dataxapi.com/apis/instagram/reels/search/) |
| `GET /v1/instagram/users/followers/list` | [Instagram followers](https://dataxapi.com/apis/instagram/users/followers/list/) |
| `GET /v1/instagram/users/following/list` | [Instagram following](https://dataxapi.com/apis/instagram/users/following/list/) |
| `GET /v1/instagram/users/get` | [Instagram user profile](https://dataxapi.com/apis/instagram/users/get/) |
| `GET /v1/instagram/users/posts/list` | [Instagram user posts](https://dataxapi.com/apis/instagram/users/posts/list/) |
| `GET /v1/instagram/users/related` | [Instagram similar accounts](https://dataxapi.com/apis/instagram/users/related/) |
| `GET /v1/instagram/users/search` | [Instagram user search](https://dataxapi.com/apis/instagram/users/search/) |
| `GET /v1/instagram/users/stories/list` | [Instagram user stories](https://dataxapi.com/apis/instagram/users/stories/list/) |
| `GET /v1/instagram/users/tagged_posts/list` | [Instagram tagged posts](https://dataxapi.com/apis/instagram/users/tagged_posts/list/) |
| `GET /v1/kuaishou/comments/replies/list` | [Kuaishou comment replies](https://dataxapi.com/apis/kuaishou/comments/replies/list/) |
| `GET /v1/kuaishou/trends/list` | [Kuaishou hot list](https://dataxapi.com/apis/kuaishou/trends/list/) |
| `GET /v1/kuaishou/users/get` | [Kuaishou user profile](https://dataxapi.com/apis/kuaishou/users/get/) |
| `GET /v1/kuaishou/users/search` | [Kuaishou user search](https://dataxapi.com/apis/kuaishou/users/search/) |
| `GET /v1/kuaishou/users/videos/list` | [Kuaishou user videos](https://dataxapi.com/apis/kuaishou/users/videos/list/) |
| `GET /v1/kuaishou/videos/comments/list` | [Kuaishou video comments](https://dataxapi.com/apis/kuaishou/videos/comments/list/) |
| `GET /v1/kuaishou/videos/get` | [Kuaishou video detail](https://dataxapi.com/apis/kuaishou/videos/get/) |
| `GET /v1/kuaishou/videos/media/get` | [Kuaishou video downloader](https://dataxapi.com/apis/kuaishou/videos/media/get/) |
| `GET /v1/kuaishou/videos/search` | [Kuaishou video search](https://dataxapi.com/apis/kuaishou/videos/search/) |
| `GET /v1/kuaishou/videos/transcript/get` | [Kuaishou video transcript (video to text)](https://dataxapi.com/apis/kuaishou/videos/transcript/get/) |
| `GET /v1/linkedin/companies/get` | [LinkedIn company page](https://dataxapi.com/apis/linkedin/companies/get/) |
| `GET /v1/linkedin/companies/posts/list` | [LinkedIn company posts](https://dataxapi.com/apis/linkedin/companies/posts/list/) |
| `GET /v1/linkedin/companies/search` | [LinkedIn company search](https://dataxapi.com/apis/linkedin/companies/search/) |
| `GET /v1/linkedin/posts/comments/list` | [LinkedIn post comments](https://dataxapi.com/apis/linkedin/posts/comments/list/) |
| `GET /v1/linkedin/posts/get` | [LinkedIn post detail](https://dataxapi.com/apis/linkedin/posts/get/) |
| `GET /v1/linkedin/posts/search` | [LinkedIn post search](https://dataxapi.com/apis/linkedin/posts/search/) |
| `GET /v1/linkedin/posts/transcript/get` | [LinkedIn video transcript](https://dataxapi.com/apis/linkedin/posts/transcript/get/) |
| `GET /v1/linkedin/users/get` | [LinkedIn profile](https://dataxapi.com/apis/linkedin/users/get/) |
| `GET /v1/linkedin/users/posts/list` | [LinkedIn profile posts](https://dataxapi.com/apis/linkedin/users/posts/list/) |
| `GET /v1/meta/ads/transcript/get` | [Meta ad video transcript](https://dataxapi.com/apis/meta/ads/transcript/get/) |
| `GET /v1/pinterest/pins/get` | [Pinterest pin detail](https://dataxapi.com/apis/pinterest/pins/get/) |
| `GET /v1/pinterest/pins/search` | [Pinterest pin search](https://dataxapi.com/apis/pinterest/pins/search/) |
| `GET /v1/reddit/posts/comments/list` | [Reddit post comments](https://dataxapi.com/apis/reddit/posts/comments/list/) |
| `GET /v1/reddit/posts/get` | [Reddit post detail](https://dataxapi.com/apis/reddit/posts/get/) |
| `GET /v1/reddit/posts/search` | [Reddit post search](https://dataxapi.com/apis/reddit/posts/search/) |
| `GET /v1/reddit/posts/transcript/get` | [Reddit video transcript](https://dataxapi.com/apis/reddit/posts/transcript/get/) |
| `GET /v1/reddit/posts/trending` | [Reddit popular posts](https://dataxapi.com/apis/reddit/posts/trending/) |
| `GET /v1/reddit/subreddits/posts/list` | [Reddit community posts](https://dataxapi.com/apis/reddit/subreddits/posts/list/) |
| `GET /v1/reddit/subreddits/posts/search` | [Reddit community search](https://dataxapi.com/apis/reddit/subreddits/posts/search/) |
| `GET /v1/reddit/trends/list` | [Reddit trending searches](https://dataxapi.com/apis/reddit/trends/list/) |
| `GET /v1/reddit/users/comments/list` | [Reddit user comments](https://dataxapi.com/apis/reddit/users/comments/list/) |
| `GET /v1/reddit/users/get` | [Reddit user profile](https://dataxapi.com/apis/reddit/users/get/) |
| `GET /v1/reddit/users/posts/list` | [Reddit user posts](https://dataxapi.com/apis/reddit/users/posts/list/) |
| `GET /v1/telegram/channels/get` | [Telegram channel profile](https://dataxapi.com/apis/telegram/channels/get/) |
| `GET /v1/telegram/channels/messages/list` | [Telegram channel messages](https://dataxapi.com/apis/telegram/channels/messages/list/) |
| `GET /v1/telegram/messages/get` | [Telegram message detail](https://dataxapi.com/apis/telegram/messages/get/) |
| `GET /v1/threads/posts/get` | [Threads post detail](https://dataxapi.com/apis/threads/posts/get/) |
| `GET /v1/threads/posts/search` | [Threads post search](https://dataxapi.com/apis/threads/posts/search/) |
| `GET /v1/threads/users/get` | [Threads user profile](https://dataxapi.com/apis/threads/users/get/) |
| `GET /v1/threads/users/posts/list` | [Threads user posts](https://dataxapi.com/apis/threads/users/posts/list/) |
| `GET /v1/threads/users/search` | [Threads user search](https://dataxapi.com/apis/threads/users/search/) |
| `GET /v1/tieba/posts/search` | [Baidu Tieba post search](https://dataxapi.com/apis/tieba/posts/search/) |
| `GET /v1/tiktok/comments/replies/list` | [TikTok comment replies](https://dataxapi.com/apis/tiktok/comments/replies/list/) |
| `GET /v1/tiktok/hashtags/videos/list` | [TikTok hashtag videos](https://dataxapi.com/apis/tiktok/hashtags/videos/list/) |
| `GET /v1/tiktok/music/get` | [TikTok sound detail](https://dataxapi.com/apis/tiktok/music/get/) |
| `GET /v1/tiktok/music/videos/list` | [TikTok sound videos](https://dataxapi.com/apis/tiktok/music/videos/list/) |
| `GET /v1/tiktok/trends/list` | [TikTok trending hashtags](https://dataxapi.com/apis/tiktok/trends/list/) |
| `GET /v1/tiktok/users/followers/list` | [TikTok user followers](https://dataxapi.com/apis/tiktok/users/followers/list/) |
| `GET /v1/tiktok/users/following/list` | [TikTok user following](https://dataxapi.com/apis/tiktok/users/following/list/) |
| `GET /v1/tiktok/users/get` | [TikTok user profile](https://dataxapi.com/apis/tiktok/users/get/) |
| `GET /v1/tiktok/users/search` | [TikTok user search](https://dataxapi.com/apis/tiktok/users/search/) |
| `GET /v1/tiktok/users/videos/list` | [TikTok user videos](https://dataxapi.com/apis/tiktok/users/videos/list/) |
| `GET /v1/tiktok/videos/comments/list` | [TikTok video comments](https://dataxapi.com/apis/tiktok/videos/comments/list/) |
| `GET /v1/tiktok/videos/get` | [TikTok video detail](https://dataxapi.com/apis/tiktok/videos/get/) |
| `GET /v1/tiktok/videos/media/get` | [TikTok video downloader, no watermark](https://dataxapi.com/apis/tiktok/videos/media/get/) |
| `GET /v1/tiktok/videos/search` | [TikTok video search](https://dataxapi.com/apis/tiktok/videos/search/) |
| `GET /v1/tiktok/videos/transcript/get` | [TikTok video transcript](https://dataxapi.com/apis/tiktok/videos/transcript/get/) |
| `GET /v1/tiktok/videos/trending` | [TikTok For You feed sample](https://dataxapi.com/apis/tiktok/videos/trending/) |
| `GET /v1/toutiao/comments/replies/list` | [Toutiao comment replies](https://dataxapi.com/apis/toutiao/comments/replies/list/) |
| `GET /v1/toutiao/posts/comments/list` | [Toutiao comments](https://dataxapi.com/apis/toutiao/posts/comments/list/) |
| `GET /v1/toutiao/posts/get` | [Toutiao post details](https://dataxapi.com/apis/toutiao/posts/get/) |
| `GET /v1/toutiao/posts/search` | [Toutiao post search](https://dataxapi.com/apis/toutiao/posts/search/) |
| `GET /v1/toutiao/trends/list` | [Toutiao hot list](https://dataxapi.com/apis/toutiao/trends/list/) |
| `GET /v1/toutiao/users/get` | [Toutiao account profile](https://dataxapi.com/apis/toutiao/users/get/) |
| `GET /v1/toutiao/users/posts/list` | [Toutiao account posts](https://dataxapi.com/apis/toutiao/users/posts/list/) |
| `GET /v1/wechat/accounts/search` | [WeChat Official Account live search](https://dataxapi.com/apis/wechat/accounts/search/) |
| `GET /v1/wechat/backup/posts/search` | [WeChat Search articles and videos (backup)](https://dataxapi.com/apis/wechat/backup/posts/search/) |
| `GET /v1/wechat/posts/search` | [WeChat Search articles and videos](https://dataxapi.com/apis/wechat/posts/search/) |
| `GET /v1/wechat_channels/backup/users/get` | [WeChat Channels account profile (backup)](https://dataxapi.com/apis/wechat_channels/backup/users/get/) |
| `GET /v1/wechat_channels/backup/users/videos/list` | [WeChat Channels account videos (backup)](https://dataxapi.com/apis/wechat_channels/backup/users/videos/list/) |
| `GET /v1/wechat_channels/backup/videos/search` | [WeChat Channels video search (backup)](https://dataxapi.com/apis/wechat_channels/backup/videos/search/) |
| `GET /v1/wechat_channels/collections/videos/list` | [WeChat Channels collection videos](https://dataxapi.com/apis/wechat_channels/collections/videos/list/) |
| `GET /v1/wechat_channels/comments/replies/list` | [WeChat Channels comment replies](https://dataxapi.com/apis/wechat_channels/comments/replies/list/) |
| `GET /v1/wechat_channels/users/get` | [WeChat Channels account profile](https://dataxapi.com/apis/wechat_channels/users/get/) |
| `GET /v1/wechat_channels/users/live_replays/list` | [WeChat Channels live replays](https://dataxapi.com/apis/wechat_channels/users/live_replays/list/) |
| `GET /v1/wechat_channels/users/search` | [WeChat Channels account search](https://dataxapi.com/apis/wechat_channels/users/search/) |
| `GET /v1/wechat_channels/users/videos/list` | [WeChat Channels account videos](https://dataxapi.com/apis/wechat_channels/users/videos/list/) |
| `GET /v1/wechat_channels/videos/comments/list` | [WeChat Channels video comments](https://dataxapi.com/apis/wechat_channels/videos/comments/list/) |
| `GET /v1/wechat_channels/videos/get` | [WeChat Channels video detail](https://dataxapi.com/apis/wechat_channels/videos/get/) |
| `GET /v1/wechat_channels/videos/media/get` | [WeChat Channels video download](https://dataxapi.com/apis/wechat_channels/videos/media/get/) |
| `GET /v1/wechat_channels/videos/metrics` | [WeChat Channels video stats](https://dataxapi.com/apis/wechat_channels/videos/metrics/) |
| `GET /v1/wechat_channels/videos/search` | [WeChat Channels video search](https://dataxapi.com/apis/wechat_channels/videos/search/) |
| `GET /v1/wechat_channels/videos/transcript/get` | [WeChat Channels video transcript](https://dataxapi.com/apis/wechat_channels/videos/transcript/get/) |
| `GET /v1/wechat_mp/accounts/articles/list` | [WeChat Official Account articles](https://dataxapi.com/apis/wechat_mp/accounts/articles/list/) |
| `GET /v1/wechat_mp/accounts/get` | [WeChat Official Account profile](https://dataxapi.com/apis/wechat_mp/accounts/get/) |
| `GET /v1/wechat_mp/accounts/search` | [WeChat Official Account name search](https://dataxapi.com/apis/wechat_mp/accounts/search/) |
| `GET /v1/wechat_mp/articles/comments/list` | [WeChat Official Account article comments](https://dataxapi.com/apis/wechat_mp/articles/comments/list/) |
| `GET /v1/wechat_mp/articles/full/get` | [WeChat Official Account article with its stats](https://dataxapi.com/apis/wechat_mp/articles/full/get/) |
| `GET /v1/wechat_mp/articles/get` | [WeChat Official Account article detail](https://dataxapi.com/apis/wechat_mp/articles/get/) |
| `GET /v1/wechat_mp/articles/metrics` | [WeChat Official Account article stats](https://dataxapi.com/apis/wechat_mp/articles/metrics/) |
| `GET /v1/wechat_mp/articles/trending` | [WeChat Official Account low-follower viral articles](https://dataxapi.com/apis/wechat_mp/articles/trending/) |
| `GET /v1/wechat_mp/comments/replies/list` | [WeChat Official Account comment replies](https://dataxapi.com/apis/wechat_mp/comments/replies/list/) |
| `GET /v1/weibo/backup/trends/list` | [Weibo hot search board (backup)](https://dataxapi.com/apis/weibo/backup/trends/list/) |
| `GET /v1/weibo/comments/replies/list` | [Weibo comment replies](https://dataxapi.com/apis/weibo/comments/replies/list/) |
| `GET /v1/weibo/posts/comments/list` | [Weibo post comments](https://dataxapi.com/apis/weibo/posts/comments/list/) |
| `GET /v1/weibo/posts/get` | [Weibo post detail](https://dataxapi.com/apis/weibo/posts/get/) |
| `GET /v1/weibo/posts/likers/list` | [Weibo post likers](https://dataxapi.com/apis/weibo/posts/likers/list/) |
| `GET /v1/weibo/posts/media/get` | [Weibo video and image downloader](https://dataxapi.com/apis/weibo/posts/media/get/) |
| `GET /v1/weibo/posts/reposts/list` | [Weibo post reposts](https://dataxapi.com/apis/weibo/posts/reposts/list/) |
| `GET /v1/weibo/posts/search` | [Weibo realtime search](https://dataxapi.com/apis/weibo/posts/search/) |
| `GET /v1/weibo/posts/timerange/search` | [Weibo search by date](https://dataxapi.com/apis/weibo/posts/timerange/search/) |
| `GET /v1/weibo/posts/transcript/get` | [Weibo video transcript (video to text)](https://dataxapi.com/apis/weibo/posts/transcript/get/) |
| `GET /v1/weibo/trends/list` | [Weibo hot search board](https://dataxapi.com/apis/weibo/trends/list/) |
| `GET /v1/weibo/users/followers/list` | [Weibo user followers](https://dataxapi.com/apis/weibo/users/followers/list/) |
| `GET /v1/weibo/users/get` | [Weibo user profile](https://dataxapi.com/apis/weibo/users/get/) |
| `GET /v1/weibo/users/posts/list` | [Weibo user posts](https://dataxapi.com/apis/weibo/users/posts/list/) |
| `GET /v1/weibo/users/search` | [Weibo user search](https://dataxapi.com/apis/weibo/users/search/) |
| `GET /v1/x/communities/members/list` | [X community members](https://dataxapi.com/apis/x/communities/members/list/) |
| `GET /v1/x/communities/posts/list` | [X community posts](https://dataxapi.com/apis/x/communities/posts/list/) |
| `GET /v1/x/lists/followers/list` | [X list followers](https://dataxapi.com/apis/x/lists/followers/list/) |
| `GET /v1/x/lists/members/list` | [X list members](https://dataxapi.com/apis/x/lists/members/list/) |
| `GET /v1/x/lists/posts/list` | [X list posts](https://dataxapi.com/apis/x/lists/posts/list/) |
| `GET /v1/x/posts/article/get` | [X article detail](https://dataxapi.com/apis/x/posts/article/get/) |
| `GET /v1/x/posts/get` | [X post detail](https://dataxapi.com/apis/x/posts/get/) |
| `GET /v1/x/posts/quotes/list` | [X post quotes](https://dataxapi.com/apis/x/posts/quotes/list/) |
| `GET /v1/x/posts/replies/list` | [X post replies](https://dataxapi.com/apis/x/posts/replies/list/) |
| `GET /v1/x/posts/retweeters/list` | [X post retweeters](https://dataxapi.com/apis/x/posts/retweeters/list/) |
| `GET /v1/x/posts/search` | [X post search](https://dataxapi.com/apis/x/posts/search/) |
| `GET /v1/x/posts/transcript/get` | [X video transcript](https://dataxapi.com/apis/x/posts/transcript/get/) |
| `GET /v1/x/threads/posts/list` | [X thread context](https://dataxapi.com/apis/x/threads/posts/list/) |
| `GET /v1/x/trends/list` | [X trends](https://dataxapi.com/apis/x/trends/list/) |
| `GET /v1/x/users/followers/list` | [X user followers](https://dataxapi.com/apis/x/users/followers/list/) |
| `GET /v1/x/users/following/list` | [X user following](https://dataxapi.com/apis/x/users/following/list/) |
| `GET /v1/x/users/get` | [X user profile](https://dataxapi.com/apis/x/users/get/) |
| `GET /v1/x/users/mentions/list` | [X user mentions](https://dataxapi.com/apis/x/users/mentions/list/) |
| `GET /v1/x/users/posts/list` | [X user posts](https://dataxapi.com/apis/x/users/posts/list/) |
| `GET /v1/x/users/search` | [X user search](https://dataxapi.com/apis/x/users/search/) |
| `GET /v1/xiaohongshu/comments/replies/list` | [Xiaohongshu comment replies](https://dataxapi.com/apis/xiaohongshu/comments/replies/list/) |
| `GET /v1/xiaohongshu/images/search` | [Xiaohongshu image search](https://dataxapi.com/apis/xiaohongshu/images/search/) |
| `GET /v1/xiaohongshu/notes/comments/list` | [Xiaohongshu note comments](https://dataxapi.com/apis/xiaohongshu/notes/comments/list/) |
| `GET /v1/xiaohongshu/notes/get` | [Xiaohongshu note detail](https://dataxapi.com/apis/xiaohongshu/notes/get/) |
| `GET /v1/xiaohongshu/notes/media/get` | [RedNote (Xiaohongshu) image downloader, originals and live photos](https://dataxapi.com/apis/xiaohongshu/notes/media/get/) |
| `GET /v1/xiaohongshu/notes/search` | [Xiaohongshu note search](https://dataxapi.com/apis/xiaohongshu/notes/search/) |
| `GET /v1/xiaohongshu/pgy/notes/trending` | [Xiaohongshu PGY trending notes](https://dataxapi.com/apis/xiaohongshu/pgy/notes/trending/) |
| `GET /v1/xiaohongshu/topics/notes/list` | [Xiaohongshu topic notes](https://dataxapi.com/apis/xiaohongshu/topics/notes/list/) |
| `GET /v1/xiaohongshu/trends/list` | [Xiaohongshu trends](https://dataxapi.com/apis/xiaohongshu/trends/list/) |
| `GET /v1/xiaohongshu/users/get` | [Xiaohongshu user profile](https://dataxapi.com/apis/xiaohongshu/users/get/) |
| `GET /v1/xiaohongshu/users/notes/list` | [Xiaohongshu user notes](https://dataxapi.com/apis/xiaohongshu/users/notes/list/) |
| `GET /v1/xiaohongshu/users/search` | [Xiaohongshu user search](https://dataxapi.com/apis/xiaohongshu/users/search/) |
| `GET /v1/xiaohongshu/videos/get` | [Xiaohongshu video note with its video and subtitles](https://dataxapi.com/apis/xiaohongshu/videos/get/) |
| `GET /v1/xiaohongshu/videos/media/get` | [RedNote (Xiaohongshu) video downloader](https://dataxapi.com/apis/xiaohongshu/videos/media/get/) |
| `GET /v1/xiaohongshu/videos/transcript/get` | [Xiaohongshu video transcript (video to text)](https://dataxapi.com/apis/xiaohongshu/videos/transcript/get/) |
| `GET /v1/youtube/channels/get` | [YouTube channel profile](https://dataxapi.com/apis/youtube/channels/get/) |
| `GET /v1/youtube/channels/posts/list` | [YouTube channel posts](https://dataxapi.com/apis/youtube/channels/posts/list/) |
| `GET /v1/youtube/channels/search` | [YouTube channel search](https://dataxapi.com/apis/youtube/channels/search/) |
| `GET /v1/youtube/channels/videos/list` | [YouTube channel videos](https://dataxapi.com/apis/youtube/channels/videos/list/) |
| `GET /v1/youtube/comments/replies/list` | [YouTube comment replies](https://dataxapi.com/apis/youtube/comments/replies/list/) |
| `GET /v1/youtube/posts/get` | [YouTube post detail](https://dataxapi.com/apis/youtube/posts/get/) |
| `GET /v1/youtube/videos/comments/list` | [YouTube video comments](https://dataxapi.com/apis/youtube/videos/comments/list/) |
| `GET /v1/youtube/videos/get` | [YouTube video detail](https://dataxapi.com/apis/youtube/videos/get/) |
| `GET /v1/youtube/videos/search` | [YouTube video search](https://dataxapi.com/apis/youtube/videos/search/) |
| `GET /v1/youtube/videos/transcript/get` | [YouTube video transcript](https://dataxapi.com/apis/youtube/videos/transcript/get/) |
| `GET /v1/zhihu/answers/comments/list` | [Zhihu answer comments](https://dataxapi.com/apis/zhihu/answers/comments/list/) |
| `GET /v1/zhihu/answers/get` | [Zhihu answer detail](https://dataxapi.com/apis/zhihu/answers/get/) |
| `GET /v1/zhihu/articles/get` | [Zhihu article detail](https://dataxapi.com/apis/zhihu/articles/get/) |
| `GET /v1/zhihu/columns/articles/list` | [Zhihu column articles](https://dataxapi.com/apis/zhihu/columns/articles/list/) |
| `GET /v1/zhihu/comments/replies/list` | [Zhihu comment replies](https://dataxapi.com/apis/zhihu/comments/replies/list/) |
| `GET /v1/zhihu/pins/get` | [Zhihu pin detail](https://dataxapi.com/apis/zhihu/pins/get/) |
| `GET /v1/zhihu/posts/search` | [Zhihu content search](https://dataxapi.com/apis/zhihu/posts/search/) |
| `GET /v1/zhihu/questions/answers/list` | [Zhihu question answers](https://dataxapi.com/apis/zhihu/questions/answers/list/) |
| `GET /v1/zhihu/questions/get` | [Zhihu question detail](https://dataxapi.com/apis/zhihu/questions/get/) |
| `GET /v1/zhihu/trends/list` | [Zhihu hot list](https://dataxapi.com/apis/zhihu/trends/list/) |
| `GET /v1/zhihu/users/answers/list` | [Zhihu user answers](https://dataxapi.com/apis/zhihu/users/answers/list/) |
| `GET /v1/zhihu/users/articles/list` | [Zhihu user articles](https://dataxapi.com/apis/zhihu/users/articles/list/) |
| `GET /v1/zhihu/users/followers/list` | [Zhihu user followers](https://dataxapi.com/apis/zhihu/users/followers/list/) |
| `GET /v1/zhihu/users/get` | [Zhihu user profile](https://dataxapi.com/apis/zhihu/users/get/) |
| `GET /v1/zhihu/users/pins/list` | [Zhihu user pins](https://dataxapi.com/apis/zhihu/users/pins/list/) |
| `GET /v1/zhihu/users/search` | [Zhihu user search](https://dataxapi.com/apis/zhihu/users/search/) |

## Verification

On 2026-12-15 `node scripts/probe.mjs dataxapi --key-env BOGUS` with a
made-up key sent `GET /v1/account`, got HTTP 401 `unauthorized` and was
classified `invalid_api_key`. Curl returned 401 for all 228 allowed paths
with a made-up key. The error had `charged: false` and did not echo the key.
No real key was available, so the probe has not run with a real key and
there is no fixture. Assertions follow the documented `account.get` response
and `Account` schema.
`node scripts/check-connectors.mjs dataxapi` and ajv draft 2020 validation pass.

## Icons

[DataXAPI's favicon](https://dataxapi.com/favicon.svg) supplies `icon.svg`.
`mark.svg` uses the same two letter paths in `currentColor` without the dark
tile. DataXAPI trademark, used to identify the service; no licence claimed.
