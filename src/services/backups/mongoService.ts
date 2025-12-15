import { spawn } from "child_process";
import type { MongoDbConfig } from "../../types/types";
import fs from "fs";
import path from "path";
import chalk from "chalk";
import { DATABASE_CONNECTION_ERROR, DATABASE_CONNECTION_SUCCESS } from "../../constants";
import { MongoClient } from "mongodb";

export async function backupMongo(cfg: MongoDbConfig): Promise<string> {
    if (!fs.existsSync(cfg.backupDir)) {
        fs.mkdirSync(cfg.backupDir, { recursive: true });
    }

    const ts = new Date().toISOString().replaceAll(":", "-");
    const dirName = `${cfg.backupDir}_${ts}`;
    const outDir = path.join(cfg.backupDir, dirName);

    await new Promise<void>((resolve, reject) => {
        const proc = spawn(
            "mongodump",
            [
                "--uri", cfg.uri,
                "--db", cfg.databaseName,
                "--out", outDir
            ],
            {
                stdio: "inherit"
            }
        )

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`mongodump failed with code ${code}`));
        });
    })

    return outDir;
}

export async function restoreMongo(cfg: MongoDbConfig, backupPath: string): Promise<void> {
    const abs = path.resolve(backupPath);
    if (!fs.existsSync(abs)) {
        throw new Error(`Backup path not found: ${abs}`);
    }

    await new Promise<void>((resolve, reject) => {
        const proc = spawn(
            "mongorestore",
            [
                "--uri",
                cfg.uri,
                "--db",
                cfg.databaseName,
                abs
            ],
            { stdio: "inherit" }
        );

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`mongorestore failed with code ${code}`));
        });
    });
}

export async function testMongoDbConnection(config: MongoDbConfig, spinner: any): Promise<boolean> {
    const { uri } = config;
    try {
        const connection = new MongoClient(uri);
        await connection.connect();
        await connection.close();

        spinner.succeed(chalk.green(DATABASE_CONNECTION_SUCCESS));
        return true;
    } catch (error) {
        if (error instanceof (Error)) {
            spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR), error.message)
        }
        else {
            spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR, String(error)));
        }
        return false;
    }
}
