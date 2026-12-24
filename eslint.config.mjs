import js from "@eslint/js";
import globals from "globals";

export default [
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } }
    },
    rules: {
      "no-unused-vars": ["error", { args: "none" }],
      "eqeqeq": ["error", "smart"]
    }
  },
  { files: ["**/*.mjs"], languageOptions: { globals: globals.node } }
];
