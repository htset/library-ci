import http from "node:http";

import { formatTable } from "./format.js";
import { borrowBook, findBooks, renewBook, returnBook } from "./library.js";

const PORT = process.env.PORT || 3000;

function info() {
  return {
    name: "City Library API",
    version: "0.3.0",
    openingHours: "09:00-17:00, closed on Sundays",
    status: "open",
  };
}

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let data = "";
    request.on("data", (chunk) => {
      data += chunk;
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(data || "{}"));
      } catch (error) {
        reject(error);
      }
    });
  });
}

function handleGet(url, response) {
  switch (url.pathname) {
    case "/": {
      return sendJson(response, 200, info());
    }
    case "/books": {
      const books = findBooks(url.searchParams.get("q") || "");
      console.log(formatTable(books));
      return sendJson(response, 200, books);
    }
    default: {
      return sendJson(response, 404, { error: "Not found" });
    }
  }
}

async function handlePost(url, request, response) {
  const body = await readBody(request);
  switch (url.pathname) {
    case "/borrow": {
      return sendJson(response, 200, borrowBook(body.id, body.member));
    }
    case "/renew": {
      return sendJson(response, 200, renewBook(body.id, body.member));
    }
    case "/return": {
      return sendJson(response, 200, returnBook(body.id, new Date()));
    }
    default: {
      return sendJson(response, 404, { error: "Not found" });
    }
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);
  if (request.method === "GET") {
    return handleGet(url, response);
  }
  if (request.method === "POST") {
    return handlePost(url, request, response);
  }
  return sendJson(response, 404, { error: "Not found" });
});

server.listen(PORT, () => {
  console.log(`Library API running at http://localhost:${PORT}`);
});
