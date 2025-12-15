import type { Argv } from "yargs";
import ora from "ora";
import chalk from "chalk";

import { loadConfig } from "../config/fileConfig";
import type { DbConfig, MongoDbConfig, MySqlDbConfig, PostgresDbConfig } from "../types/types";
import {
  DATABASE_TYPE_NOT_SUPPORT,
  DATABSE_BACKUP_FAIL,
  DATABSE_BACKUP_SUCCESS,
  RUNNING_DATABASE_BACKUP,
  TEST_DATABASE_CONNECTION
} from "../constants";
import {
  backupMySql,
  testMysqlConnection
} from "../services/backups/mysqlService";
import { backupMongo, testMongoDbConnection } from "../services/backups/mongoService";
import { backupPostgres, testPostgresConnection } from "../services/backups/postgresService";

const spinner = ora();

export function registerBackupCommand(y: Argv) {
  y.command(
    "backup",
    "Create a database backup",
    cmd =>
      cmd.option("config", {
        type: "string",
        describe: "Path to config file",
        default: "./db-util.config.json"
      }),
    async args => {
      const cfg = loadConfig(args.config as string) as DbConfig;

      switch (cfg.type) {
        case "mongo": {
          const mongoCfg = cfg as MongoDbConfig;

          try {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            const ok = await testMongoDbConnection(mongoCfg, spinner);
            if (!ok) {
              process.exitCode = 1;
              return;
            }

            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            const startedAt = Date.now();

            const backupPath = await backupMongo(mongoCfg);

            const elapsedMs = Date.now() - startedAt;
            spinner.succeed(
              chalk.green(
                `${DATABSE_BACKUP_SUCCESS}\n` +
                `  Path: ${backupPath}\n` +
                `  Time: ${elapsedMs} ms`
              )
            );
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : String(err);

            spinner.fail(chalk.red(DATABSE_BACKUP_FAIL));
            console.error(chalk.red(`Reason: ${msg}`));
            process.exitCode = 1;
          } finally {
            if (spinner.isSpinning) spinner.stop();
          }
          break;
        }
        case "mysql": {
          const mysqlCfg = cfg as MySqlDbConfig;

          try {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            const ok = await testMysqlConnection(mysqlCfg, spinner);
            if (!ok) {
              process.exitCode = 1;
              return;
            }

            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            const startedAt = Date.now();

            const backupPath = await backupMySql(mysqlCfg);

            const elapsedMs = Date.now() - startedAt;
            spinner.succeed(
              chalk.green(
                `${DATABSE_BACKUP_SUCCESS}\n` +
                `  Path: ${backupPath}\n` +
                `  Time: ${elapsedMs} ms`
              )
            );
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : String(err);

            spinner.fail(chalk.red(DATABSE_BACKUP_FAIL));
            console.error(chalk.red(`Reason: ${msg}`));
            process.exitCode = 1;
          } finally {
            if (spinner.isSpinning) spinner.stop();
          }
          break;
        }
        case "postgres": {
          const postgresCfg = cfg as PostgresDbConfig;

          try {
            spinner.start(chalk.blue(TEST_DATABASE_CONNECTION));
            const ok = await testPostgresConnection(postgresCfg, spinner);
            if (!ok) {
              process.exitCode = 1;
              return;
            }

            spinner.start(chalk.blue(RUNNING_DATABASE_BACKUP));
            const startedAt = Date.now();

            const backupPath = await backupPostgres(postgresCfg);

            const elapsedMs = Date.now() - startedAt;
            spinner.succeed(
              chalk.green(
                `${DATABSE_BACKUP_SUCCESS}\n` +
                `  Path: ${backupPath}\n` +
                `  Time: ${elapsedMs} ms`
              )
            );
          } catch (err) {
            const msg =
              err instanceof Error ? err.message : String(err);

            spinner.fail(chalk.red(DATABSE_BACKUP_FAIL));
            console.error(chalk.red(`Reason: ${msg}`));
            process.exitCode = 1;
          } finally {
            if (spinner.isSpinning) spinner.stop();
          }
          break;
        }
        default : {
          console.log(chalk.red(DATABASE_TYPE_NOT_SUPPORT));
          break;
        }
      }
    }
  );
}
