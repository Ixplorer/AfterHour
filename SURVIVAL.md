# Jabi departures and First Week

Story Mode → either character → Dawn at Jabi. After the luggage interaction, walk to the gate, make the call, board the selected vehicle, and leave the park. The cinematic leads to a playable housing visit in Mpape, Maitama, or Dakibiyu. The commute is represented by a departure scene and the destination arrival, not a playable drive across the entire distance. In the city, Pause → Continue NYSC story is available once housing has been sorted and there is no active job. Cash and survival progress are retained for later chapters.

## Ride-hailing

After housing, talk to Seyi at Mpape and collect the car. Back at the wheel, open Rides (or press R). Stop at the marked pickup and drop-off curbs. The two timers are separate, fares use the mapped route distance, and harsh braking, fast turns, high speeds and collisions affect comfort. Vehicle condition persists between fares. At 25% or below Seyi takes the car off the app, the current fare fails, and a shared runabout leaves other work accessible.

## Building work

Ten opportunities are discoverable through conversations at ten buildings. Some are not listed on the map until found. Jobs mix travel, collections, decisions and checks. Scoring, timers, conditional pay, and repeat-work ranks are tracked in the Journal. There is no payment or real-world service connection; all amounts and tasks are fictional game systems.

## Design reference

[Nacon's Taxi Life](https://www.nacongaming.com/en/taxi-life) and [Rewarding Exploration in Deus Ex's city hub (GDC)](https://media.gdcvault.com/gdc2017/Presentations/Maurer_Clemence_RewardingExplorationInDeusExMankingDividedPragueCityHub.pdf#page=10) informed the broad concepts of passengers as customers and work discovered through exploration. All dialogue, geography, assets and implementation here are original game content.

## Tests

Run `node survival.test.mjs` for the three departure/housing branches, all ten job paths and their persistence, timed curb navigation, rating and fare calculations, timeouts and loss of the borrowed car. Existing `test.mjs`, `blackout.test.mjs`, `visual.test.mjs`, `city.test.mjs`, `courier.test.mjs`, and `life.test.mjs` continue to cover the older systems.
