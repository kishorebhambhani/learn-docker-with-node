# Stage 9 - Azure Container Registry (ACR)

## What's new in this stage

Stage 2 used Docker Hub, a public registry. This stage uses a **private**
registry that you own in Azure. The app and the Dockerfile are the same as
before. The only new idea is:

> A **private registry** only lets signed-in identities push or pull - and
> the registry's name becomes part of every image name.

## The idea in one sentence

The workflow is the one from stage 2 (`build`, `tag`, `push`, `pull`), but
the image name starts with your own registry's address, and you must sign in
before Docker is allowed to use it.

## Docker Hub vs ACR

| | Docker Hub (stage 2) | Azure Container Registry (this stage) |
|---|---|---|
| Image name | `yourusername/hello-docker:0.0.1` | `<acr-name>.azurecr.io/hello-docker:0.0.1` |
| Registry part of the name | implied (`docker.io`) | written out: `<acr-name>.azurecr.io` |
| Who can pull | anyone, if public | only identities you allow |
| Sign in with | `docker login` | `az acr login --name <acr-name>` |

## Prerequisites

- **Docker Desktop** - must be running.
- An **active Azure subscription** where you have permission to create a
  resource group and an Azure Container Registry. A
  [free account](https://azure.microsoft.com/free/) works; for a work or
  school subscription, ask an administrator if you cannot create them.
- The **Azure CLI** - [install it](https://learn.microsoft.com/cli/azure/install-azure-cli),
  then check with:

```bash
az version
```

> **Cost:** an ACR registry on the Basic tier is billed per day while it
> exists, even when idle. It is cheap, but delete it when you finish - see
> [Clean up](#clean-up).

## How to test: publish and pull by hand

Replace `<acr-name>` below with a name you choose. It must be **globally
unique**, 5-50 characters, lowercase letters and numbers only (for example
`learndockerjane42`).

### 1. Sign in and create the registry

```bash
az login
```

If your account requires a specific tenant, sign in with its tenant
(directory) ID instead:

```bash
az login --tenant <tenant-id>
```

If you have access to multiple subscriptions, list them and select the one
where you want to create the registry:

```bash
az account list --output table
az account set --subscription <subscription-id>
```

```bash
az group create --name rg-learn-docker --location uksouth

az acr create --resource-group rg-learn-docker --name <acr-name> --sku Basic
```

Replace `<tenant-id>` and `<subscription-id>` with the IDs for your tenant
and subscription.

A resource group is just a folder that holds Azure resources, so you can
delete everything at once later. If `az acr create` complains that the
`Microsoft.ContainerRegistry` provider is not registered (common on a new
subscription), run `az provider register --namespace Microsoft.ContainerRegistry`,
wait a minute, and try again.

### 2. Build, tag, sign in, push

```bash
cd 09-azure-acr
docker build -t hello-docker-09 .

az acr login --name <acr-name>

docker tag hello-docker-09 <acr-name>.azurecr.io/hello-docker:0.0.1

docker push <acr-name>.azurecr.io/hello-docker:0.0.1
```

`az acr login` gives Docker a short-lived login (about three hours). It is
the ACR counterpart of `docker login`.

See what is in your registry:

```bash
az acr repository list --name <acr-name> --output table
az acr repository show-tags --name <acr-name> --repository hello-docker --output table
```

### 3. Prove it is private

Sign Docker out of the registry and try to pull:

```bash
docker logout <acr-name>.azurecr.io
docker pull <acr-name>.azurecr.io/hello-docker:0.0.1
# Error: unauthorized: authentication required
```

Docker Hub would have let anyone pull a public image. Here the registry says
no. Sign in again and the same command works:

```bash
az acr login --name <acr-name>
docker pull <acr-name>.azurecr.io/hello-docker:0.0.1
```

### 4. Run the image from the registry

```bash
docker run -p 8000:8000 <acr-name>.azurecr.io/hello-docker:0.0.1
```

```bash
curl http://localhost:8000/
# {"message":"Hello from inside a Docker container! - 09-azure-acr"}
```

Press `Ctrl+C` to stop. If port `8000` is in use, use `-p 8001:8000` and
`curl http://localhost:8001/`.

## Things worth noticing

- **The registry name is part of the image name.** With Docker Hub it was
  implied. With ACR it is `<acr-name>.azurecr.io/...`, and Docker uses that to
  decide where to push.
- **Private means you must sign in.** `az acr login` is short-lived on
  purpose. If a pull suddenly says "unauthorized", sign in again.

## Clean up

Stop any container you started (`Ctrl+C`, or `docker ps -a` then
`docker stop` / `docker rm`). Then delete the Azure resources so billing
stops:

```bash
az group delete --name rg-learn-docker --yes
```

## What's next

You have now taken an image from your machine to Docker Hub, through
Compose, volumes and CI, and into a private Azure registry. That is the full
path this series set out to cover. Next steps beyond this repo: running the
image on a service such as Azure Container Apps, or adding a test step to the
workflow.
