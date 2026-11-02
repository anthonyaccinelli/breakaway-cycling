# Pedalkin

A creature-collecting indoor cycling adventure.

This repository is the new independent home for Pedalkin, formerly developed as Spokemon inside [Breakaway Cycling](https://github.com/anthonyaccinelli/breakaway-cycling).

**Migration in progress.** The standalone extraction is being reviewed and tested in a feature branch. The existing Breakaway game remains unchanged while we verify gameplay, saves, connectivity and deployment.

## Migration acceptance gates
- [ ] Standalone production build and unit tests
- [ ] Browser playtest, including Illustrator SVG route and encounter views
- [ ] Bluetooth power, speed/cadence and cadence-only ride verification
- [ ] FTMS trainer resistance, SIM/ERG control and Zwift Click parity
- [ ] Export existing collection on the old domain and import on the new domain
- [ ] Separate Vercel deployment and safe transition plan

Do not remove the original game or production deployment until these checks pass.
