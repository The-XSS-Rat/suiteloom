import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { Cart } from "./cart.ts";
import { findVoucher, OrderBook } from "./orders.ts";
import { PRODUCTS, searchProducts } from "./products.ts";

interface Session {
  quantities: Map<string, number>;
  voucher: string;
}

const COUNTRIES = { BE: "Belgium", NL: "Netherlands", FR: "France" };
const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;
const escape = (text: string) => text.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

export function createShop(orderFile: string) {
  const orders = new OrderBook(orderFile);
  const sessions = new Map<string, Session>();

  function sessionFor(request: IncomingMessage, response: ServerResponse): Session {
    const known = /(?:^|; )session=([\w-]+)/.exec(request.headers.cookie ?? "")?.[1];
    if (known && sessions.has(known)) return sessions.get(known)!;
    const id = randomUUID();
    const session = { quantities: new Map<string, number>(), voucher: "" };
    sessions.set(id, session);
    response.setHeader("set-cookie", `session=${id}; Path=/; HttpOnly; SameSite=Lax`);
    return session;
  }

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const url = new URL(request.url ?? "/", "http://localhost");
    const route = `${request.method} ${url.pathname}`;

    if (route === "GET /api/products") return json(response, 200, searchProducts(url.searchParams.get("q") ?? ""));
    if (route === "POST /api/orders") {
      try {
        const { items, country, voucher } = JSON.parse(await body(request));
        return json(response, 201, orders.place(items, country, voucher));
      } catch (error) {
        return json(response, 400, { error: (error as Error).message });
      }
    }

    const session = sessionFor(request, response);
    const form = request.method === "POST" ? new URLSearchParams(await body(request)) : new URLSearchParams();
    const page = (title: string, content: string, status = 200) => html(response, status, session, title, content);

    const product = PRODUCTS.find((candidate) => url.pathname === `/products/${candidate.slug}`);
    if (product && request.method === "POST") {
      const wanted = (session.quantities.get(product.sku) ?? 0) + Number(form.get("quantity") ?? 1);
      session.quantities.set(product.sku, wanted);
      return redirect(response, url.pathname);
    }
    if (product) {
      return page(product.name, `<p>${euro(product.cents)}</p>
        <form method="post"><label>Quantity <input name="quantity" type="number" value="1" min="1"></label>
        <button id="add">Add to cart</button></form>`);
    }
    if (route === "GET /") {
      return page("Shop", `<ul>${PRODUCTS.map((p) => `<li><a href="/products/${p.slug}">${p.name}</a></li>`).join("")}</ul>`);
    }
    if (route === "POST /cart") {
      session.voucher = form.get("voucher") ?? "";
      return redirect(response, "/cart");
    }
    if (route === "GET /cart") return page("Cart", cartPage(session));
    if (route === "GET /checkout") return page("Checkout", checkoutPage(session, null));
    if (route === "POST /checkout") {
      const { problem } = filledCart(session);
      const missing = ["name", "email", "street"].find((field) => !form.get(field)?.trim());
      if (missing || problem) return page("Checkout", checkoutPage(session, form, missing, problem), 422);
      const items = [...session.quantities].map(([sku, quantity]) => ({ sku, quantity }));
      const order = orders.place(items, form.get("country") ?? "", session.voucher);
      session.quantities.clear();
      session.voucher = "";
      const firstName = escape(form.get("name")!.trim().split(" ")[0]!);
      return page(`Thank you, ${firstName}`, `<p>Total: <span data-testid="order-total">${euro(order.totalCents)}</span></p>`);
    }
    return page("Page not found", "", 404);
  }

  return createServer((request, response) => {
    handle(request, response).catch((error: Error) => json(response, 500, { error: error.message }));
  });
}

function filledCart(session: Session): { cart: Cart; problem: string } {
  const cart = new Cart();
  try {
    for (const [sku, quantity] of session.quantities) cart.add(sku, PRODUCTS.find((p) => p.sku === sku)!.cents, quantity);
    if (session.voucher) cart.apply(findVoucher(session.voucher));
    return { cart, problem: session.quantities.size === 0 ? "Your cart is empty" : "" };
  } catch (error) {
    return { cart, problem: (error as Error).message };
  }
}

function cartPage(session: Session): string {
  const { cart, problem } = filledCart(session);
  const lines = [...session.quantities].map(([sku, quantity]) => {
    return `<li>${PRODUCTS.find((p) => p.sku === sku)!.name}, ${quantity}</li>`;
  });
  return `<ul>${lines.join("")}</ul>
    ${problem ? `<p role="alert">${escape(problem)}</p>` : ""}
    ${cart.discount() > 0 ? `<p>10% off: -${euro(cart.discount())}</p>` : ""}
    <form method="post"><label>Voucher <input name="voucher" value="${escape(session.voucher)}"></label><button>Apply</button></form>
    <form action="/checkout"><button class="guest">Check out as guest</button></form>`;
}

function checkoutPage(session: Session, form: URLSearchParams | null, missing?: string, problem?: string): string {
  const { cart } = filledCart(session);
  const field = (name: string, label: string, hint: string) => `<p><label>${label}
    <input name="${name}" value="${escape(form?.get(name) ?? "")}" ${missing === name ? "autofocus" : ""}></label>
    ${missing === name ? hint : ""}</p>`;
  const options = Object.entries(COUNTRIES).map(([code, name]) => `<option value="${code}">${name}, shipping ${euro(cart.shipping(code))}</option>`);
  return `${problem ? `<p role="alert">${escape(problem)}</p>` : ""}<form method="post">
    ${field("name", "Full name", "Enter your name")}
    ${field("email", "Email", "Enter your email address")}
    ${field("street", "Street and number", "Enter your street and number")}
    <p><label>Country <select name="country">${options.join("")}</select></label></p>
    <button class="submit">Place order</button></form>`;
}

function html(response: ServerResponse, status: number, session: Session, title: string, content: string): void {
  const count = [...session.quantities.values()].reduce((sum, quantity) => sum + quantity, 0);
  response.writeHead(status, { "content-type": "text/html; charset=utf-8" }).end(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title>
<style>body{font:1rem sans-serif;margin:2rem;max-width:40rem}[data-cy=menu]{display:none}
@media(max-width:480px){[data-cy=menu]{display:inline}.closed [data-cy=search]{display:none}}</style></head>
<body class="closed"><nav><a href="/">Shop</a> <button type="button" data-cy="menu">Menu</button>
<input data-cy="search" aria-label="Search"> <a class="cart" href="/cart">Cart (${count})</a><ul id="suggestions"></ul></nav>
<h1>${title}</h1>${content}
<script>
const search = document.querySelector("[data-cy=search]");
document.querySelector("[data-cy=menu]").onclick = () => { document.body.classList.remove("closed"); search.focus(); };
search.oninput = async () => {
  const found = await (await fetch("/api/products?q=" + encodeURIComponent(search.value))).json();
  document.querySelector("#suggestions").replaceChildren(...found.map((product) => {
    const item = document.createElement("li");
    item.dataset.cy = "suggestion";
    item.textContent = product.name;
    return item;
  }));
};
</script></body></html>`);
}

function json(response: ServerResponse, status: number, content: unknown): void {
  response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(content));
}

function redirect(response: ServerResponse, location: string): void {
  response.writeHead(303, { location }).end();
}

async function body(request: IncomingMessage): Promise<string> {
  let text = "";
  for await (const chunk of request.setEncoding("utf8")) text += chunk;
  return text;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 4400);
  createShop(path.join(tmpdir(), `storefront-orders-${process.pid}.json`)).listen(port, "127.0.0.1", () => {
    console.log(`The shop is open at http://localhost:${port}`);
  });
}
