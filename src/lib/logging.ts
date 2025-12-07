import fs from "fs";
import path from "path";

const logFile = path.join(process.cwd(), "backup-log.txt");

export type LogStatus = "SUCCESS" | "FAILURE" | "RUNNING";

export interface LoggerInput {
    command: string;
    startTime: string;
    endTime: string;
    status: LogStatus;
    time: string;
    stderr?: string;
    error?: string;
}

export function logger({
    command,
    startTime,
    endTime,
    status,
    time,
    stderr,
    error,
}: LoggerInput): void {
    const log = `
Command: ${command}
Start Time: ${startTime}
End Time: ${endTime}
Status: ${status}
Time: ${time}
Stderr: ${stderr ?? "N/A"}
Error: ${error ?? "N/A"}
----------------------------------------
`;

    try {
        fs.appendFileSync(logFile, log);
    } catch (err) {
        console.error("Failed to write log:", err);
    }
}
