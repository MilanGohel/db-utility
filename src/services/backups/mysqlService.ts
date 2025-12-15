import { spawn } from "child_process";
import { type MySqlDbConfig } from "../../types/types";
import path from "path";
import fs from "fs";
import mysql from "mysql2/promise";
import chalk from "chalk";
import { DATABASE_CONNECTION_ERROR, DATABASE_CONNECTION_SUCCESS } from "../../constants";

function makeEnv(cfg: MySqlDbConfig) {
  return {
    ...process.env,
    MYSQL_PWD: cfg.password
  };
}

export async function testMysqlConnection(config: MySqlDbConfig, spinner: any): Promise<boolean> {
  const { host, user, databaseName, password } = config;
  try {
    const connection = await mysql.createConnection({
      host,
      user,
      password,
    });

    await connection.end();
    spinner.succeed(chalk.green(DATABASE_CONNECTION_SUCCESS));
    return true;
  } catch (error) {
    if (error instanceof (Error))
      spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR), error.message);
    else
      spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR), String(error));
    return false;
  }
}

export async function backupMySql(cfg: MySqlDbConfig): Promise<string> {
  if (!fs.existsSync(cfg.backupDir)) {
    fs.mkdirSync(cfg.backupDir, { recursive: true });
  }

  const ts = new Date().toISOString().replaceAll(":", "-");
  const fileName = `${cfg.databaseName}_${ts}.sql`;
  const outPath = path.join(cfg.backupDir, fileName);

  await new Promise<void>((resolve, reject) => {
    const out = fs.createWriteStream(outPath);
    let stderr = "";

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

    proc.stderr.on("data", chunk => {
      const str = String(chunk);
      stderr += str;
      console.error(str);
    });

    proc.on("exit", code => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `mysqldump failed with code ${code}${stderr ? `\nStderr: ${stderr}` : ""
            }`
          )
        );
      }
    });

    proc.on("error", err => {
      reject(err);
    });
  });

  return outPath;
}

export async function ensureMysqlDbExists(cfg: MySqlDbConfig) {
  const conn = await mysql.createConnection({
    host: cfg.host,
    port: Number(cfg.port),
    user: cfg.user,
    password: cfg.password
  });

  const db = cfg.databaseName;

  await conn.query(`CREATE DATABASE IF NOT EXISTS ${escapeIdentifier(db)}`);

  await conn.end();
}
function escapeIdentifier(name: string) {
  return "`" + name.replace(/`/g, "``") + "`";
}

export async function restoreMySql(cfg: MySqlDbConfig, backupFile: string): Promise<void> {
  const abs = path.resolve(backupFile);
  if (!fs.existsSync(abs)) {
    throw new Error(`Backup file not found: ${abs}`);
  }

  await ensureMysqlDbExists(cfg);

  await new Promise<void>((resolve, reject) => {
    const inp = fs.createReadStream(abs);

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

    inp.pipe(proc.stdin);

    proc.stderr.on("data", (chunk) => {
      console.error(String(chunk));
    });

    proc.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`mysql restore failed with code ${code}`));
    });
  });
}