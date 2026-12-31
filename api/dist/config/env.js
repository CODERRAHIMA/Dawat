import "dotenv/config";
const getEnv = (key) => {
    const value = process.env[key]?.trim();
    if (!value) {
        throw new Error(`Missing environment variable: ${key}`);
    }
    return value;
};
const getOptionalEnv = (key) => process.env[key]?.trim() || undefined;
const getPort = () => {
    const port = Number(process.env.PORT?.trim() || 8080);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT must be a valid integer between 1 and 65535");
    }
    return port;
};
const getNodeEnvironment = () => {
    const environment = process.env.NODE_ENV?.trim() || "development";
    if (environment !== "development" &&
        environment !== "test" &&
        environment !== "production") {
        throw new Error("NODE_ENV must be one of: development, test, production");
    }
    return environment;
};
export const env = {
    PORT: getPort(),
    NODE_ENV: getNodeEnvironment(),
    DATABASE_URL: getEnv("DATABASE_URL"),
    CLIENT_URL: getEnv("CLIENT_URL"),
    BETTER_AUTH_URL: getEnv("BETTER_AUTH_URL"),
    BETTER_AUTH_JWKS_URL: getEnv("BETTER_AUTH_JWKS_URL"),
    IMGBB_API_KEY: getEnv("IMGBB_API_KEY"),
    STRIPE_SECRET_KEY: getEnv("STRIPE_SECRET_KEY"),
    STRIPE_PUBLISHABLE_KEY: getEnv("STRIPE_PUBLISHABLE_KEY"),
    STRIPE_WEBHOOK_SECRET: getOptionalEnv("STRIPE_WEBHOOK_SECRET"),
    GEMINI_API_KEY: getOptionalEnv("GEMINI_API_KEY"),
    GEMINI_MODEL: getOptionalEnv('GEMINI_MODEL') || 'gemini-3.5-flash-lite',
};
