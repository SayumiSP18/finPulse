# FinPulse: Test Report

Tested on: Web preview (Expo, Chrome/Edge). Android APK testing is added after the build.
Tester: Sayumi Perera Date: 2026-12-\_\_

## A. Authentication

| ID  | Test                        | Steps                           | Expected                             | Result |
| --- | --------------------------- | ------------------------------- | ------------------------------------ | ------ |
| A1  | Register (valid)            | Fill all fields, tap Register   | Account created, Dashboard opens     |        |
| A2  | Register (empty form)       | Tap Register with nothing typed | Red messages under each field        |        |
| A3  | Register (bad email)        | Email `abc`                     | "Enter a valid email address"        |        |
| A4  | Register (short password)   | Password `123`                  | "At least 6 characters"              |        |
| A5  | Register (passwords differ) | Different confirm password      | "Passwords do not match"             |        |
| A6  | Register (existing email)   | Use an email already registered | "Email is already registered" banner |        |
| A7  | Login (valid)               | Correct email and password      | Dashboard opens                      |        |
| A8  | Login (wrong password)      | Wrong password                  | "Incorrect email or password."       |        |
| A9  | Logout                      | Profile, then Log Out           | Login screen                         |        |
| A10 | Session kept                | Log in, refresh the page        | Stays logged in                      |        |

## B. Navigation and protected screens

| ID  | Test                        | Steps                       | Expected                                  | Result |
| --- | --------------------------- | --------------------------- | ----------------------------------------- | ------ |
| N1  | Tabs                        | Tap all 5 tabs              | Each screen opens, active tab highlighted |        |
| N2  | Protected route             | Logged out, open `/profile` | Redirected to Login                       |        |
| N3  | Logged-in user on login URL | Logged in, open `/login`    | Redirected to Dashboard                   |        |
| N4  | Back button                 | Add screen, then Back       | Returns to the list                       |        |

## C. Transactions (CRUD)

| ID  | Test              | Steps                          | Expected                     | Result |
| --- | ----------------- | ------------------------------ | ---------------------------- | ------ |
| T1  | Create expense    | + Expense, 1500, Food, Save    | Appears in red               |        |
| T2  | Create income     | + Income, 100000, Salary, Save | Appears in green             |        |
| T3  | Amount with comma | Amount `1,500`                 | Saved as 1500                |        |
| T4  | Decimal amount    | Amount `1500.50`               | Saved as 1,500.50            |        |
| T5  | Empty amount      | Leave amount blank             | Error message, nothing saved |        |
| T6  | Zero or negative  | Amount `0`, then `-5`          | Error message                |        |
| T7  | No category       | Skip category                  | "Choose a category"          |        |
| T8  | Bad date          | `2026-13-45`                   | Date format error            |        |
| T9  | Update            | Edit an amount, Update         | List and totals change       |        |
| T10 | Delete            | Delete, Yes, delete            | Row removed                  |        |
| T11 | Cancel delete     | Delete, then Cancel            | Nothing deleted              |        |

## D. Search and filter

| ID  | Test             | Steps             | Expected                   | Result |
| --- | ---------------- | ----------------- | -------------------------- | ------ |
| F1  | Search by note   | Type `lunch`      | Only matching rows         |        |
| F2  | Search by amount | Type `1,020`      | Matching rows              |        |
| F3  | Type filter      | Tap Expense       | Only expenses              |        |
| F4  | Category filter  | Tap Food          | Only Food                  |        |
| F5  | No results       | Search `zzz`      | "No matching transactions" |        |
| F6  | Clear filters    | Tap Clear filters | All rows back              |        |

## E. Budgets

| ID  | Test            | Steps                        | Expected                              | Result |
| --- | --------------- | ---------------------------- | ------------------------------------- | ------ |
| B1  | Overall budget  | Set Overall 10000            | Progress bar appears                  |        |
| B2  | Category budget | Set Food 1000                | Food bar appears                      |        |
| B3  | Warning at 80%  | Spend 85% of Food            | Amber bar and banner                  |        |
| B4  | Exceeded        | Spend over the budget        | Red bar, "Over by..." and banner      |        |
| B5  | Update          | Tap a bar, change the amount | Bar recalculates                      |        |
| B6  | Delete          | Tap a bar, Delete Budget     | Removed                               |        |
| B7  | Month switch    | Tap the left arrow           | Previous month's budgets and spending |        |

## F. Dashboard

| ID  | Test        | Steps                               | Expected                      | Result |
| --- | ----------- | ----------------------------------- | ----------------------------- | ------ |
| D1  | Balance     | Compare with income minus expenses  | Correct                       |        |
| D2  | Live update | Add an expense, return to Dashboard | Totals update without refresh |        |
| D3  | Charts      | Check bar chart and donut           | Match the data                |        |
| D4  | Recent      | Check the 5 newest                  | Correct, tap opens Edit       |        |
| D5  | See all     | Tap See all                         | Opens Transactions            |        |

## G. Reports

| ID  | Test         | Steps                      | Expected                     | Result |
| --- | ------------ | -------------------------- | ---------------------------- | ------ |
| R1  | Daily        | Open Daily                 | That day's totals and list   |        |
| R2  | Weekly       | Open Weekly                | Mon to Sun chart and totals  |        |
| R3  | Monthly      | Open Monthly               | Overview tiles, chart, donut |        |
| R4  | Navigate     | Tap arrows                 | Previous and next periods    |        |
| R5  | Empty period | Go to a month with no data | Zeros, no crash              |        |

## H. Security and data

| ID  | Test            | Steps                                   | Expected                           | Result |
| --- | --------------- | --------------------------------------- | ---------------------------------- | ------ |
| S1  | Data isolation  | Register user B, open Transactions      | Empty list (user A's data hidden)  |        |
| S2  | Direct access   | As user B, open `/transaction/<A's id>` | "Could not load this transaction." |        |
| S3  | Keys not public | Check GitHub repo                       | `.env` is not committed            |        |

## I. Errors

| ID  | Test                       | Steps                         | Expected                                         | Result |
| --- | -------------------------- | ----------------------------- | ------------------------------------------------ | ------ |
| E1  | Offline login              | Turn Wi-Fi off, log in        | "No internet connection" message                 |        |
| E2  | Offline save (known limit) | Wi-Fi off, save a transaction | Spinner waits; saves when the connection returns |        |

## Bugs found and fixed

| #   | Bug                                         | Fix                                  | Commit                          |
| --- | ------------------------------------------- | ------------------------------------ | ------------------------------- |
| 1   | Amount with a comma (1,500) was rejected    | Added `parseAmount`                  | fix: allow commas in amounts    |
| 2   | Amount search ignored formatting (1,020.00) | Search now matches formatted amounts | fix: improve transaction search |
