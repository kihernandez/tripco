// eslint.config.js
import js from "@eslint/js";
import globals from "globals";
import eslintPluginPrettier from "eslint-plugin-prettier";
import eslintConfigPrettier from "eslint-config-prettier";

export default [
  {
    files: ["**/*.js", "**/*.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.browser,
    },
    plugins: {
      prettier: eslintPluginPrettier,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...eslintConfigPrettier.rules,
      "prettier/prettier": "warn", // Prettier formatting issues show as warnings
      "no-unused-vars": "warn", // Warn on unused variables
      "no-console": "warn", // Console statements are warnings, not errors
    },
    ignores: ["dist/", "node_modules/"],
  },
];
