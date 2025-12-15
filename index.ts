#! /usr/bin/env bun

import("./src/cli").catch((err) => {
    console.error("[FATAL] CLI bootstrap failed");
    console.error(err);
    process.exit(1);
});
