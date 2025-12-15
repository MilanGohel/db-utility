import type { Argv } from "yargs";
import type { DbConfig, MongoDbConfig, MySqlDbConfig, PostgresDbConfig } from "../types/types";
import { saveConfig } from "../config/fileConfig";
import chalk from "chalk";
import { CONFIG_WRITTEN_SUCCESS } from "../constants";
import path from "path";

export function registerConfigureCommand(y: Argv) {
    y.command(
        "configure",
        "Create a database config file.",
        cmd =>
            cmd
                .usage("db-util configure <mysql|postgres|mongo>")
                .help()
                .command(
                    "mysql",
                    "Configure a MySQL database",
                    (y2) =>
                        y2
                            .usage("db-util configure mysql [options]")
                            .option("out", {
                                type: "string",
                                describe: "Path where the config file will be written",
                                default: path.join(process.cwd(), "db-util.config.json")
                            })
                            .option("host", {
                                type: "string",
                                describe: "MySQL host",
                                default: "localhost"
                            })
                            .option("port", {
                                type: "string",
                                describe: "MySQL port",
                                default: "3306"
                            })
                            .option("user", {
                                type: "string",
                                describe: "MySQL username",
                                demandOption: true
                            })
                            .option("password", {
                                type: "string",
                                describe: "MySQL password",
                                demandOption: true
                            })
                            .option("databaseName", {
                                type: "string",
                                describe: "Target database name",
                                demandOption: true
                            })
                            .option("backupDir", {
                                type: "string",
                                describe: "Directory where backups will be saved",
                                default: "./backup"
                            })
                            .example(
                                "db-util configure mysql --user root --password secret --databaseName app",
                                "Create a MySQL config using default host and port"
                            )
                            .help(),
                    (args) => {
                        const cfg: MySqlDbConfig = {
                            type: "mysql",
                            host: String(args.host),
                            port: String(args.port),
                            user: String(args.user),
                            password: String(args.password),
                            databaseName: String(args.databaseName),
                            backupDir: String(args.backupDir)
                        };

                        saveConfig(args.out as string, cfg as DbConfig);
                        console.log(chalk.green(CONFIG_WRITTEN_SUCCESS));
                        console.log(chalk.gray(`Path: ${args.out}`));
                    }
                )
                .help()
                .command(
                    "postgres",
                    "Configure PostgresSQL",
                    y2 =>
                        y2
                            .option("out", {
                                type: "string",
                                default: "./db-util.config.json",
                                describe: "Output path where the config file will be written"
                            })
                            .option("host", {
                                type: "string",
                                default: "localhost",
                                demandOption: true,
                                describe: "Database server hostname or IP address"
                            })
                            .option("port", {
                                type: "string",
                                demandOption: true,
                                describe: "Database server port"
                            })
                            .option("user", {
                                type: "string",
                                demandOption: true,
                                describe: "Database username"
                            })
                            .option("password", {
                                type: "string",
                                demandOption: true,
                                describe: "Database user password"
                            })
                            .option("databaseName", {
                                type: "string",
                                demandOption: true,
                                describe: "Target database name"
                            })
                            .option("backupDir", {
                                type: "string",
                                default: "./backup",
                                describe: "Directory where database backups will be stored"
                            })
                            .option("ssl", {
                                type: "boolean",
                                default: false,
                                describe: "Enable SSL for database connection"
                            }),
                    args => {
                        const cfg: PostgresDbConfig = {
                            type: "postgres",
                            host: String(args.host),
                            port: String(args.port),
                            user: String(args.user),
                            password: String(args.password),
                            databaseName: String(args.databaseName),
                            backupDir: String(args.backupDir),
                            ssl: Boolean(args.ssl)
                        };
                        saveConfig(args.out as string, cfg as DbConfig)
                        chalk.green(CONFIG_WRITTEN_SUCCESS);
                    }
                )
                .command(
                    "mongo",
                    "Configure MongoDB",
                    y2 =>
                        y2
                            .option("out", {
                                type: "string",
                                default: "./db-util.config.json",
                                describe: "Output path where the config file will be written"
                            })
                            .option("uri", {
                                type: "string",
                                demandOption: true,
                                describe: "MongoDB connection URI"
                            })
                            .option("databaseName", {
                                type: "string",
                                demandOption: true,
                                describe: "Target MongoDB database name"
                            })
                            .option("backupDir", {
                                type: "string",
                                default: "./backup",
                                describe: "Directory where database backups will be stored"
                            }),
                    args => {
                        const cfg: MongoDbConfig = {
                            type: "mongo",
                            uri: String(args.uri),
                            databaseName: String(args.databaseName),
                            backupDir: String(args.backupDir)
                        };
                        saveConfig(args.out as string, cfg as DbConfig);
                        chalk.green(CONFIG_WRITTEN_SUCCESS);
                    }
                )
                .demandCommand(1, "You must specify a database type (mysql/postgres/mongo)"),
        () => { }
    )

}