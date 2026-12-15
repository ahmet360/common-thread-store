# Common Thread — demo T-shirt store (IS117 Build A/B)

One plain white T-shirt, sold two ways. **Fake orders only**: there's no payment, and nothing leaves the browser.

| | Version A — Shop first | Version B — Community first |
|---|---|---|
| Top of page | Shirt, price, size, quantity, total | Creator-community idea and a sample design story |
| Creator info | One link away ("For creators") | First thing you see |
| Product, price, form | Same | Same |
| Live link | https://ahmet360.github.io/common-thread-store/a/ | https://ahmet360.github.io/common-thread-store/b/ |

Order history: `orders.html`. It shows orders from **both** versions, because they share one `localStorage` key on the same site.

## Who it's for

- **Main shopper:** a student who wants an easy everyday shirt on a budget.
- **Second audience:** student creators who want to share a design with their community.
- These are hypotheses from my November research (UNIQLO, Threadless, TeePublic). They are not proven demand.

## How it works

- `js/store.js` holds the rules: sizes S–XL, quantity is a whole number from 1 to 10, the price is $18.00 (a fictional sample price), totals are worked out in whole cents, and each order gets a reference like `CT-261208-ABCD`. It saves orders to `localStorage` and finds them again.
- `js/shop.js` runs the product page and is shared by A and B. It shows the live total and error messages, then saves the order and shows the reference.
- `js/orders.js` runs the order history page: the list, lookup by reference, and "delete all".
- Plain HTML, CSS and JavaScript modules, with no build step. It runs on GitHub Pages as-is.

## Run it locally

```bash
python -m http.server 8000
```
Then open http://localhost:8000/. Opening the HTML by double-click won't work, because the JavaScript modules need a server.

## Checks

Unit tests (Node 22+):
```bash
node --test tests/store.test.mjs
```

| Check (from my plan) | Result, Dec 8 2026 (local server, Chromium) |
|---|---|
| Size required | Submitting with no size shows "Choose a size: S, M, L or XL." and saves no order |
| Quantity: invalid entry | Typing `abc` shows "Enter a whole number from 1 to 10." and the total says to enter a quantity. 0, 11, -1, 2.5 and 1e1 are also rejected (unit test) |
| Total | 2 × $18.00 = $36.00 in A; 3 × $18.00 = $54.00 in B |
| Demo order + reload | A: CT-261208-ERBN, 2 × M, $36.00. After reloading, it was found in Order history and by reference lookup (lowercase input also works) |
| A and B share history | The B order (CT-261208-N4E6, 3 × L, $54.00) appeared above the A order |
| Phone layout | 375 px wide: no sideways scrolling, stacked layout |
| Console | No errors |
| Unit tests | 8 of 8 passed |

**Limits:** orders are only saved in the browser that placed them. Another device, a private window or cleared site data won't see them. There are no real payments, accounts or creator uploads.

## Classmate test (uncoached)

> **[FILL: needs a real classmate]** Ask a classmate to buy the same shirt in A and in B without help. Write down where they hesitated, how long it took, and whether they found the order after reloading. Don't make this up.

| | Version A | Version B |
|---|---|---|
| Where they hesitated | [FILL] | [FILL] |
| Found order after reload? | [FILL] | [FILL] |

## Launch choice

**[FILL after the classmate test]** My plan predicted A, because students on a budget want the shirt and price first. Keep or change that based on what you saw.

## Peer review and Improve

- GitHub issue from peer: [#1, "Similar issue to your portfolio website"](https://github.com/ahmet360/common-thread-store/issues/1). The store had little branding and looked like the class starter.
- What I changed: I chose one brand archetype, the **Everyman** ("a good shirt for everybody"), which fits a budget everyday shirt and a community of student creators. Then I gave it one identity across A, B and Order history:
  - a red-thread spool logo and a lowercase "common thread" wordmark
  - denim, red thread and mustard on canvas cream, with a stitched (dashed) seam motif
  - Bricolage Grotesque headings and Inter body text
  - the promise line "A good shirt for everybody, at a price that makes sense", plus a three-point values band in A
  - B's community story on a full-width denim band

  The shirt, price, form and order logic did not change. All 8 unit tests still pass.
- Retry result: **[FILL: ask the reviewer to look again]**

## How AI helped

I used Claude (an AI coding assistant) to write the first version of the HTML, CSS, JavaScript and tests from my research and plan. **[FILL in your own words: what you checked, what you understand, and anything you changed or rejected.]**
