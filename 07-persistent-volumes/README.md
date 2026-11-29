# Stage 7 - Persistent volumes

## What's new in this stage

Containers are disposable: remove one and everything written inside it goes
too. This stage adds **PostgreSQL** and a **named volume** so data survives.
The only new idea is:

> A **named volume** is storage managed by Docker that outlives any single
> container.

## The idea in one sentence

The database container can be deleted and recreated, but its files live in a
volume, so the new container finds the data where the old one left it.

## Bind mount vs named volume

| | Bind mount (stage 5) | Named volume (this stage) |
|---|---|---|
| Points at | A folder **you** choose on your machine | Storage **Docker** manages |
| Best for | Code you edit | Data the app owns (database files) |
| Syntax | `./folder:/app` | `pgdata:/var/lib/postgresql/data` |

## What changed

```yaml
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - DB_HOST=db           # service name, as in stage 4
      # ...
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=example
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:
```

`main.js` creates a `visits` table and inserts one row per request. The
response shows how many rows exist, so you can see data surviving.

## Prerequisites

- **Docker Desktop** - must be running before any `docker` command.
- Node.js is **not** needed.

## How to test: data survives

```bash
cd 07-persistent-volumes
docker compose up --build -d
```

The first start takes a few seconds while Postgres initialises. The app logs
"Waiting for Postgres..." until it answers. Then:

```bash
curl http://localhost:8000/
# {"message":"Hello from inside a Docker container! - 07-persistent-volumes","visits":1}
curl http://localhost:8000/
# ... "visits":2
```

Now remove **all** containers and the network:

```bash
docker compose down
docker compose up -d
curl http://localhost:8000/
# ... "visits":3   <- the data survived
```

The containers were destroyed and recreated; the `pgdata` volume was not.

## How to test: delete the data on purpose

```bash
docker compose down -v
docker compose up -d
curl http://localhost:8000/
# ... "visits":1   <- fresh start
```

The `-v` flag also removes the named volume. Plain `down` keeps it.

```bash
docker volume ls          # shows <folder>_pgdata
docker volume inspect 07-persistent-volumes_pgdata
```

## Try it: see the problem without a volume

Run `docker compose down -v` first. Then replace `docker-compose.yml` with
this version, which has no volume for the database:

```yaml
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - PORT=8000
      - DB_HOST=db
      - DB_USER=postgres
      - DB_PASSWORD=example
      - DB_NAME=postgres
    depends_on:
      - db

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=example
```

Run `docker compose up --build -d`, call the endpoint a few times, then
`docker compose down` and `docker compose up -d`. The count starts at 1
again: the data lived and died with the container. Restore the original
file to get persistence back.

## Things worth noticing

- **`down` versus `down -v`.** The first removes containers and keeps volumes;
  the second also deletes volumes. Use `-v` carefully with real data.
- **`depends_on` does not wait for readiness.** It only starts the `db`
  container first. Postgres needs a few seconds after that, so `main.js`
  retries until it can connect. (Compose also supports health checks for
  this; the retry keeps the focus on volumes.)
- **The password is for learning only.** Do not commit real credentials to
  Compose files.
- **Postgres has no `ports:` section**, as with Redis in stage 4. Only the
  app is published.
- **The mount path belongs to the image.** Postgres 16 stores data in
  `/var/lib/postgresql/data`. Check an image's documentation before
  choosing a path.

## What's next

`08-cicd-github-actions` (coming soon) - stop building and pushing images by
hand: automate it with GitHub Actions.
