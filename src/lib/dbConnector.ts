import { DATABASE_CONNECTION_ERROR, DATABASE_CONNECTION_SUCCESS } from "../constants";
import type { MySqlDbConfig, MongoDbConfig, PostgresDbConfig } from "../types/types";
import mysql from "mysql2/promise";
import chalk from "chalk";
import { MongoClient } from "mongodb";
import { Client } from "pg";

export async function testMysqlConnection(config: MySqlDbConfig, spinner: any): Promise<boolean> {
    const { uri } = config;
    try {
        const connection = await mysql.createConnection({
            uri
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

export async function testMongoDbConnection(config: MongoDbConfig, spinner: any) {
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
        database: databaseName,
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