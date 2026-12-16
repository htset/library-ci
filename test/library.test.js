import { beforeEach, describe, expect, test } from "@jest/globals";

import {
  borrowBook,
  calculateFine,
  findBooks,
  finePerDay,
  resetBooks,
  returnBook,
} from "../src/library.js";

beforeEach(() => {
  resetBooks();
});

describe("findBooks", () => {
  test("search is case-insensitive", () => {
    expect(findBooks("hobbit")).toHaveLength(1);
  });

  test("searches authors too", () => {
    expect(findBooks("herbert")[0].title).toBe("Dune");
  });
});

describe("finePerDay", () => {
  test("fiction fine is 0.2 per day", () => {
    expect(finePerDay("fiction")).toBeCloseTo(0.2);
  });

  test("unknown categories use the default fine", () => {
    expect(finePerDay("poetry")).toBeCloseTo(0.1);
  });
});

describe("borrowBook", () => {
  test("a book can be borrowed for 14 days", () => {
    const result = borrowBook(4, "maria", new Date("2026-01-01"));
    expect(result.ok).toBe(true);
    expect(result.book.dueDate).toEqual(new Date("2026-01-15"));
  });

  test("a member can borrow at most 3 books at once", () => {
    borrowBook(1, "maria", new Date("2026-01-01"));
    borrowBook(2, "maria", new Date("2026-01-01"));
    borrowBook(3, "maria", new Date("2026-01-01"));
    expect(borrowBook(4, "maria", new Date("2026-01-01"))).toEqual({
      ok: false,
      error: "Borrowing limit reached",
    });
  });

  test("returning a book frees a place in the limit", () => {
    borrowBook(1, "maria", new Date("2026-01-01"));
    borrowBook(2, "maria", new Date("2026-01-01"));
    borrowBook(3, "maria", new Date("2026-01-01"));
    returnBook(1, new Date("2026-01-05"));
    expect(borrowBook(4, "maria", new Date("2026-01-06")).ok).toBe(true);
  });

  test("a borrowed book cannot be borrowed again", () => {
    borrowBook(4, "maria", new Date("2026-01-01"));
    const result = borrowBook(4, "nikos", new Date("2026-01-02"));
    expect(result).toEqual({ ok: false, error: "Already borrowed" });
  });
});

describe("calculateFine and returnBook", () => {
  test("returning 3 days late costs 3 days of fines", () => {
    const book = { category: "tech", dueDate: new Date("2026-01-15") };
    expect(calculateFine(book, new Date("2026-01-18"))).toBe(1.5);
  });

  test("returning on time costs nothing", () => {
    borrowBook(2, "maria", new Date("2026-01-01"));
    expect(returnBook(2, new Date("2026-01-10"))).toEqual({
      ok: true,
      fine: 0,
    });
  });
});
