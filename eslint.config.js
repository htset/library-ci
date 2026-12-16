import comments from "@eslint-community/eslint-plugin-eslint-comments/configs";
import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import sonarjs from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";

export default defineConfig([
  globalIgnores(["coverage/", "docs/"]),
  {
    files: ["**/*.{js,mjs,cjs}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.node },
    rules: {
      eqeqeq: "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },
  sonarjs.configs.recommended,
  unicorn.configs.recommended,
  {
    rules: {
      // Our API sends JSON, and JSON has null but no undefined.
      "unicorn/no-null": "off",
      // JSDoc comments ("/** ... */") use an asterisk on every line.
      "unicorn/no-asterisk-prefix-in-documentation-comments": "off",
    },
  },
  comments.recommended,
  // Must be last: turns off every rule that would fight with Prettier.
  prettier,
]);
