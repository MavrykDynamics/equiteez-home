/**
 * The "Website Leads" board on Monday. SERVER ONLY.
 *
 * The board id and the token are Cloudflare secrets, never in the repo.
 * Columns are looked up by their titles on the board, so no column ids live
 * here either; a column the board doesn't have is simply left out.
 */

const API_URL = "https://api.monday.com/v2";
const API_VERSION = "2024-10";
const TIMEOUT_MS = 8000;
const COLUMNS_TTL_MS = 10 * 60 * 1000;

/** What one lead fills in, keyed by the board's column titles (lower case). */
export type LeadFields = {
  amount?: string;
  asset?: string;
  "asset type"?: string;
  button?: string;
  country?: string;
  email: string;
  message?: string;
  name?: string;
  owner?: string;
  page?: string;
  "ref code"?: string;
  referrer?: string;
  topic?: string;
  type: string;
  utm?: string;
};

type Column = { id: string; title: string; type: string };
type Board = { columns: Map<string, Column>; id: string };

export type MondayAccess = { boardId: string; token: string };

async function call<T>(
  access: MondayAccess,
  query: string,
  variables: Record<string, unknown>
): Promise<T> {
  const response = await fetch(API_URL, {
    body: JSON.stringify({ query, variables }),
    headers: {
      "API-Version": API_VERSION,
      Authorization: access.token,
      "Content-Type": "application/json",
    },
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const result = (await response.json().catch(() => null)) as {
    data?: T;
    errors?: unknown[];
    error_code?: string;
  } | null;
  if (!response.ok || !result?.data || result.errors?.length) {
    // Only the status and Monday's error code: messages can echo lead data.
    throw new Error(
      `Monday ${response.status} ${result?.error_code ?? ""}`.trim()
    );
  }
  return result.data;
}

let cachedBoard: { at: number; board: Board } | null = null;

async function loadBoard(access: MondayAccess): Promise<Board> {
  const now = Date.now();
  if (
    cachedBoard?.board.id === access.boardId &&
    now - cachedBoard.at < COLUMNS_TTL_MS
  ) {
    return cachedBoard.board;
  }
  const data = await call<{ boards: { columns: Column[] }[] }>(
    access,
    "query ($id: [ID!]) { boards(ids: $id) { columns { id title type } } }",
    { id: [access.boardId] }
  );
  const columns = data.boards[0]?.columns;
  if (!columns) throw new Error("Monday: board not found");
  const board = {
    columns: new Map(columns.map((c) => [c.title.trim().toLowerCase(), c])),
    id: access.boardId,
  };
  cachedBoard = { at: now, board };
  return board;
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

/** "AE" → "United Arab Emirates"; an unknown code stays as it is. */
function countryName(code: string) {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

/** One value in the shape its column type takes. Undefined: leave it out. */
function columnValue(column: Column, value: string): unknown {
  switch (column.type) {
    case "email":
      return { email: value, text: value };
    case "status":
      return { label: value };
    case "long_text":
      return { text: value };
    case "country":
      return /^[A-Z]{2}$/.test(value)
        ? { countryCode: value, countryName: countryName(value) }
        : undefined;
    case "people": {
      const people = value
        .split(",")
        .map((id) => id.trim())
        .filter((id) => /^\d+$/.test(id))
        .map((id) => ({ id: Number(id), kind: "person" }));
      return people.length ? { personsAndTeams: people } : undefined;
    }
    case "date": {
      const now = new Date().toISOString();
      return { date: now.slice(0, 10), time: now.slice(11, 19) };
    }
    default:
      return value;
  }
}

function toColumnValues(board: Board, fields: Record<string, string>) {
  const values: Record<string, unknown> = {};
  for (const [title, value] of Object.entries(fields)) {
    const column = board.columns.get(title);
    if (!column || !value) continue;
    const shaped = columnValue(column, value);
    if (shaped !== undefined) values[column.id] = shaped;
  }
  return JSON.stringify(values);
}

type Existing = { id: string; values: Map<string, string> };

/** The row already on the board for this email and type, if any. */
async function findRow(
  access: MondayAccess,
  board: Board,
  email: string,
  type: string
): Promise<Existing | null> {
  const emailColumn = board.columns.get("email");
  if (!emailColumn) return null;
  const data = await call<{
    items_page_by_column_values: {
      items: {
        column_values: { id: string; text: string | null }[];
        id: string;
      }[];
    };
  }>(
    access,
    `query ($board: ID!, $column: String!, $email: String!) {
      items_page_by_column_values(limit: 25, board_id: $board,
        columns: [{ column_id: $column, column_values: [$email] }]) {
        items { id column_values { id text } }
      }
    }`,
    { board: access.boardId, column: emailColumn.id, email }
  );
  const typeColumn = board.columns.get("type");
  for (const item of data.items_page_by_column_values.items) {
    const byId = new Map(item.column_values.map((v) => [v.id, v.text ?? ""]));
    const rowType = typeColumn ? byId.get(typeColumn.id) : type;
    if (rowType?.toLowerCase() !== type.toLowerCase()) continue;
    const values = new Map<string, string>();
    for (const [title, column] of board.columns) {
      values.set(title, byId.get(column.id) ?? "");
    }
    return { id: item.id, values };
  }
  return null;
}

/**
 * What a repeat sign-up may change on its row: it fills only empty cells,
 * adds a new asset to the list and appends a dated message. It never
 * overwrites what is there, so nobody can rewrite a lead by reusing its email.
 */
export function repeatChanges(
  existing: Map<string, string>,
  fields: LeadFields,
  today: string
): Record<string, string> {
  const changes: Record<string, string> = {};
  for (const [title, value] of Object.entries(fields)) {
    if (!value || title === "owner") continue;
    const before = existing.get(title) ?? "";
    if (title === "asset" && before) {
      const list = before.split(",").map((a) => a.trim());
      if (!list.includes(value)) changes.asset = [...list, value].join(", ");
    } else if (title === "message" && before) {
      changes.message = `${before}\n\n${today}: ${value}`;
    } else if (!before) {
      changes[title] = value;
    }
  }
  return changes;
}

/** Saves a lead: a new row, or additions to this email's row of the same type. */
export async function saveLead(
  access: MondayAccess,
  fields: LeadFields
): Promise<{ id: string; isRepeat: boolean }> {
  const board = await loadBoard(access);
  const existing = await findRow(access, board, fields.email, fields.type);

  if (existing) {
    const changes = repeatChanges(
      existing.values,
      fields,
      new Date().toISOString().slice(0, 10)
    );
    if (Object.keys(changes).length) {
      await call(
        access,
        `mutation ($board: ID!, $item: ID!, $values: JSON!) {
          change_multiple_column_values(board_id: $board, item_id: $item,
            column_values: $values, create_labels_if_missing: true) { id }
        }`,
        {
          board: access.boardId,
          item: existing.id,
          values: toColumnValues(board, changes),
        }
      );
    }
    return { id: existing.id, isRepeat: true };
  }

  const values = toColumnValues(board, {
    ...fields,
    date: "now",
    status: "New",
  });
  const data = await call<{ create_item: { id: string } }>(
    access,
    `mutation ($board: ID!, $name: String!, $values: JSON!) {
      create_item(board_id: $board, item_name: $name, column_values: $values,
        create_labels_if_missing: true) { id }
    }`,
    { board: access.boardId, name: fields.name || fields.email, values }
  );
  return { id: data.create_item.id, isRepeat: false };
}

/** Rings the Monday bell for one person about one lead. */
export async function notifyPerson(
  access: MondayAccess,
  userId: string,
  itemId: string,
  text: string
) {
  await call(
    access,
    `mutation ($user: ID!, $item: ID!, $text: String!) {
      create_notification(user_id: $user, target_id: $item, text: $text,
        target_type: Project) { text }
    }`,
    { item: itemId, text, user: userId }
  );
}
