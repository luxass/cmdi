import { expect, it } from "vitest";

import { applyItemOrder, getItemIdsInDomOrder } from "../src/order";

it("leaves unchanged items and separators attached when two results swap positions", () => {
  const list = document.createElement("div");
  list.setAttribute("cmd-list", "");
  list.innerHTML = `
    <div cmd-item id="a"></div>
    <hr />
    <div cmd-item id="b"></div>
    <div cmd-item id="c"></div>
  `;
  const separator = list.querySelector("hr");
  const middle = list.querySelector("#b");
  const observer = new MutationObserver(() => {});
  observer.observe(list, { childList: true });

  applyItemOrder(list, ["c", "b", "a"]);
  expect(getItemIdsInDomOrder(list)).toEqual(["c", "b", "a"]);
  expect(list.children[1]).toBe(separator);
  const removed = observer.takeRecords().flatMap((record) => Array.from(record.removedNodes));
  expect(removed).not.toContain(middle);
  expect(removed).not.toContain(separator);

  applyItemOrder(list, ["c", "b", "a"]);
  expect(observer.takeRecords()).toEqual([]);
  observer.disconnect();
});
