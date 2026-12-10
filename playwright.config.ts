import { defineConfig } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
    testDir: "./tests",

    use: {
        headless: true,
        baseURL: 'https://advisor.forastaging.net',

        launchOptions: {
            slowMo: 2000,
        },
    },
    

    projects: [
        {
            name: 'chromium',
            use: {
                browserName: 'chromium',
            },
        },
    ],
});