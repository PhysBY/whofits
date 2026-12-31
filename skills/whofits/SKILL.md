---
name: whofits
description: Check forms and code that handle people's names, postal addresses, phone numbers, birthdays or greetings with realistic people from around the world. Use it when you write or review a sign-up, checkout, profile or booking form, a validation rule or regex for a name, postal code or phone number, a "Dear …" greeting, name sorting or splitting, or test data for people, and when someone asks how names, addresses, phone numbers or dates are written in a country.
---

# WhoFits

WhoFits has made-up but true-to-life people from many countries. You let them fill in a form, and see who can't get through.

Run it as `npx -y github:matrixlolz/whofits <command>`, or as `node bin/whofits.js <command>` inside a copy of the repository. It needs Node 20 or newer and nothing else.

## Check a form

1. Save the form's HTML or JSX in a file, or point at the file that has it.
2. `whofits signup.html` lists everybody who is turned away, and by which field. `--json` gives the same as data. It ends with exit code 1 when somebody is turned away.
3. Fix the rule, not the person. `whofits mistakes` explains each common mistake and a better way.
4. Run it again until everybody gets through, or until the only ones left can't be your users. Then tell the person who that is and why.

If it says that it can't tell what a field asks for, give the field an `autocomplete` attribute (`name`, `given-name`, `family-name`, `street-address`, `postal-code`, `tel`, `bday` …). Browsers use it to fill in the form, so it is worth having anyway.

For one rule alone: `whofits rule family-name "[A-Za-z]+"`.

## Check code that has no form

`whofits people --json` gives everybody with all their details. Send each of them through the function you wrote. Look at these fields:

- `name` is the full name as written at home, `latin` the same in English letters, `parts` what they type in separate boxes. A missing `family-name` means that there is none.
- `call.polite` is how a letter should address them. `call.sort` is where they stand in a list.
- `phone.written` and `phone.world` are the same number, `born.date` and `born.written` the same day.

In JavaScript: `import { people, everybody } from 'whofits'`. The README shows a test.

## Look up a place

`whofits place japan` says how names, addresses, phone numbers and dates are written there. Every fact there has a link or the word of somebody from there. If a page says that nobody from there has told us more, it only holds the published tables, so say that when you pass it on.

## Rules of thumb

- One box for the full name. If the parts are needed, the last name can stay empty.
- No pattern and no shortest length for names. Room for 100 characters or more.
- Postal code and state are only required where the chosen country has them.
- An address is several lines of free text.
- Phone numbers with +, spaces and dashes are fine.
- Ask people what to call them, and don't build it from the parts.
