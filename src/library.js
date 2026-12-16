/**
 * Book lending logic for the library.
 * Books are kept in memory; they reset when the server restarts.
 */

const LOAN_DAYS = 14;
const DAY = 24 * 60 * 60 * 1000;
const DEFAULT_FINE = 0.1;
const MAX_RENEWALS = 2;
const MAX_LOANS_PER_MEMBER = 3;

const FINE_PER_DAY = {
  tech: 0.5,
  fiction: 0.2,
  science: 0.3,
};

const INITIAL_BOOKS = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", category: "tech" },
  { id: 2, title: "The Hobbit", author: "J.R.R. Tolkien", category: "fiction" },
  {
    id: 3,
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    category: "science",
  },
  { id: 4, title: "Dune", author: "Frank Herbert", category: "fiction" },
];

const books = [];

/**
 * Puts every book back on the shelf.
 * The tests call this before each test so that tests don't affect each other.
 */
export function resetBooks() {
  books.length = 0;
  for (const book of INITIAL_BOOKS) {
    books.push({ ...book, borrowedBy: null, dueDate: null, renewals: 0 });
  }
}

resetBooks();

function addLoanPeriod(date) {
  return new Date(date.getTime() + LOAN_DAYS * DAY);
}

export function finePerDay(category) {
  return FINE_PER_DAY[category] ?? DEFAULT_FINE;
}

export function findBooks(query) {
  const needle = query.toLowerCase();
  return books.filter(
    (book) =>
      book.title.toLowerCase().includes(needle) ||
      book.author.toLowerCase().includes(needle),
  );
}

export function getBook(id) {
  return books.find((book) => book.id === id);
}

export function loansOf(member) {
  return books.filter((book) => book.borrowedBy === member).length;
}

export function borrowBook(id, member, now = new Date()) {
  const book = getBook(id);
  if (book === undefined) {
    return { ok: false, error: "No such book" };
  }
  if (book.borrowedBy !== null) {
    return { ok: false, error: "Already borrowed" };
  }
  if (loansOf(member) >= MAX_LOANS_PER_MEMBER) {
    return { ok: false, error: "Borrowing limit reached" };
  }
  book.borrowedBy = member;
  book.renewals = 0;
  book.dueDate = addLoanPeriod(now);
  return { ok: true, book };
}

export function calculateFine(book, returnedOn) {
  if (book.dueDate === null) {
    return 0;
  }
  const daysLate = Math.max(0, Math.ceil((returnedOn - book.dueDate) / DAY));
  return Math.round(daysLate * finePerDay(book.category) * 100) / 100;
}

export function returnBook(id, returnedOn) {
  const book = getBook(id);
  if (book === undefined) {
    return { ok: false, error: "No such book" };
  }
  const fine = calculateFine(book, returnedOn);
  book.borrowedBy = null;
  book.dueDate = null;
  return { ok: true, fine };
}

/**
 * Returns why a loan cannot be renewed, or undefined if it can.
 */
function renewalError(book, member, now) {
  if (book === undefined) {
    return "No such book";
  }
  if (book.borrowedBy === null) {
    return "Book is not borrowed";
  }
  if (book.borrowedBy !== member) {
    return "Only the borrower can renew";
  }
  if (now > book.dueDate) {
    return "Overdue books cannot be renewed";
  }
  if (book.renewals >= MAX_RENEWALS) {
    return "Renewal limit reached";
  }
  // No problem found: returns undefined.
}

export function renewBook(id, member, now = new Date()) {
  const book = getBook(id);
  const error = renewalError(book, member, now);
  if (error !== undefined) {
    return { ok: false, error };
  }
  book.renewals += 1;
  book.dueDate = addLoanPeriod(book.dueDate);
  return { ok: true, book };
}
