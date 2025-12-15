import { spawn } from "child_process";
import type { PostgresDbConfig } from "../../types/types";
import fs from "fs";
import path from "path";
import chalk from "chalk";
import { Client } from "pg";
import { DATABSE_CREATED_SUCCESS } from "../../constants";

function makeEnv(cfg: PostgresDbConfig) {
    return {
        ...process.env,
        PGPASSWORD: cfg.password
    };
}


export async function testPostgresConnection(
    config: PostgresDbConfig,
    spinner: any
): Promise<boolean> {
    const { host, port, user, password, databaseName, ssl } = config;

    const client = new Client({
        host,
        port: Number(port),
        user,
        password,
        database: "postgres",
        ssl: ssl ?? false
    });

    try {
        await client.connect();
        await client.query("SELECT 1");
        await client.end();

        spinner.succeed(chalk.green("PostgreSQL connection successful"));
        return true;
    } catch (error) {
        if (error instanceof Error) {
            spinner.fail(chalk.red("PostgreSQL connection failed"), error.message);
        } else {
            spinner.fail(
                chalk.red("PostgreSQL connection failed"),
                String(error)
            );
        }
        return false;
    }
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

async function ensurePostgresDbExists(cfg: PostgresDbConfig) {
    const client = new Client({
        host: cfg.host,
        port: Number(cfg.port),
        user: cfg.user,
        password: cfg.password,
        database: "postgres",
        ssl: cfg.ssl ?? false
    });

    await client.connect();

    const check = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [cfg.databaseName]);
    if (check.rowCount === 0) {
        const safeName = cfg.databaseName.replace(/"/g, '""');
        await client.query(`CREATE DATABASE "${safeName}"`);
        console.log(chalk.green(`\n${DATABSE_CREATED_SUCCESS}: ${cfg.databaseName}\n`));
    } else {
        console.log(chalk.yellow(`Database already exists: ${cfg.databaseName}`));
    }

    await client.end();
}

export async function restorePostgres(cfg: PostgresDbConfig, backupFile: string): Promise<void> {
    const abs = path.resolve(backupFile);
    if (!fs.existsSync(abs)) {
        throw new Error(`Backup file not found: ${abs}`);
    }

    await ensurePostgresDbExists(cfg);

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