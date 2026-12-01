# Submission

## What I Did

<!-- Briefly describe what you implemented or improved. What did you prioritize and why? -->
For this challenge I orioritized the persistence, the unique codes bug, number of clicks tracking and a clean code and architecture with a clear domain, adapter and application layer.
What I mostly improved was the code generation collision avoidance, by using a random 7 base62 characters.
With respect to persistence, I used a light DB SQLite, inside a docker Volume, as well as Prisma as ORM as suggested.
I also added some input validation and tests to validate that, behaviour, input and output, so unit and integration tests covering URL validation, click counting and persistence.

## What I Would Do With More Time

<!-- What would you tackle next if you had more time? -->
I would use a more powerful database engine for better scalability and traffic support like PostgreSQL, as well as caching for example using Redis in front of the redirect lookup because reads are more frequent than writes.
I would also add an e2e tests suite to better guarantee that the short url generated is accurate and unique, and to verify the whole flow through a web browser.
With respect to extra security, I would also add a rate limiting to limit the number of clicks a particular IP address can create.
Also I would add an auto refresh for of the click stats. A CI pipeline running typecheck, tests and the Docker build might also be interesting to add.

## AI Usage

<!-- How did you use AI tools (if any)? Include some example prompts if you used any agent. -->
I used Claude code, and separated the implementation in 2 phases, first planning with no code, then implementing.
For the first phase I gave the agent as much context as possible by giving the problem statment, and looked into the main problem and tried to bring main solutions so the AI processes it. For instance, I told the agent to use a SQLite DB in a docker volume instead of another one like PostgreSQL, I instructed to use Prisma as ORM, and also instructed to avoid shortened URL duplications (check first if the URL exists in DB, if so, return it, otherwise create a new one). Overall, I gave the agent the context and instructions to plan based on this.
Some sample prompts I used with the agent are:
Phase 1: Let's plan, without implementing, the following:
- For the backend part, let's split it accordingly into the business rules domain, the application interfaces for storage and code genration and the adapters layer. Use the crypto module for generating random base 62 chars. We don't need rate limiting for now.
In the DB table, the columns are: id, original_url, shortened_url, created_at, last_clicked_at, and click_count. Using the Router actions is enough. We have to validate that inputs are valid URLs. We also need to create a tests suite using vitest for unit and integration tests.
Let's also use a 302 redirect status instead of 301, because 301 is cached permanently by browsers and it would not be possible to count the number of clicks. We need to comply with a SOLID and clean architecture. Assume the dates in UTC for global consistency. Check the health of the docker image every 30 seconds.
- For the web, use reusable blocs using shadcn style, a thin loading bar at the top but don't spend too much time in styling it very nicely since this is a few hours task. Replace the intern single page and global Map with a layered web app that delegates all logic to the engine use cases. The web app talks to the server through React Router, where POST / is the form submit, handled by a route action, GET /links is rendered by a route loader and GET /s/:code is the public short link that redirects. Add config validation unit tests.

Expect some back and forth between the agent and myself, where the agent asks some key questions with some options and I reply what I consider the best approach.
After this, I asked the AI to give me the list of files that would be edited or added, and once I reviewed each step that will be taken in each of them, I asked the agent to implement it, first backend part, then frontend part.
Afterwards, I reviewed file by file and, when satified, commited a piece, otherwise looped back with the agent in order to iterate on a specific peace of the code (like rejecting single word hostnames). I finally checked the tests are ok by running pnpm test, as well as running pnpm typecheck.

Phase 2:
Instruct the agent to implement the full plan, and at the end, review each file and make sure it aligns with my expectations and also test the whole flow myself. When something goes unexpected I notify the agent, explain the situation and iterate on solving that specific bug, followin the same approach as in phase 1.


## Feedback

<!-- Any feedback on the challenge? Was it clear? Too easy/hard? Suggestions? -->
Overall the challenge is clear and can be done according to the expected time allocation. The only advise I would give, is to provide better instructions on how to actually deliver to you the task the candidate does. For instance, I assume that what needs to be done for this is create your own branch with all the changes, push the branch and let you know that you should run yourself the container in http://localhost:3000/, to visualize my changes (I assume no need to push this to a specific host).