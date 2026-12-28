const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");
const ts = require("typescript");

// Execute the real service with only its server boundaries replaced.
function catalogService() {
  const queries = [];
  const db = {
    product: {
      count: async () => 24,
      findMany: async (query) => { queries.push(query); return []; },
    },
    $transaction: (operations) => Promise.all(operations),
  };
  const filename = resolve(__dirname, "../src/server/products/service.ts");
  const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const module = { exports: {} };
  runInNewContext(outputText, {
    exports: module.exports,
    require: (id) => {
      if (id === "server-only") return {};
      if (id === "@/server/db/client") return { db };
      if (id === "@/server/auth/service") return {};
      return require(id);
    },
  }, { filename });
  return { getProductCatalog: module.exports.getProductCatalog, queries };
}

test("opening products without a page parameter loads the first page", async () => {
  const { getProductCatalog, queries } = catalogService();
  const result = await getProductCatalog({});
  assert.equal(result.page, 1);
  assert.equal(queries[0].skip, 0);
  assert.equal(queries[0].take, 12);
});

test("numeric page parameters select the correct offset", async () => {
  const { getProductCatalog, queries } = catalogService();
  for (const page of ["1", "2", "1000000"]) {
    const result = await getProductCatalog({ page });
    assert.equal(result.page, Number(page));
    assert.equal(queries.at(-1).skip, (Number(page) - 1) * 12);
  }
});

test("invalid page parameters are still rejected", async () => {
  const { getProductCatalog, queries } = catalogService();
  for (const page of ["", "0", "-1", "1.5", "abc", "1e2", "1000001", "\\d"]) {
    await assert.rejects(getProductCatalog({ page }), { message: "INVALID_PAGE" });
  }
  assert.equal(queries.length, 0);
});

test("whole-number price filters reach the database query", async () => {
  const { getProductCatalog, queries } = catalogService();
  for (const [minPrice, maxPrice] of [["0", "100"], ["100", "99999999999999"]]) {
    await getProductCatalog({ minPrice, maxPrice });
    assert.equal(queries.at(-1).where.price.gte.toString(), minPrice);
    assert.equal(queries.at(-1).where.price.lte.toString(), maxPrice);
  }
});

test("malformed and reversed price filters are still rejected", async () => {
  const { getProductCatalog, queries } = catalogService();
  for (const value of ["-1", "1.5", "abc", "100000000000000", "\\d"]) {
    await assert.rejects(getProductCatalog({ minPrice: value }), { message: "INVALID_MIN_PRICE" });
    await assert.rejects(getProductCatalog({ maxPrice: value }), { message: "INVALID_MAX_PRICE" });
  }
  await assert.rejects(getProductCatalog({ minPrice: "20", maxPrice: "10" }), { message: "MIN_PRICE_EXCEEDS_MAX" });
  assert.equal(queries.length, 0);
});
