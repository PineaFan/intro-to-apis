import globals from "globals";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import prettierConfig from "eslint-config-prettier";

export default [
    {
        ignores: [
            "node_modules/**",
            "dist/**",
            "build/**",
            ".turbo/**",
            "**/*.js",
            "**/*.jsx",
            "test.ts",
            ".next/**",
            "**/*.d.ts"
        ]
    },
    {
        files: ["**/*.ts", "**/*.tsx"],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                project: "./tsconfig.json",
                sourceType: "module",
                ecmaVersion: "latest"
            },
            globals: {
                ...globals.node
            }
        },
        plugins: {
            "@typescript-eslint": tsPlugin
        },
        rules: {
            ...tsPlugin.configs["strict-type-checked"].rules,
            ...prettierConfig.rules,

            "prefer-const": "error",
            eqeqeq: ["error", "always"],
            "no-throw-literal": "error",
            "no-constant-condition": ["error", { checkLoops: "allExceptWhileTrue" }],

            "@typescript-eslint/restrict-template-expressions": "error",
            "@typescript-eslint/use-unknown-in-catch-callback-variable": "error",
            "@typescript-eslint/no-explicit-any": "error",
            "@typescript-eslint/no-floating-promises": "error",
            "@typescript-eslint/no-misused-promises": "error",
            "@typescript-eslint/no-non-null-assertion": "warn",
            "@typescript-eslint/no-confusing-void-expression": "warn",
            "@typescript-eslint/switch-exhaustiveness-check": "error",

            "@typescript-eslint/explicit-function-return-type": [
                "warn",
                { allowExpressions: true, allowTypedFunctionExpressions: true }
            ],
            "no-nested-ternary": "warn",

            "@typescript-eslint/no-unnecessary-condition": ["warn", { allowConstantLoopConditions: true }],
            "@typescript-eslint/no-dynamic-delete": "warn",
            "@typescript-eslint/no-unnecessary-type-assertion": "warn",

            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_"
                }
            ],

            "@typescript-eslint/consistent-type-imports": [
                "error",
                {
                    prefer: "type-imports",
                    fixStyle: "inline-type-imports"
                }
            ],

            "max-nested-callbacks": ["warn", 4],
            "max-lines-per-function": ["warn", 150],
            "max-params": ["warn", 4]
        }
    }
];
