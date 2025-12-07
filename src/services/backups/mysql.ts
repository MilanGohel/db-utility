import { spawn } from "child_process";
import { type MySqlDbConfig } from "../../types/types";
import path from "path";
import fs from "fs";

function makeEnv(cfg: MySqlDbConfig) {
    return {
        ...process.env,
        MYSQL_PWD: cfg.password
    };
}

export async function backupMySql(cfg: MySqlDbConfig): Promise<string> {
    if (!fs.existsSync(cfg.backupDir)) {
        fs.mkdirSync(cfg.backupDir, { recursive: true });
    }

    const ts = new Date().toISOString().replace(/[:]/g, "-");
    const fileName = `${cfg.databaseName}_${ts}.sql`;
    const outPath = path.join(cfg.backupDir, fileName);

    await new Promise<void>((resolve, reject) => {
        const out = fs.createWriteStream(outPath);

        const proc = spawn(
            "mysqldump",
            [
                "-h",
                cfg.host,
                "-P",
                cfg.port,
                "-u",
                cfg.user,
                cfg.databaseName
            ],
            { env: makeEnv(cfg) }
        );

        proc.stdout.pipe(out);
        proc.stderr.on("data", (chunk) => {
            console.error(String(chunk));
        });

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`mysqldump failed with code ${code}`));
        });
    });

    return outPath;
}


export async function restoreMysql(cfg: MySqlDbConfig, backupFile: string): Promise<void> {
    const abs = path.resolve(backupFile);
    if (!fs.existsSync(abs)) {
        throw new Error(`Backup file not found ${abs}`);
    }

    await new Promise<void>((resolve, reject) => {
        const fileReader = fs.createReadStream(abs);

        const proc = spawn(
            "mysql",
            [
                "-h",
                cfg.host,
                "-P",
                cfg.port,
                "-u",
                cfg.user,
                cfg.databaseName
            ],
            { env: makeEnv(cfg) }
        );

        fileReader.pipe(proc.stdin);

        proc.stderr.on("data", (chunk) => {
            console.error(String(chunk));
        })

        proc.on("exit", (code) => {
            if (code === 0) resolve();
            else reject(new Error(`mysql restore failed with code ${code}`));
        });

    })
}