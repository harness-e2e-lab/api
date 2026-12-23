// Writes openapi.yaml from the definitions the server uses.
import { writeFileSync } from "node:fs";
import { openapiYaml } from "../src/openapi.js";

writeFileSync(new URL("../openapi.yaml", import.meta.url), openapiYaml());
