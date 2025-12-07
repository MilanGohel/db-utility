import fs from "fs";
import path from "path";
import type { DbConfig } from "@types/dbConfig";

export function loadConfig(configPath: string): DbConfig {
    const abs = path.resolve(configPath);
    if (!fs.existsSync(abs)) {
        throw new Error(`Config file not found: ${abs}`);
    }
    const raw = fs.readFileSync(abs, "utf-8");
    const data = JSON.parse(raw);

    if (!data.type || !data.backupDir) {
        throw new Error("Invalid config: missing type or backupDir");
    }

    return data as DbConfig;
}

export function saveConfig(configPath: string, cfg: DbConfig): void {
    const abs = path.resolve(configPath);
    const dir = path.dirname(abs);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(abs, JSON.stringify(cfg, null, 2), "utf-8");
}
