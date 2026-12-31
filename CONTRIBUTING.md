# Adding to WhoFits

You are welcome here, also if this is your first pull request ever. If you know how names and addresses are written somewhere, you know enough.

## Add somebody from your country

1. Open [Add somebody](https://matrixlolz.github.io/whofits/add/) and choose the place.
2. Make up a person who could live there: a name, an address, a birthday. Think of the things that forms from abroad get wrong about you.
3. While you type, the page tries all known mistakes on your person and shows which ones stop them. Explain at least one of them in your own words.
4. Press **Send it on GitHub**. GitHub opens with your file in it. Press **Commit changes**, **Propose changes**, **Create pull request**.

A check then reads your file and says in plain words if something needs another look. After that a person reads it. When it is merged, your person is on the website a few minutes later with your name next to them.

It doesn't matter if somebody from your country is already here. India, Nigeria or Switzerland don't fit into one person. What counts is that yours shows something new.

## Write or correct a page about a place

Every place has a page. If yours only has tables on it, press **Write this page** there. If it has texts already, press **Correct this page**. A fact is one or two sentences and a link where others can check it. If you know it because you are from there and there is no link, write `"source": "local"` and put your GitHub name in `locals`.

A good first link is your country's sheet at the [Universal Postal Union](https://www.upu.int/en/postal-solutions/programmes-services/addressing-solutions).

## Add a mistake

Did a form ever turn you away, or did a letter arrive with your name wrong? That is a mistake, and it goes into `mistakes/` as one small file. Most are a line of HTML. Some are a small function that shows what a program makes out of a name. [docs/FORMAT.md](docs/FORMAT.md#a-mistake) explains both.

## Looking for something to do?

Take an issue with the label [good first issue](https://github.com/matrixlolz/whofits/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) and write a comment there, so nobody does the same one twice.

## What gets merged

- **It is true.** There is a link to check it, or you are from there. Please don't let an AI tool write facts that you haven't checked: it sounds sure, and it is often wrong about small countries.
- **It shows something.** A person needs a reason to be here. A second person who runs into the same mistakes for the same reasons doesn't help anybody test a form.
- **It hurts nobody.** The person is made up, the street or the number is invented, and the phone number is one that we know is free. No numbers of ID cards, passports, banks or taxes, not even invented ones.
- **It is your own text.** Don't copy sentences from Wikipedia or a guide. Say it the way you would tell a friend from abroad. By opening a pull request you share it under the [MIT licence](LICENSE).

One person, place or mistake for each pull request, please. You may send as many as you like, one after the other.

Using an AI tool to help with the English or the file is fine. Say so in the pull request.

## Places and borders

The list of places and their names come from the [Unicode CLDR](https://cldr.unicode.org), which browsers and phones use too. A place gets a page because things are written in their own way there, and for no other reason. There is no map and there are no flags. We don't change the list or the names here: if you think that one is wrong, the CLDR is where to ask. A page says how people write an address there, and never who it belongs to.

Where several languages are written in one place, all of them are welcome.

## Work on your own computer

You need [Node](https://nodejs.org) 20 or newer. There is nothing to install after that.

```
git clone https://github.com/YOUR-NAME/whofits
cd whofits
node bin/whofits.js new person no oyvind-as     # starts people/no/oyvind-as.json
node bin/whofits.js check people/no/oyvind-as.json
npm start                                       # the website, with your file in it
npm test
```

For a bigger change to the tool or the website, open an issue first, so that nobody works for nothing. Plain JavaScript, no build step for the code, and please no packages.

## If you get stuck

Open the pull request anyway and say where you are stuck. Half a person is easier to help with than a question.
