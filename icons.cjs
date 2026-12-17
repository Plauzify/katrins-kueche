const i = require("@iconify-json/fluent-emoji/icons.json").icons,
  fs = require("fs");
fs.mkdirSync("public/food", { recursive: true });
for (const k of "tomato carrot onion garlic potato bell-pepper broccoli cucumber cheese-wedge glass-of-milk butter egg cut-of-meat spaghetti cooked-rice sheaf-of-rice pizza pancakes pot-of-food green-salad curry-rice package bread red-apple banana lemon leafy-green herb salt basket mushroom steaming-bowl fish poultry-leg shopping-bags strawberry avocado canned-food french-fries".split(
  " ",
)) {
  fs.writeFileSync(
    "public/food/" + k + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
      i[k].body +
      "</svg>",
  );
}
