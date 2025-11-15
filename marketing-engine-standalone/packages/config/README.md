# @dryjets/config

Shared configuration files for the DryJets monorepo.

## Contents

- **eslint-preset.js** - Shared ESLint configuration
- **tsconfig.base.json** - Base TypeScript configuration
- **prettier.config.js** - Shared Prettier configuration
- **jest.preset.js** - Shared Jest configuration

## Usage

### ESLint

```js
// .eslintrc.js
module.exports = {
  extends: ['./packages/config/eslint-preset.js'],
};
```

### TypeScript

```json
// tsconfig.json
{
  "extends": "../../packages/config/tsconfig.base.json",
  "compilerOptions": {
    // Project-specific overrides
  }
}
```

### Prettier

```js
// prettier.config.js
module.exports = require('@dryjets/config/prettier.config.js');
```

### Jest

```js
// jest.config.js
module.exports = {
  ...require('@dryjets/config/jest.preset.js'),
  // Project-specific overrides
};
```
