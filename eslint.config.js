import noComments from "eslint-plugin-no-comments";
import tseslint from "typescript-eslint";

export default tseslint.config(
    {ignores: ["build", "node_modules", "public"]},
    {
        files: ["src/**/*.{ts,tsx}"],
        extends: [...tseslint.configs.recommendedTypeChecked],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "module",
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
        },
        plugins: {
            "no-comments": noComments,
        },
        rules: {
            "prefer-const": "off",
            "@typescript-eslint/no-inferrable-types": "off",
            "@typescript-eslint/no-namespace": "off",
            "@typescript-eslint/no-unsafe-argument": "off",
            "@typescript-eslint/no-unsafe-member-access": "off",
            "@typescript-eslint/no-unsafe-return": "off",
            "@typescript-eslint/no-unsafe-assignment": "off",
            "@typescript-eslint/no-misused-promises": "off",
            "@typescript-eslint/no-unsafe-call": "off",
            "@typescript-eslint/unbound-method": "off",
            "@typescript-eslint/prefer-promise-reject-errors": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_",
                    ignoreRestSiblings: true,
                    args: "after-used",
                    vars: "all",
                    caughtErrors: "all",
                    destructuredArrayIgnorePattern: "^_",
                },
            ],
            "no-comments/disallowComments": [
                "error",
                {
                    allow: ["TODO", "FIXME", "NOTE", "DEBUG"],
                },
            ],
            "@typescript-eslint/prefer-includes": "error",
            "@typescript-eslint/dot-notation": "error",
            "@typescript-eslint/no-explicit-any": "off",
        },
    },
);
