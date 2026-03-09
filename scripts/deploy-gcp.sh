#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

log() {
  printf '\n==> %s\n' "$1"
}

fail() {
  printf 'Error: %s\n' "$1" >&2
  exit 1
}

require_command() {
  command -v "$1" >/dev/null 2>&1 || fail "Missing required command: $1"
}

require_var() {
  local name="$1"
  if [[ -z "${!name:-}" ]]; then
    fail "Missing required environment variable: $name"
  fi
}

usage() {
  cat <<'EOF'
Deploy the affiliate platform to GCP.

Required environment variables:
  JWT_SECRET

Database configuration:
  Set either:
  1. DATABASE_URL
  or:
  2. CLOUD_SQL_CONNECTION_NAME, DB_NAME, DB_USER, DB_PASSWORD

Optional environment variables:
  GCP_PROJECT_ID           Default: current gcloud project
  GCP_REGION              Default: us-central1
  CLOUD_RUN_SERVICE       Default: affiliate-api
  SEED_JOB_NAME           Default: affiliate-seed
  ARTIFACT_REPOSITORY     Default: affiliate-platform
  IMAGE_NAME              Default: affiliate-api
  IMAGE_TAG               Default: UTC timestamp
  FIREBASE_PROJECT_ID     Default: GCP_PROJECT_ID
  FRONTEND_URL            Default: https://<firebase-project>.web.app
  EXTRA_CORS_ORIGINS      Comma-separated extra origins
  JWT_EXPIRES_IN          Default: 7d
  DATABASE_SSL            Default: false
  ADMIN_ID                Default: admin
  ADMIN_PASSWORD          Default: ChangeMe123!
  RUN_SEED                Default: false
  GCS_BUCKET              Optional, recommended for persistent image uploads
  GCS_PROJECT_ID          Default: GCP_PROJECT_ID
  GCS_PUBLIC_BASE_URL     Optional custom public base URL

Example:
  GCP_PROJECT_ID=my-project \
  CLOUD_SQL_CONNECTION_NAME='my-project:us-central1:affiliate-db' \
  DB_NAME='affiliate_product_platform' \
  DB_USER='affiliate_app' \
  DB_PASSWORD='replace-with-a-strong-password' \
  JWT_SECRET='replace-with-a-long-random-secret' \
  FRONTEND_URL='https://my-project.web.app' \
  ./scripts/deploy-gcp.sh
EOF
}

normalize_url() {
  local value="${1:-}"
  printf '%s' "${value%/}"
}

append_unique_csv() {
  local current="$1"
  local candidate="$2"

  candidate="$(normalize_url "$candidate")"

  if [[ -z "$candidate" ]]; then
    printf '%s' "$current"
    return
  fi

  case ",$current," in
    *,"$candidate",*)
      printf '%s' "$current"
      ;;
    *)
      if [[ -n "$current" ]]; then
        printf '%s,%s' "$current" "$candidate"
      else
        printf '%s' "$candidate"
      fi
      ;;
  esac
}

build_env_var_arg() {
  local delimiter="~"
  local joined=""
  local item

  for item in "$@"; do
    [[ -z "$item" ]] && continue

    if [[ -n "$joined" ]]; then
      joined="${joined}${delimiter}${item}"
    else
      joined="$item"
    fi
  done

  printf '^%s^%s' "$delimiter" "$joined"
}

ensure_repo_exists() {
  if gcloud artifacts repositories describe "$ARTIFACT_REPOSITORY" \
    --location "$GCP_REGION" >/dev/null 2>&1; then
    return
  fi

  log "Creating Artifact Registry repository: $ARTIFACT_REPOSITORY"
  gcloud artifacts repositories create "$ARTIFACT_REPOSITORY" \
    --repository-format=docker \
    --location "$GCP_REGION" \
    --description="Docker images for the affiliate platform"
}

if [[ "${1:-}" == "--help" || "${1:-}" == "-h" ]]; then
  usage
  exit 0
fi

require_command gcloud
require_command firebase
require_command npm

current_project="$(gcloud config get-value project 2>/dev/null || true)"
: "${GCP_PROJECT_ID:=$current_project}"

require_var GCP_PROJECT_ID
require_var JWT_SECRET

: "${GCP_REGION:=us-central1}"
: "${CLOUD_RUN_SERVICE:=affiliate-api}"
: "${SEED_JOB_NAME:=affiliate-seed}"
: "${ARTIFACT_REPOSITORY:=affiliate-platform}"
: "${IMAGE_NAME:=affiliate-api}"
: "${IMAGE_TAG:=$(date -u +%Y%m%d-%H%M%S)}"
: "${FIREBASE_PROJECT_ID:=$GCP_PROJECT_ID}"
: "${FRONTEND_URL:=https://${FIREBASE_PROJECT_ID}.web.app}"
: "${EXTRA_CORS_ORIGINS:=}"
: "${JWT_EXPIRES_IN:=7d}"
: "${DATABASE_SSL:=false}"
: "${ADMIN_ID:=admin}"
: "${ADMIN_PASSWORD:=ChangeMe123!}"
: "${RUN_SEED:=false}"
: "${GCS_BUCKET:=}"
: "${GCS_PROJECT_ID:=$GCP_PROJECT_ID}"
: "${GCS_PUBLIC_BASE_URL:=}"

DB_MODE=""
if [[ -n "${DATABASE_URL:-}" ]]; then
  DB_MODE="database-url"
elif [[ -n "${CLOUD_SQL_CONNECTION_NAME:-}" ]]; then
  require_var DB_NAME
  require_var DB_USER
  require_var DB_PASSWORD
  DB_MODE="cloud-sql"
else
  fail "Set DATABASE_URL or CLOUD_SQL_CONNECTION_NAME with DB_NAME, DB_USER, and DB_PASSWORD."
fi

FRONTEND_URL="$(normalize_url "$FRONTEND_URL")"
WEB_APP_URL="https://${FIREBASE_PROJECT_ID}.web.app"
FIREBASE_APP_URL="https://${FIREBASE_PROJECT_ID}.firebaseapp.com"

CORS_ORIGINS=""
CORS_ORIGINS="$(append_unique_csv "$CORS_ORIGINS" "$FRONTEND_URL")"
CORS_ORIGINS="$(append_unique_csv "$CORS_ORIGINS" "$WEB_APP_URL")"
CORS_ORIGINS="$(append_unique_csv "$CORS_ORIGINS" "$FIREBASE_APP_URL")"

IFS=',' read -r -a extra_origins <<< "$EXTRA_CORS_ORIGINS"
for origin in "${extra_origins[@]}"; do
  CORS_ORIGINS="$(append_unique_csv "$CORS_ORIGINS" "$origin")"
done

IMAGE_URI="${GCP_REGION}-docker.pkg.dev/${GCP_PROJECT_ID}/${ARTIFACT_REPOSITORY}/${IMAGE_NAME}:${IMAGE_TAG}"

log "Using project: $GCP_PROJECT_ID"
gcloud config set project "$GCP_PROJECT_ID" >/dev/null

log "Enabling required Google APIs"
gcloud services enable \
  artifactregistry.googleapis.com \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sqladmin.googleapis.com \
  firebase.googleapis.com \
  firebasehosting.googleapis.com >/dev/null

ensure_repo_exists

if [[ ! -d node_modules ]]; then
  log "Installing workspace dependencies"
  npm install
fi

log "Building backend image"
gcloud builds submit ./backend --tag "$IMAGE_URI"

backend_env=(
  "NODE_ENV=production"
  "PORT=8080"
  "JWT_SECRET=$JWT_SECRET"
  "JWT_EXPIRES_IN=$JWT_EXPIRES_IN"
  "FRONTEND_URL=$FRONTEND_URL"
  "CORS_ORIGINS=$CORS_ORIGINS"
  "ADMIN_ID=$ADMIN_ID"
  "ADMIN_PASSWORD=$ADMIN_PASSWORD"
)

cloudsql_flags=()

if [[ "$DB_MODE" == "database-url" ]]; then
  backend_env+=("DATABASE_URL=$DATABASE_URL")
  backend_env+=("DATABASE_SSL=$DATABASE_SSL")
else
  cloudsql_flags+=(--add-cloudsql-instances "$CLOUD_SQL_CONNECTION_NAME")
  backend_env+=("CLOUD_SQL_CONNECTION_NAME=$CLOUD_SQL_CONNECTION_NAME")
  backend_env+=("DB_NAME=$DB_NAME")
  backend_env+=("DB_USER=$DB_USER")
  backend_env+=("DB_PASSWORD=$DB_PASSWORD")
  backend_env+=("DB_PORT=${DB_PORT:-5432}")
  backend_env+=("DATABASE_SSL=false")
fi

if [[ -n "$GCS_BUCKET" ]]; then
  backend_env+=("GCS_BUCKET=$GCS_BUCKET")
  backend_env+=("GCS_PROJECT_ID=$GCS_PROJECT_ID")
fi

if [[ -n "$GCS_PUBLIC_BASE_URL" ]]; then
  backend_env+=("GCS_PUBLIC_BASE_URL=$GCS_PUBLIC_BASE_URL")
fi

log "Deploying backend to Cloud Run"
gcloud run deploy "$CLOUD_RUN_SERVICE" \
  --image "$IMAGE_URI" \
  --platform managed \
  --region "$GCP_REGION" \
  --allow-unauthenticated \
  --port 8080 \
  "${cloudsql_flags[@]}" \
  --set-env-vars "$(build_env_var_arg "${backend_env[@]}")"

BACKEND_URL="$(
  gcloud run services describe "$CLOUD_RUN_SERVICE" \
    --region "$GCP_REGION" \
    --format='value(status.url)'
)"

if [[ -z "$BACKEND_URL" ]]; then
  fail "Unable to resolve Cloud Run service URL after deployment."
fi

log "Updating backend with its public URL"
gcloud run services update "$CLOUD_RUN_SERVICE" \
  --region "$GCP_REGION" \
  --update-env-vars "$(build_env_var_arg "BACKEND_URL=$BACKEND_URL")" >/dev/null

if [[ "$RUN_SEED" == "true" ]]; then
  log "Deploying and executing Cloud Run seed job"
  gcloud run jobs deploy "$SEED_JOB_NAME" \
    --image "$IMAGE_URI" \
    --region "$GCP_REGION" \
    --tasks 1 \
    --max-retries 1 \
    --command node \
    --args src/scripts/seed.js \
    "${cloudsql_flags[@]}" \
    --set-env-vars "$(build_env_var_arg "${backend_env[@]}")" >/dev/null

  gcloud run jobs execute "$SEED_JOB_NAME" \
    --region "$GCP_REGION" \
    --wait >/dev/null
fi

log "Building frontend with production URLs"
VITE_API_BASE_URL="$BACKEND_URL" \
VITE_SITE_URL="$FRONTEND_URL" \
npm run build --workspace frontend

log "Deploying frontend to Firebase Hosting"
firebase deploy --project "$FIREBASE_PROJECT_ID" --only hosting

printf '\nDeployment complete.\n'
printf 'Frontend URL: %s\n' "$FRONTEND_URL"
printf 'Backend URL:  %s\n' "$BACKEND_URL"
printf 'Image URI:    %s\n' "$IMAGE_URI"

if [[ -z "$GCS_BUCKET" ]]; then
  printf '\nWarning: GCS_BUCKET is not set. Product image uploads on Cloud Run will be ephemeral.\n'
fi
