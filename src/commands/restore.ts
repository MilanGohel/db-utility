import type { Argv } from "yargs";
import ora from "ora";
import chalk from "chalk";

import {
  DATABASE_CONNECTION_SUCCESS,
  DATABASE_CONNECTION_ERROR,
  TEST_DATABASE_CONNECTION,
  RUNNING_DATABASE_BACKUP,
  DATABSE_BACKUP_SUCCESS,
  DATABSE_BACKUP_FAIL
} from "../constants";

import { loadConfig } from "../config/fileConfig";
import type { DbConfig } from "../types/types";
import { restorePostgres, testPostgresConnection } from "../services/backups/postgresService";
import { restoreMongo, testMongoDbConnection } from "../services/backups/mongoService";
import { restoreMySql, testMysqlConnection } from "../services/backups/mysqlService";


export function registerRestoreCommand(y: Argv) {
  y.command(
    "restore",
    "Restore a database from backup",
    (cmd) =>
      cmd
        .option("config", {
          type: "string",
          describe: "Path to configuration file",
          default: "./db-util.config.json"
        })
        .option("file", {
          type: "string",
          describe: "Backup file or directory to restore",
          demandOption: true
        }),
    async (args) => {
      const spinner = ora();
      const cfg = loadConfig(args.config as string) as DbConfig;
      const file = args.file as string;

      try {
        switch (cfg.type) {
          case "mysql": {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            
            const ok = await testMysqlConnection(cfg, spinner);
            if (!ok) {
              spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR));
              process.exitCode = 1;
              return;
            }
            spinner.succeed(chalk.green(DATABASE_CONNECTION_SUCCESS));

            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            await restoreMySql(cfg, file);
            spinner.succeed(chalk.green(DATABSE_BACKUP_SUCCESS));
            break;
          }

          case "postgres": {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            const ok = await testPostgresConnection(cfg, spinner);
            if (!ok) {
              spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR));
              process.exitCode = 1;
              return;
            }
            spinner.succeed(chalk.green(DATABASE_CONNECTION_SUCCESS));
              
            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            await restorePostgres(cfg, file);
            spinner.succeed(chalk.green(DATABSE_BACKUP_SUCCESS));
            break;
          }

          case "mongo": {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            const ok = await testMongoDbConnection(cfg, spinner);
            if (!ok) {
              spinner.fail(chalk.red(DATABASE_CONNECTION_ERROR));
              process.exitCode = 1;
              return;
            }
            spinner.succeed(chalk.green(DATABASE_CONNECTION_SUCCESS));

            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            await restoreMongo(cfg, file);
            spinner.succeed(chalk.green(DATABSE_BACKUP_SUCCESS));
            break;
          }

          default: {
            const neverType: never = cfg;
            throw new Error(`Unsupported db type: ${(neverType as any).type}`);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (spinner.isSpinning) {
          spinner.fail(chalk.red(DATABSE_BACKUP_FAIL));
        }

        console.error(chalk.red(msg));
        process.exitCode = 1;
      } finally {
        if (spinner.isSpinning) spinner.stop();
      }
    }
  );
}
