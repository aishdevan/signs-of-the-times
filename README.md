# Signs of the Times

[Visit the archive](https://signs-of-the-times-sf.thrivingcockatoo64.chatgpt.site)

An interactive history of Silicon Valley, told through the billboards along US-101 and around San Francisco Bay. Travel through time, compare campaigns, follow the map, play Guess the Year, and explore how the language of the commute has changed.

![An illustrated interpretation of the Yahoo! billboard on the San Francisco skyline](public/cover.webp)

## Adding a billboard

On the live site, choose **Submit a billboard** and sign in. Include a public source, the year, location, and the words on the sign. If sharing a photo, use a direct HTTPS image link you have permission to share and credit the photographer. Coordinates are optional. Only reviewed entries are public. The curator can publish directly and use **Review submissions** in the footer to edit, approve, decline, or withdraw community entries.

The initial collection lives in [public/boards.json](public/boards.json). To contribute through GitHub, append an object following the existing schema with a unique id, an integer year and a source URL, then open a pull request. Use geo in [latitude, longitude] order only for documented positions. The hosted site uses a separate deployment and database. A GitHub commit does not automatically redeploy the site. Live submissions are stored separately from this snapshot.

## Sources and coverage

The starting inventory includes 197 records from the project workbook. Three additional campaigns come from the Billboard Liberation Front (2000), Google (2004), and reporting on Fenton (2020). Individual entries link to sources, including [Dan Berte’s 101 Ads](https://101ads.org/). Coverage is uneven, especially before 2026. Counts describe the collection, not the total advertising market. Date notes distinguish approximate sightings and multi-year runs. The Yahoo! entry is filed under its removal year, 2011, and the timeline also covers its run from 1999.

The cover is an AI illustration. The archive photograph [Yahoo! Vacancy](https://commons.wikimedia.org/wiki/File:Yahoo!_Vacancy.jpg) by Daniel Spisak is reproduced unchanged under [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Other third-party images are linked from their publishers and may become unavailable. Rights remain with the respective creators. Text-only treatments are editorial transcriptions or descriptions. Map data © OpenStreetMap contributors. Inter and Leaflet license files are included.

See [DEVELOPMENT.md](DEVELOPMENT.md) for setup and deployment.

## The Billboard Index

[Explore six measures](https://signs-of-the-times-sf.thrivingcockatoo64.chatgpt.site/#index). Select a year, a dated quarter, or the full archive. The US-101 filter uses highway names in the location field. The 101 Ads filter uses Dan Berte’s credited source records. Those two groups overlap.

- **AI Takeover** counts explicit AI language, including agents and named tools, even in a critical message.
- **Human Replacement** counts direct pitches to replace workers or avoid hiring. **Talent** counts direct recruitment appeals and Google’s documented 2004 puzzle.
- **Jargon** counts entries containing at least one glossary term. It does not test reader comprehension.
- **Hype Cycle** tracks one archive category at a time. Some source records were automatically classified.
- **Attention Wars** ranks advertisers by their number of identified archive entries. Ties show the individual leader’s share.

[The calculation rules](lib/billboard-index.mjs) run on published archive entries. The unit is one record. Multiple billboards for an advertiser can count, and dates can be approximate. Quarterly analysis uses only the first explicitly dated sighting or photograph per record. Add an optional ISO date in the observed field to include future submissions in quarterly analysis. Percentages describe archive coverage. They cannot estimate ad spend, traffic impressions or the share of all Bay Area billboards.

Click a dot for its underlying sign, check the excluded records, or export the current evidence as CSV. The 1600 × 900 share graphic includes sample sizes. Shared links reopen the live sample, so results may change as the collection grows. Keep a dated export if you want a fixed snapshot.
