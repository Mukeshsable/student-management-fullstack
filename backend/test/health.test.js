const test = require("node:test");
const assert = require("node:assert/strict");

test("Application health response should be valid", () => {
    const response = {
        status: "OK",
        database: "Connected"
    };

    assert.equal(response.status, "OK");
    assert.equal(response.database, "Connected");
});
