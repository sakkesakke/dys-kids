# Dys Kids search and resource handoff

## Public content

The homework guide hubs live under `/en/guides/`, `/fr/guides/`, and `/nl/guides/`. Each has three original articles with worked examples, an app link, and a source. The articles are static HTML. The private-review build uses noindex. The public build uses the confirmed origin, reciprocal language alternates, canonical and social metadata, and a sitemap containing the 16 public URLs. Review and deploy the approved public build before submitting it to search services.

## Search setup after browser authorization

1. **Google Search Console:** Add a Domain property for dyskids.app. Use the exact DNS TXT value displayed in the signed-in Search Console session. Add that record at the root in Namecheap and verify it. Preserve the existing hosting and verification records.
2. Submit `https://dyskids.app/sitemap.xml` once it returns the complete public sitemap. Use URL Inspection on the root, one guide hub and one article per language. Review Page Indexing and Core Web Vitals after data is available.
3. **Bing Webmaster Tools:** Verify the site directly, or use the verified Google property if you choose to authorize that connection. Submit the same sitemap and inspect the guide pages. Consider IndexNow if publishing becomes frequent.
4. **AI search:** Check that indexable pages return 200 without authentication, have clear crawlable answers, and are reachable from the homepage. Keep citation links on the pages. Check OAI-SearchBot independently of GPTBot. Decide separately whether to permit training crawlers. Keep search ownership verification separate from analytics or tracking products. Allowing a crawler does not guarantee indexing or citations.

## Outreach candidates

Ask a dyslexia association, school support team, speech-language therapist, tutor, or library to review one specific free resource and link to it only if it fits their readers. Start with the local organizations serving the language of the article. Point them to the guide, rather than asking for a homepage backlink. Record the reviewer, page, and correction suggestions. Paid links, link exchanges for ranking, and mass directory submissions are outside this approach. No organization has been contacted and no backlinks have been obtained.

## Official resources

- https://support.google.com/webmasters/answer/9008080
- https://developers.google.com/search/docs/appearance/ai-features
- https://developers.google.com/search/docs/essentials/spam-policies
- https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b
- https://developers.openai.com/api/docs/bots

### Specific review prospects

- **French (Belgium):** APEDA maintains a useful-links page and invites suggestions. A French guide with a worked example is a suitable item to suggest after launch. https://www.apeda.be/liens-utiles/
- **Dutch (Belgium):** Sprankel provides information and peer support for families of children with learning difficulties. Ask for feedback on the Dutch word-problem guide before proposing a link. https://www.sprankel.be/en/wat-doen-we
- **English:** Start with a school or library you already know. The British Dyslexia Association resource directory is a benchmark for what a useful family resource page looks like. https://www.bdadyslexia.org.uk/resources
