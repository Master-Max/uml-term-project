# CI/CD term project: containerized release pipeline for a small business app

Working repo for the term project "Improving Software Deployment in a Small Business:
Designing and Evaluating a Containerized CI/CD Pipeline".

- `demo-app/` is a small form-posting app (Next.js, Prisma, SQLite). It stands in for an
  internal business app built on the same stack. All data is synthetic.
- `.github/workflows/pipeline.yml` is the pipeline: lint and test, build and push a
  versioned image to GitHub Container Registry, deploy to a dev test environment with
  smoke checks, then (on `main` only) a production-like deploy behind an approval gate.
- `deploy/` holds `manual-deploy.sh` (the manual baseline, modeled on the real script) and
  the smoke check and rollback scripts the pipeline uses.
- `docs/` holds the manual release procedure used as the baseline, and project notes.

## Run the app locally

```
cd demo-app
yarn install
yarn db:generate            # generates the Prisma client (needed before seed or tests)
yarn db:migrate             # creates dev.db from the migrations
yarn db:seed                # optional synthetic posts
yarn dev                    # http://localhost:3000
yarn test                   # lint with: yarn lint
```

`yarn dev` and `yarn db:seed` run `prisma generate` themselves. If you see
`Named export 'PrismaClient' not found`, the Prisma client hasn't been generated
yet: run `yarn db:generate` and try again.

## Run a release with Docker

```
cd demo-app
docker compose up -d --build        # serves on http://localhost:8080
curl http://localhost:8080/api/health
```
