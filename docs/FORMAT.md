# The files

There are three kinds, and one file is one contribution. `node bin/whofits.js check <file>` reads yours and tells you what is missing. The page [Add somebody](https://matrixlolz.github.io/whofits/add/) writes the first two for you.

## A person

`people/xx/name.json`, where `xx` is the two-letter code of the country in small letters.

```json
{
  "name": "小林 陽",
  "latin": "Kobayashi Yo",
  "about": "His first name is one character. From the character alone nobody can be sure how to say it, so Japanese forms ask for the reading too.",
  "parts": { "given-name": "Yo", "family-name": "Kobayashi" },
  "own": { "given-name": "陽", "family-name": "小林", "reading": "コバヤシ ヨウ" },
  "call": { "polite": "小林さん (Kobayashi-san)", "friendly": "陽さん", "uses": "family", "sort": "こばやし よう" },
  "envelope": ["〒154-0023", "東京都世田谷区若林9丁目99番9号", "小林 陽 様"],
  "address": { "address-line1": "9-99-9 Wakabayashi", "address-level2": "Setagaya-ku", "address-level1": "Tokyo", "postal-code": "154-0023" },
  "phone": { "written": "090-1234-5678", "world": "+81 90 1234 5678" },
  "born": { "date": "1988-04-09", "written": "1988年4月9日" },
  "trips": { "first-name-comes-first": "Since 2020 the government writes Japanese names in English texts with the family name first as well." },
  "sources": ["https://en.wikipedia.org/wiki/Japanese_name"],
  "by": ["your-github-name"],
  "locals": ["your-github-name"]
}
```

| Word | What it is |
| --- | --- |
| `name` | The full name, the way this person writes it at home. |
| `latin` | The same in English letters. Only if `name` is in another script. |
| `about` | Two or three sentences for somebody who has never been there. |
| `parts` | What they type when a form in English asks for the parts: `given-name`, `additional-name` (between), `family-name`, `honorific-prefix`, `honorific-suffix`. Leave out what doesn't exist. |
| `own` | The same parts in their own script, for forms in their own language. You can leave it out. |
| `call` | `polite`: in a letter from the bank. `friendly`: among friends. `uses`: does the polite way use the `given`, the `family` or the `full` name? `sort`: how they stand in a long list. |
| `envelope` | The address on a letter, one text for each line, in the language of the place. |
| `address` | The same address typed into a form in English. `address-level2` is the town, `address-level1` the state or region. |
| `phone` | `written` at home, and `world` with + and the country code. Only numbers that belong to nobody: the check tells you which. |
| `born` | `date` as year-month-day, `written` the way people write that day in numbers, and `note` if years or months are counted another way. |
| `trips` | The [mistakes](https://matrixlolz.github.io/whofits/mistakes/) that stop this person, each with a sentence on why it is wrong. The check tries them: a mistake that doesn't stop the person can't stay. |
| `sources` | Links where others can check it. |
| `by` | Your GitHub name. It goes on the page as your credit. |
| `locals` | GitHub names of people who live there or grew up there and say that it is right. |

## A place

`places/xx.json`. It adds to what the tables say, and where the two differ, your file wins.

```json
{
  "names": [
    { "say": "Every family has two names, one from each parent.", "source": "https://…" }
  ],
  "addresses": [
    { "say": "Nobody writes the province. The town and the code are enough.", "source": "local" }
  ],
  "postcode": { "called": "Código postal", "pattern": "\\d{5}", "examples": ["45012"], "source": "https://…" },
  "region": { "called": "Provincia", "needed": false },
  "written": { "date": "31/12/2026", "time": "13:45", "number": "1.234.567,89", "money": "25,90 €" },
  "by": ["your-github-name"],
  "locals": ["your-github-name"]
}
```

- `names`, `addresses`, `phones`, `dates` and `other` are lists of facts. Four or more in all.
- `source` is a link, or `local` if you know it because you are from there.
- `postcode` is only needed if the table is wrong or if the code has a name of its own. Write `"postcode": null` if there are no postal codes.
- `written` shows 31 December 2026, a quarter to two in the afternoon and 1234567.89.

## A mistake

`mistakes/some-words.js`. There are two kinds.

**A rule that turns people away** has a `form`. That is all it needs: WhoFits lets everybody fill it in.

```js
export default {
  title: 'Every postal code has five digits',
  says: 'Please enter a valid ZIP code.',
  why: 'Five digits fit the United States, Germany, Spain and some others. …',
  instead: 'Check the code against the country, or not at all. …',
  form: '<label>ZIP code <input autocomplete="postal-code" pattern="\\d{5}"></label>',
  fix: '<label>Postal code <input name="postcode" autocomplete="postal-code"></label>',
  sources: ['https://…'],
  by: ['your-github-name']
}
```

**A program that gets people wrong** has the line of `code` that does it, and a function `does`. The function gets a person and gives back what the program `shows` and what would be `right`, or nothing if all is well.

```js
export default {
  title: 'The last word is the last name',
  why: 'The last word can be half of a last name, half of a first name, or a word like Neto that only means grandson.',
  instead: 'Keep the full name in one piece. Where the parts matter, ask for them.',
  code: "const lastName = fullName.split(' ').pop()",
  fix: '<label>Full name <input name="name" autocomplete="name" required></label>',
  does (who) {
    const last = who.name.split(' ').pop()
    if (last !== who.family) return { shows: last, right: who.family || 'no last name' }
  },
  sources: ['https://…'],
  by: ['your-github-name']
}
```

`who` has `name`, `given`, `middle`, `family`, `call`, `born`, `place` and, for everything else, `person`.

A mistake has to stop somebody and let somebody else through. If nobody here runs into yours, add a person who does in the same pull request.
