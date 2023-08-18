const { eslintConfig } = require('@nersent/js/eslint')
const { deepMerge } = require('@nersent/js');
module.exports = deepMerge(eslintConfig(), {
  "parserOptions": {
    "project": ['./tsconfig.json', './tsconfig.lib.json', './tsconfig.cli.json', './tsconfig.example.json'],
  }
});
