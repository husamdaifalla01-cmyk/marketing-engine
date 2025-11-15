#!/usr/bin/env node
/**
 * Validate Environment Variables
 *
 * Checks that all required environment variables are set
 * and have valid formats.
 */

const fs = require('fs');
const path = require('path');

// ANSI color codes
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  reset: '\x1b[0m',
};

// Required environment variables
const REQUIRED_VARS = {
  // Database
  DATABASE_URL: {
    required: true,
    format: /^postgresql:\/\/.+/,
    description: 'PostgreSQL database connection string',
  },
  REDIS_URL: {
    required: true,
    format: /^redis:\/\/.+/,
    description: 'Redis connection string',
  },

  // JWT
  JWT_SECRET: {
    required: true,
    minLength: 32,
    description: 'JWT secret key (min 32 characters)',
  },

  // AI Services
  ANTHROPIC_API_KEY: {
    required: true,
    format: /^sk-ant-.+/,
    description: 'Anthropic Claude API key',
  },
  OPENAI_API_KEY: {
    required: false,
    format: /^sk-.+/,
    description: 'OpenAI API key (fallback)',
  },

  // Node Environment
  NODE_ENV: {
    required: true,
    enum: ['development', 'production', 'test'],
    description: 'Node environment',
  },
};

function validateEnv() {
  console.log('🔍 Validating environment variables...\n');

  let hasErrors = false;
  let hasWarnings = false;

  // Check .env file exists
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    console.log(`${colors.yellow}⚠️  Warning: .env file not found${colors.reset}`);
    console.log(`   Create one based on .env.example\n`);
    hasWarnings = true;
  }

  // Validate each required variable
  for (const [varName, config] of Object.entries(REQUIRED_VARS)) {
    const value = process.env[varName];

    // Check if required variable is missing
    if (config.required && !value) {
      console.log(`${colors.red}❌ ${varName}${colors.reset}`);
      console.log(`   ${config.description}`);
      console.log(`   Status: Missing (required)\n`);
      hasErrors = true;
      continue;
    }

    // Skip optional variables that aren't set
    if (!config.required && !value) {
      console.log(`${colors.yellow}⚠️  ${varName}${colors.reset}`);
      console.log(`   ${config.description}`);
      console.log(`   Status: Not set (optional)\n`);
      hasWarnings = true;
      continue;
    }

    // Validate format
    if (config.format && value && !config.format.test(value)) {
      console.log(`${colors.red}❌ ${varName}${colors.reset}`);
      console.log(`   ${config.description}`);
      console.log(`   Status: Invalid format\n`);
      hasErrors = true;
      continue;
    }

    // Validate enum
    if (config.enum && value && !config.enum.includes(value)) {
      console.log(`${colors.red}❌ ${varName}${colors.reset}`);
      console.log(`   ${config.description}`);
      console.log(`   Status: Invalid value. Must be one of: ${config.enum.join(', ')}\n`);
      hasErrors = true;
      continue;
    }

    // Validate minimum length
    if (config.minLength && value && value.length < config.minLength) {
      console.log(`${colors.red}❌ ${varName}${colors.reset}`);
      console.log(`   ${config.description}`);
      console.log(`   Status: Too short (minimum ${config.minLength} characters)\n`);
      hasErrors = true;
      continue;
    }

    // Variable is valid
    console.log(`${colors.green}✓ ${varName}${colors.reset}`);
    console.log(`   ${config.description}`);
    console.log(`   Status: Valid\n`);
  }

  // Summary
  console.log('─'.repeat(50));
  if (hasErrors) {
    console.log(`${colors.red}❌ Validation failed with errors${colors.reset}`);
    console.log('Please fix the errors above before continuing.\n');
    process.exit(1);
  } else if (hasWarnings) {
    console.log(`${colors.yellow}⚠️  Validation passed with warnings${colors.reset}`);
    console.log('Some optional variables are not set.\n');
    process.exit(0);
  } else {
    console.log(`${colors.green}✓ All environment variables are valid${colors.reset}\n`);
    process.exit(0);
  }
}

// Run validation
validateEnv();
