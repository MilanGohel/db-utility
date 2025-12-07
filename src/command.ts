import yargs from "yargs";
import { hideBin } from "yargs/helpers";

yargs(hideBin(process.argv))
    .command(
        "import",
        "Import data from a file",
        {

        }
    )
    .parse();
