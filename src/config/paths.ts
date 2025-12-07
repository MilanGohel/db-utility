import os from "os";
import path from "path";

export const CONFIG_DIR = path.join(os.homedir(), ".db-utility");
export const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");
export const LOG_FILE = path.join(CONFIG_DIR, "logs.jsonl");

