#!/bin/bash
set -e

pnpm test:unit "$@" 
pnpm test:integration "$@"