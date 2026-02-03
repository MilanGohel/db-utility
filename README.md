# db-utility

CLI utility for backing up and restoring MySQL, PostgreSQL, and MongoDB databases.

**What it does**
- Generates a config file for your database connection.
- Tests the connection before running a backup or restore.
- Creates timestamped backups in a local directory.
- Restores from a backup file or directory.

## Requirements

- Bun (this project uses Bun to run TypeScript directly).
- Database client tools installed and on your `PATH`.
- MySQL tools: `mysqldump` and `mysql`
- PostgreSQL tools: `pg_dump` and `pg_restore`
- MongoDB tools: `mongodump` and `mongorestore`

## Install

```bash
bun install
```

## CLI Usage

The CLI entry is `index.ts`. You can run it directly with Bun:

```bash
bun run index.ts --help
```

If you install/publish this as a package, it exposes a binary named `db-util`.

### Commands

- `configure` — create a config file for a database type
- `backup` — create a backup using a config file
- `restore` — restore from a backup file/directory using a config file

## Configure

Generate a config file for the DB type you want. By default it writes to `./db-util.config.json`.

```bash
bun run index.ts configure mysql --user root --password secret --databaseName app
bun run index.ts configure postgres --user postgres --password secret --databaseName app --port 5432
bun run index.ts configure mongo --uri "mongodb://localhost:27017" --databaseName app
```

You can choose a different output file:

```bash
bun run index.ts configure mysql --out ./config/db-util.config.json --user root --password secret --databaseName app
```

## Backup

```bash
bun run index.ts backup --config ./db-util.config.json
```

The backup is written to the `backupDir` in your config with a timestamped name:
- MySQL: `<database>_<timestamp>.sql`
- PostgreSQL: `<database>_<timestamp>.dump`
- MongoDB: a directory `<backupDir>_<timestamp>/`

## Restore

```bash
bun run index.ts restore --config ./db-util.config.json --file ./backup/your-backup-file
```

For MongoDB, `--file` should point to the directory created by `mongodump`.

## Config File

The CLI reads a JSON config file. It must include at least `type` and `backupDir`.

### MySQL

```json
{
  "type": "mysql",
  "host": "localhost",
  "port": "3306",
  "user": "root",
  "password": "secret",
  "databaseName": "app",
  "backupDir": "./backup"
}
```

### PostgreSQL

```json
{
  "type": "postgres",
  "host": "localhost",
  "port": "5432",
  "user": "postgres",
  "password": "secret",
  "databaseName": "app",
  "backupDir": "./backup",
  "ssl": false
}
```

### MongoDB

```json
{
  "type": "mongo",
  "uri": "mongodb://localhost:27017",
  "databaseName": "app",
  "backupDir": "./backup"
}
```

## Notes

- The `backupDir` is created automatically if it does not exist.
- `restore` will create the database for MySQL and PostgreSQL if it does not exist.
- S3 storage provider code exists but is not implemented yet.

## Troubleshooting

- If a backup fails, ensure the required database tools are installed and on your `PATH`.
- If connection tests fail, confirm your config values match your database settings.
