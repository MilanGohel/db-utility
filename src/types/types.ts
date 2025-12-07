export interface BaseDbConfig {
    type: "mysql" | "postgres" | "mongo";
    backupDir: string;
    uri: string;
}


export interface MySqlDbConfig extends BaseDbConfig {
    type: "mysql";
    host: string;
    port: string;
    user: string;
    password: string;
    databaseName: string;
}

export interface PostgresDbConfig extends BaseDbConfig {
    type: "postgres";
    host: string;
    port: string;
    user: string;
    password: string;
    databaseName: string;
    ssl?: boolean;
}

export interface MongoDbConfig extends BaseDbConfig {
    type: "mongo";
    uri: string;
    databaseName: string;
}

export type DbConfig =
    | MySqlDbConfig
    | PostgresDbConfig
    | MongoDbConfig;


