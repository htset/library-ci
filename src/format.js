/**
 * Prints a list of books as a simple text table in the console.
 */

function statusOf(book) {
  if (book.borrowedBy === null) {
    return "available";
  }
  if (book.dueDate === null) {
    return "borrowed";
  }
  return `due ${book.dueDate.toISOString().slice(0, 10)}`;
}

export function formatTable(books) {
  const header = "ID  | Title                     | Status";
  const lines = [header, "-".repeat(header.length)];
  for (const book of books) {
    const id = String(book.id).padEnd(3);
    const title = book.title.padEnd(25).slice(0, 25);
    lines.push(`${id} | ${title} | ${statusOf(book)}`);
  }
  return lines.join("\n");
}

export function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
