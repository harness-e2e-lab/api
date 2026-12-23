/**
 * The API's interface, in one place.
 * The server builds every body from these definitions and `openapi.yaml` is generated from them,
 * so renaming a field here changes both what is served and what is documented.
 * A field is its schema plus `from`, which reads its value from the internal record.
 */
const field = (schema, from) => ({ schema, from });
const string = { type: "string" };

const itemFields = {
  id: field({ type: "integer" }, (item) => item.id),
  title: field(string, (item) => item.title),
  slug: field(string, (item) => item.slug),
  savedAt: field(string, (item) => item.savedAt),
};

export const models = {
  Health: {
    version: field(string, (health) => health.version),
    ok: field({ type: "boolean" }, (health) => health.ok),
  },
  SlugPreview: { slug: field(string, (preview) => preview.slug) },
  Item: itemFields,
  ItemList: {
    total: field({ type: "integer" }, (list) => list.items.length),
    items: field({ type: "array", items: { $ref: "#/components/schemas/Item" } }, (list) =>
      list.items.map((item) => present("Item", item)),
    ),
  },
  Error: { error: field(string, (failure) => failure.error) },
};

/** The response body of a model for one internal record. */
export function present(model, record) {
  return Object.fromEntries(
    Object.entries(models[model]).map(([name, { from }]) => [name, from(record)]),
  );
}

/** Every public operation: its parameters, request body and the model of each response. */
export const operations = [
  {
    method: "get",
    path: "/health",
    operationId: "getHealth",
    responses: { 200: ["The service is up", "Health"] },
  },
  {
    method: "get",
    path: "/slug",
    operationId: "previewSlug",
    parameters: [{ name: "text", in: "query", required: false, schema: string }],
    responses: { 200: ["The slug of the text", "SlugPreview"] },
  },
  {
    method: "get",
    path: "/items",
    operationId: "listItems",
    responses: { 200: ["The saved items, in creation order", "ItemList"] },
  },
  {
    method: "post",
    path: "/items",
    operationId: "createItem",
    requestBody: { type: "object", required: ["title"], properties: { title: string } },
    responses: { 201: ["The saved item", "Item"], 400: ["The title is not usable", "Error"] },
  },
  {
    method: "get",
    path: "/items/{slug}",
    operationId: "getItem",
    parameters: [{ name: "slug", in: "path", required: true, schema: string }],
    responses: { 200: ["The item with that slug", "Item"], 404: ["No such item", "Error"] },
  },
];
