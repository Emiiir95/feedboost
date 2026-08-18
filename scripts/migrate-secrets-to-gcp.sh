#!/bin/bash

# ============================================================================
# Script: Migrate Secrets to GCP Secret Manager
# Description: Migre les variables d'environnement depuis .env vers GCP Secret Manager
# Usage: ./migrate-secrets-to-gcp.sh [prod|staging]
# ============================================================================

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================================================
# Configuration
# ============================================================================

ENV_TYPE=$1

if [ -z "$ENV_TYPE" ]; then
  echo -e "${RED}❌ Usage: ./migrate-secrets-to-gcp.sh [prod|staging]${NC}"
  exit 1
fi

if [ "$ENV_TYPE" != "prod" ] && [ "$ENV_TYPE" != "staging" ]; then
  echo -e "${RED}❌ Invalid environment. Use 'prod' or 'staging'${NC}"
  exit 1
fi

# Set GCP project based on environment
if [ "$ENV_TYPE" == "prod" ]; then
  GCP_PROJECT="feedboost-prod"
  SECRET_SUFFIX="PROD"
  ENV_FILE=".env.prod"
else
  GCP_PROJECT="feedboost-staging"
  SECRET_SUFFIX="STAGING"
  ENV_FILE=".env.staging"
fi

echo -e "${GREEN}🚀 Migrating secrets to GCP Secret Manager${NC}"
echo -e "${YELLOW}Environment: ${ENV_TYPE}${NC}"
echo -e "${YELLOW}GCP Project: ${GCP_PROJECT}${NC}"
echo ""

# ============================================================================
# Check Prerequisites
# ============================================================================

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
  echo -e "${RED}❌ gcloud CLI not found. Please install it first.${NC}"
  echo "Visit: https://cloud.google.com/sdk/docs/install"
  exit 1
fi

# Check if authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
  echo -e "${RED}❌ Not authenticated to gcloud. Run: gcloud auth login${NC}"
  exit 1
fi

# Check if .env file exists
if [ ! -f "$ENV_FILE" ]; then
  echo -e "${RED}❌ Environment file not found: $ENV_FILE${NC}"
  echo -e "${YELLOW}💡 Create one from .env.dist:${NC}"
  echo "   cp .env.dist $ENV_FILE"
  echo "   # Then edit $ENV_FILE with production/staging values"
  exit 1
fi

# Set the active project
gcloud config set project "$GCP_PROJECT" --quiet

echo -e "${GREEN}✅ Prerequisites OK${NC}"
echo ""

# ============================================================================
# Secrets to Migrate
# ============================================================================

# List of secrets to migrate (add all your env variables here)
SECRETS=(
  "DATABASE_URL"
  "STRIPE_API_KEY"
  "STRIPE_WEBHOOK_SECRET"
  "JWT_SECRET"
  "JWT_REFRESH_SECRET"
  "GOOGLE_CLOUD_STORAGE_BUCKET"
  "GOOGLE_CLOUD_PROJECT_ID"
  "GOOGLE_PLACES_API_KEY"
  "MAILJET_API_KEY"
  "MAILJET_SECRET_KEY"
  "FRONTEND_URL"
  "BACKEND_URL"
  "ADMIN_EMAIL"
  "ADMIN_PASSWORD"
)

echo -e "${YELLOW}📝 Secrets to migrate:${NC}"
for secret in "${SECRETS[@]}"; do
  echo "   - $secret"
done
echo ""

# ============================================================================
# Confirm before proceeding
# ============================================================================

read -p "Continue with migration? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo -e "${YELLOW}⚠️  Migration cancelled${NC}"
  exit 0
fi

# ============================================================================
# Migrate Secrets
# ============================================================================

echo ""
echo -e "${GREEN}🔄 Starting migration...${NC}"
echo ""

SUCCESS_COUNT=0
SKIP_COUNT=0
ERROR_COUNT=0

for secret_name in "${SECRETS[@]}"; do
  echo -e "${YELLOW}Processing: $secret_name${NC}"

  # Read value from .env file
  secret_value=$(grep "^${secret_name}=" "$ENV_FILE" | cut -d '=' -f2- | sed 's/^"//' | sed 's/"$//')

  if [ -z "$secret_value" ]; then
    echo -e "${YELLOW}⚠️  Skipped (not found in $ENV_FILE)${NC}"
    ((SKIP_COUNT++))
    echo ""
    continue
  fi

  # Create secret name with suffix
  gcp_secret_name="${secret_name}_${SECRET_SUFFIX}"

  # Check if secret already exists
  if gcloud secrets describe "$gcp_secret_name" --project="$GCP_PROJECT" &> /dev/null; then
    echo -e "${YELLOW}   Secret already exists. Creating new version...${NC}"

    # Add new version
    if echo -n "$secret_value" | gcloud secrets versions add "$gcp_secret_name" \
      --data-file=- \
      --project="$GCP_PROJECT" &> /dev/null; then
      echo -e "${GREEN}   ✅ New version created${NC}"
      ((SUCCESS_COUNT++))
    else
      echo -e "${RED}   ❌ Failed to create new version${NC}"
      ((ERROR_COUNT++))
    fi
  else
    echo -e "${YELLOW}   Creating new secret...${NC}"

    # Create new secret
    if echo -n "$secret_value" | gcloud secrets create "$gcp_secret_name" \
      --data-file=- \
      --replication-policy="automatic" \
      --project="$GCP_PROJECT" &> /dev/null; then
      echo -e "${GREEN}   ✅ Secret created${NC}"
      ((SUCCESS_COUNT++))
    else
      echo -e "${RED}   ❌ Failed to create secret${NC}"
      ((ERROR_COUNT++))
    fi
  fi

  echo ""
done

# ============================================================================
# Summary
# ============================================================================

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Migration Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Environment:    ${YELLOW}${ENV_TYPE}${NC}"
echo -e "GCP Project:    ${YELLOW}${GCP_PROJECT}${NC}"
echo ""
echo -e "✅ Success:     ${GREEN}${SUCCESS_COUNT}${NC}"
echo -e "⚠️  Skipped:     ${YELLOW}${SKIP_COUNT}${NC}"
echo -e "❌ Errors:      ${RED}${ERROR_COUNT}${NC}"
echo ""

# ============================================================================
# Next Steps
# ============================================================================

if [ $SUCCESS_COUNT -gt 0 ]; then
  echo -e "${GREEN}✅ Secrets successfully migrated to GCP Secret Manager${NC}"
  echo ""
  echo -e "${YELLOW}📋 Next Steps:${NC}"
  echo "   1. Verify secrets in GCP Console:"
  echo "      https://console.cloud.google.com/security/secret-manager?project=${GCP_PROJECT}"
  echo ""
  echo "   2. Update GitHub Secrets with GCP credentials:"
  echo "      - GCP_PROJECT_ID_${SECRET_SUFFIX}=${GCP_PROJECT}"
  echo "      - GCP_SA_KEY_${SECRET_SUFFIX}=<service-account-key.json>"
  echo ""
  echo "   3. Update Cloud Run services to use these secrets"
  echo "      (This is done automatically in GitHub Actions workflows)"
  echo ""
fi

if [ $ERROR_COUNT -gt 0 ]; then
  echo -e "${RED}⚠️  Some secrets failed to migrate. Please review errors above.${NC}"
  exit 1
fi

if [ $SKIP_COUNT -gt 0 ]; then
  echo -e "${YELLOW}⚠️  Some secrets were skipped (not found in $ENV_FILE)${NC}"
  echo -e "${YELLOW}   Make sure to add them manually or update your .env file${NC}"
  echo ""
fi

# ============================================================================
# List Created Secrets
# ============================================================================

echo -e "${YELLOW}📝 Secrets created in GCP:${NC}"
gcloud secrets list --project="$GCP_PROJECT" --filter="name:*_${SECRET_SUFFIX}" --format="table(name)"
echo ""

echo -e "${GREEN}🎉 Done!${NC}"
