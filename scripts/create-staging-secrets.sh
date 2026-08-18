#!/bin/bash

# ============================================================================
# Script: Create Staging Secrets in GCP Secret Manager
# Description: Creates the 9 required secrets for staging environment
# Usage: ./create-staging-secrets.sh
# ============================================================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

GCP_PROJECT="feedboost-staging"

echo -e "${GREEN}🔐 Creating Staging Secrets in GCP Secret Manager${NC}"
echo -e "${YELLOW}Project: ${GCP_PROJECT}${NC}"
echo ""

# Check if authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
  echo -e "${RED}❌ Not authenticated to gcloud. Run: gcloud auth login${NC}"
  exit 1
fi

# Set project
gcloud config set project "$GCP_PROJECT" --quiet

echo -e "${YELLOW}📝 You will be prompted to enter values for each secret${NC}"
echo -e "${YELLOW}💡 For staging, you can use test/sandbox values${NC}"
echo ""

# ============================================================================
# Secrets to Create
# ============================================================================

SECRETS=(
  "DB_PASSWORD"
  "ACCESS_TOKEN_SECRET"
  "REFRESH_TOKEN_SECRET"
  "ACCOUNT_TOKEN_SECRET"
  "METABASE_SECRET_KEY"
  "STRIPE_WEBHOOK_SECRET"
  "STRIPE_SECRET_KEY"
  "MAILJET_API_KEY"
  "MAILJET_API_SECRET"
)

SUCCESS_COUNT=0
ERROR_COUNT=0

for secret_name in "${SECRETS[@]}"; do
  echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${GREEN}Secret: ${secret_name}${NC}"

  # Check if already exists
  if gcloud secrets describe "$secret_name" --project="$GCP_PROJECT" &> /dev/null; then
    echo -e "${YELLOW}⚠️  Secret already exists${NC}"
    read -p "Update with new version? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
      echo -e "${YELLOW}⏭️  Skipped${NC}"
      echo ""
      continue
    fi

    # Add new version
    read -sp "Enter value for ${secret_name}: " secret_value
    echo

    if [ -z "$secret_value" ]; then
      echo -e "${RED}❌ Empty value, skipped${NC}"
      echo ""
      continue
    fi

    if echo -n "$secret_value" | gcloud secrets versions add "$secret_name" \
      --data-file=- \
      --project="$GCP_PROJECT" &> /dev/null; then
      echo -e "${GREEN}✅ New version created${NC}"
      ((SUCCESS_COUNT++))
    else
      echo -e "${RED}❌ Failed to create new version${NC}"
      ((ERROR_COUNT++))
    fi
  else
    # Create new secret
    echo -e "${YELLOW}💡 Tip: For ${secret_name}${NC}"
    case "$secret_name" in
      "DB_PASSWORD")
        echo "   Generate secure password: openssl rand -base64 32"
        ;;
      "ACCESS_TOKEN_SECRET"|"REFRESH_TOKEN_SECRET"|"ACCOUNT_TOKEN_SECRET")
        echo "   Generate JWT secret: openssl rand -base64 64"
        ;;
      "STRIPE_SECRET_KEY")
        echo "   Use Stripe test key: sk_test_..."
        ;;
      "STRIPE_WEBHOOK_SECRET")
        echo "   Use Stripe test webhook secret: whsec_..."
        ;;
      "MAILJET_API_KEY"|"MAILJET_API_SECRET")
        echo "   Get from Mailjet dashboard"
        ;;
      "METABASE_SECRET_KEY")
        echo "   Generate random key: openssl rand -base64 32"
        ;;
    esac

    read -sp "Enter value for ${secret_name}: " secret_value
    echo

    if [ -z "$secret_value" ]; then
      echo -e "${RED}❌ Empty value, skipped${NC}"
      echo ""
      continue
    fi

    if echo -n "$secret_value" | gcloud secrets create "$secret_name" \
      --data-file=- \
      --replication-policy="automatic" \
      --project="$GCP_PROJECT" &> /dev/null; then
      echo -e "${GREEN}✅ Secret created${NC}"
      ((SUCCESS_COUNT++))
    else
      echo -e "${RED}❌ Failed to create secret${NC}"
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
echo -e "${GREEN}Secrets Creation Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "✅ Success:     ${GREEN}${SUCCESS_COUNT}${NC}"
echo -e "❌ Errors:      ${RED}${ERROR_COUNT}${NC}"
echo ""

if [ $SUCCESS_COUNT -gt 0 ]; then
  echo -e "${GREEN}✅ Secrets successfully created in GCP Secret Manager${NC}"
  echo ""
  echo -e "${YELLOW}📋 Next Steps:${NC}"
  echo "   1. Verify secrets in GCP Console:"
  echo "      https://console.cloud.google.com/security/secret-manager?project=${GCP_PROJECT}"
  echo ""
  echo "   2. Grant Cloud Run service account access to secrets:"
  echo "      (This will be done automatically during deployment)"
  echo ""
fi

# List created secrets
echo -e "${YELLOW}📝 Current secrets in staging:${NC}"
gcloud secrets list --project="$GCP_PROJECT" --format="table(name,createTime)"
echo ""

echo -e "${GREEN}🎉 Done!${NC}"
