import { spawn } from "child_process";
import type { PostgresDbConfig } from "../../types/types";
import fs from "fs";
import path from "path";
function makeEnv(cfg: PostgresDbConfig) {
    return {
        ...process.env,
        PGPASSWORD: cfg.password
    };
}


export async function backupPostgres(cfg: PostgresDbConfig): Promise<string> {
    if (!fs.existsSync(cfg.backupDir)) {
        fs.mkdirSync(cfg.backupDir, { recursive: true });
    }

    const ts = new Date().toISOString().replace(/[:]/g, "-");
    const fileName = `${cfg.databaseName}_${ts}.dump`;
    const outPath = path.join(cfg.backupDir, fileName);

    await new Promise<void>((resolve, reject) => {
        const proc = spawn(
            "pg_dump",
            [
                "-h",
                cfg.host,
                "-p",
                cfg.port,
                "-U",
                cfg.user,
                "-F",
                "c",
                "-d",
                cfg.databaseName,
                "-f",
                outPath
            ],
            { env: makeEnv(cfg), stdio: "inherit" }
        );

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`pg_dump failed with code ${code}`));
        });
    });

    return outPath;
}


export async function restorePostgres(cfg: PostgresDbConfig, backupFile: string): Promise<void> {
    const abs = path.resolve(backupFile);
    if (!fs.existsSync(abs)) {
        throw new Error(`Backup file not found: ${abs}`);
    }

    await new Promise<void>((resolve, reject) => {
        const proc = spawn(
            "pg_restore",
            [
                "-h",
                cfg.host,
                "-p",
                cfg.port,
                "-U",
                cfg.user,
                "-d",
                cfg.databaseName,
                "--clean",
                abs
            ],
            { env: makeEnv(cfg), stdio: "inherit" }
        );

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`pg_restore failed with code ${code}`));
        });
    });
}