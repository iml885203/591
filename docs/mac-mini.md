# 在 Mac mini 上執行

平時不執行，也沒有排程。需要時照下面步驟開啟。

## 開啟每小時抓取

1. 在 `.env.production` 填入 `DISCORD_WEBHOOK_URL`。沒有填，抓取會直接失敗。
2. 在專案目錄執行：

```bash
docker compose -f docker-compose.macmini.yml --profile hourly up -d --build
```

啟動後會立刻抓一次，之後每小時一次。資料庫裡沒有的房源都算新房源，所以第一次可能一口氣送出約 20 到 30 則通知。

## 查看與關閉

```bash
docker compose -f docker-compose.macmini.yml --profile hourly logs --tail 50 hourly
docker compose -f docker-compose.macmini.yml --profile hourly down
```

`down` 會保留已看過的房源。加上 `-v` 會一併刪除。

## 搜尋條件

條件寫在 `.env.production` 的 `CRAWL_URL`：

```text
https://rent.591.com.tw/list?region=8&section=104&kind=2&shape=2&other=garbage_collection
```

| 參數 | 意思 |
| --- | --- |
| `region=8` | 台中市 |
| `section=104` | 西屯區 |
| `kind=2` | 獨立套房 |
| `shape=2` | 電梯大樓 |
| `other=garbage_collection` | 垃圾代收 |

要換條件，先在 591 網站選好，再貼上網址，並重新執行開啟指令。

## 限制

- 只讀搜尋結果的第一頁。
- 通知裡沒有租金，要點進連結看。
- 沒有接上 homelab 的監控。591 改版而抓到 0 筆時，只會寫在 `hourly` 的日誌裡，不會通知。
- API 只開在這台 Mac 的 `127.0.0.1:3591`。
- 新環境需要自己建立 `.env.production`，欄位包含 `API_KEY`、`POSTGRES_USER`、`POSTGRES_PASSWORD`、`POSTGRES_DB`、`DATABASE_PROVIDER`、`DATABASE_URL`、`CRAWL_URL` 和 `DISCORD_WEBHOOK_URL`。`DATABASE_URL` 的主機名稱是 `db`。

在這台 Mac 上不要直接執行 `npm test`：整合測試會用到 3001 埠，而 Monei 正在使用它。請在容器裡執行。
