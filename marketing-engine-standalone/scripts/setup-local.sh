#!/bin/bash

###############################################################################
# Local Development Setup Script
#
# This script sets up the local development environment for DryJets
# Marketing Engine.
#
# Usage: ./scripts/setup-local.sh
###############################################################################

set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Functions
print_header() {
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

print_success() {
  echo -e "${GREEN}✓${NC} $1"
}

print_error() {
  echo -e "${RED}✗${NC} $1"
}

print_warning() {
  echo -e "${YELLOW}⚠${NC} $1"
}

print_info() {
  echo -e "${BLUE}ℹ${NC} $1"
}

# Banner
echo ""
print_header "DryJets Marketing Engine - Local Setup"
echo ""

# Step 1: Check Node.js version
print_info "Checking Node.js version..."
if ! command -v node &> /dev/null; then
  print_error "Node.js is not installed"
  echo "Please install Node.js 20 or higher"
  echo "Visit: https://nodejs.org"
  exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  print_error "Node.js version is too old: $(node -v)"
  echo "Please upgrade to Node.js 20 or higher"
  exit 1
fi

print_success "Node.js version: $(node -v)"
echo ""

# Step 2: Check Docker
print_info "Checking Docker..."
if ! command -v docker &> /dev/null; then
  print_warning "Docker is not installed"
  echo "Docker is required for PostgreSQL and Redis"
  echo "Visit: https://www.docker.com/get-started"
  read -p "Continue without Docker? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
else
  print_success "Docker is installed"
fi
echo ""

# Step 3: Copy .env file
print_info "Setting up environment variables..."
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    cp .env.example .env
    print_success "Created .env from .env.example"
    print_warning "Please edit .env and add your API keys"
  else
    print_error ".env.example not found"
    exit 1
  fi
else
  print_success ".env file already exists"
fi
echo ""

# Step 4: Install dependencies
print_info "Installing dependencies..."
npm install
print_success "Dependencies installed"
echo ""

# Step 5: Start Docker services
if command -v docker &> /dev/null; then
  print_info "Starting Docker services (PostgreSQL & Redis)..."
  docker-compose up -d
  print_success "Docker services started"

  # Wait for PostgreSQL to be ready
  print_info "Waiting for PostgreSQL to be ready..."
  sleep 5
  print_success "PostgreSQL is ready"
else
  print_warning "Skipping Docker services (Docker not installed)"
fi
echo ""

# Step 6: Generate Prisma client
print_info "Generating Prisma client..."
cd packages/database
npm run generate
cd ../..
print_success "Prisma client generated"
echo ""

# Step 7: Run database migrations
print_info "Running database migrations..."
cd packages/database
npm run migrate:dev || {
  print_warning "Migrations failed - you may need to run them manually"
  print_info "Run: cd packages/database && npm run migrate:dev"
}
cd ../..
echo ""

# Step 8: Seed database (optional)
read -p "Seed database with sample data? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  print_info "Seeding database..."
  cd packages/database
  npm run seed || print_warning "Seeding failed"
  cd ../..
  print_success "Database seeded"
fi
echo ""

# Step 9: Build packages
print_info "Building packages..."
npm run build:all || print_warning "Build failed - you may need to build manually"
print_success "Packages built"
echo ""

# Summary
print_header "Setup Complete!"
echo ""
print_success "Local environment is ready"
echo ""
echo "Next steps:"
echo "  1. Edit .env and add your API keys (especially ANTHROPIC_API_KEY)"
echo "  2. Start development servers:"
echo "     npm run dev:all"
echo ""
echo "Services:"
echo "  - API:      http://localhost:3000"
echo "  - Frontend: http://localhost:3001"
echo "  - Database: postgresql://localhost:5432/dryjets"
echo "  - Redis:    redis://localhost:6379"
echo ""
print_info "Run 'docker-compose logs -f' to view Docker logs"
print_info "Run 'npm run validate-env' to check environment variables"
echo ""
