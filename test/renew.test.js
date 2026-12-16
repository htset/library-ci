import { beforeEach, describe, expect, test } from "@jest/globals";

import {
  borrowBook,
  renewBook,
  resetBooks,
  returnBook,
} from "../src/library.js";

beforeEach(() => {
  resetBooks();
});

describe("renewBook", () => {
  test("cannot renew a book that does not exist", () => {
    expect(renewBook(99, "maria", new Date("2026-01-10"))).toEqual({
      ok: false,
      error: "No such book",
    });
  });

  test("cannot renew a book that is not borrowed", () => {
    expect(renewBook(4, "maria", new Date("2026-01-10"))).toEqual({
      ok: false,
      error: "Book is not borrowed",
    });
  });

  test("only the member who borrowed the book can renew it", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    expect(renewBook(4, "nikos", new Date("2026-01-10"))).toEqual({
      ok: false,
      error: "Only the borrower can renew",
    });
  });

  test("renewing adds 14 days to the due date", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    const result = renewBook(4, "maria", new Date("2026-01-10"));
    expect(result.ok).toBe(true);
    expect(result.book.dueDate).toEqual(new Date("2026-01-29"));
  });

  test("an overdue book cannot be renewed", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    expect(renewBook(4, "maria", new Date("2026-01-20"))).toEqual({
      ok: false,
      error: "Overdue books cannot be renewed",
    });
  });

  test("a loan can be renewed at most 2 times", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    renewBook(4, "maria", new Date("2026-01-10"));
    renewBook(4, "maria", new Date("2026-01-20"));
    expect(renewBook(4, "maria", new Date("2026-01-30"))).toEqual({
      ok: false,
      error: "Renewal limit reached",
    });
  });

  test("a new loan starts with no renewals", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    renewBook(4, "maria", new Date("2026-01-10"));
    renewBook(4, "maria", new Date("2026-01-20"));
    returnBook(4, new Date("2026-01-25"));
    borrowBook(4, "nikos", new Date("2026-02-01"));
    expect(renewBook(4, "nikos", new Date("2026-02-05")).ok).toBe(true);
  });
});
