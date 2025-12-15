import yargs from "yargs";
import { hideBin } from "yargs/helpers";
import { registerBackupCommand } from "./commands/backup";
import { registerConfigureCommand } from "./commands/configure";
import { registerRestoreCommand } from "./commands/restore";

const cli = yargs(hideBin(process.argv))
    .scriptName("db-util")
    .usage("Usage: $0 <command> [options]")
    .strict()
    .demandCommand(1, "Specify a command")
    .help("help")
    .alias("h", "help")
    .version(false)
    .wrap(100);;

registerBackupCommand(cli);
registerConfigureCommand(cli);
registerRestoreCommand(cli);

cli.parse();