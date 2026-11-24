# Notify search engines after publishing

The build publishes the IndexNow ownership file from `source/indexnow-key.txt`.
It is a public proof-of-ownership token, not a password. Keep the file in place.

After a production deployment is complete, run:

```sh
python3 submit_indexnow.py https://dyskids.app/ https://dyskids.app/en/guides/
```

Pass only the published or deleted URLs that actually changed. The tool sends
them to the IndexNow endpoint, which shares notifications with participating
search engines. It sends website URLs, not visitor data, and uses no client-side
tracking. This command is a manual post-deployment step: publishing alone does
not run it. An HTTP 200 or 202 is receipt, not a guarantee of indexing.
