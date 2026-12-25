import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const nodeEnv = process.env.NODE_ENV || "development";

const env = {
    nodeEnv,
    isProduction: nodeEnv === "production",
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI || "",
    jwtSecret: process.env.JWT_SECRET || "",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
    bcryptSaltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
    resetPasswordExpiresMinutes: Number(process.env.RESET_PASSWORD_EXPIRES_MINUTES) || 15
};

export default env;
