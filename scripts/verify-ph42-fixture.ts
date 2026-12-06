import { evaluatePh42Fixture } from "./ph42-fixture";

const result = evaluatePh42Fixture();
console.log(JSON.stringify(result));
if (result.status === "fail") process.exitCode = 1;
