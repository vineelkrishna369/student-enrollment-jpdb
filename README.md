# Student Enrollment Form — JsonPowerDB Micro Project

A Student Enrollment Form built for the "Save / Update / Reset" micro-project
spec, storing data in the `STUDENT-TABLE` relation of the `SCHOOL-DB`
database using **JsonPowerDB (JPDB)** — a serverless, REST-based JSON
database (no backend code required).

Live behaviour matches the assignment exactly:

1. On page load (or any button click) the form is empty, only **Roll No**
   is enabled, and the cursor sits in it. Everything else — other fields and
   all 3 buttons — is disabled.
2. Type a Roll No and Tab/Enter out of the field:
   - **Not found** → Save + Reset enable, remaining fields unlock empty,
     cursor moves to Full Name.
   - **Found** → form fills with the existing record, Roll No stays locked,
     Update + Reset enable, cursor moves to Full Name.
3. Empty-field validation runs before every Save / Update.
4. **Save** inserts a new record, then returns the form to step 2.
5. **Update** updates the existing record, then returns the form to step 2.
6. **Reset** clears the form back to step 2 at any time.

## Fields → JPDB columns

| Form field        | JPDB column        |
|--------------------|--------------------|
| Roll No (PK)       | `Roll-No`          |
| Full Name          | `Full-Name`        |
| Class               | `Class`            |
| Birth Date          | `Birth-Date`       |
| Address             | `Address`          |
| Enrollment Date     | `Enrollment-Date`  |

## 1. Get a JPDB connection token (one-time)

1. Open `http://api.login2explore.com:5577/user/index.html` and register /
   log in.
2. Dashboard → **Tools → Tokens** → choose **connection-token** from the
   dropdown → Generate (if you don't have one yet) → Copy it.
3. Open `js/config.js` and paste it in:

   ```js
   CONN_TOKEN: "PASTE-YOUR-CONNECTION-TOKEN-HERE",
   ```

You do **not** need to manually create the `SCHOOL-DB` database or
`STUDENT-TABLE` relation — JPDB creates both automatically the first time
the form successfully Saves a record.

## 2. Run it

This is a plain static site (HTML/CSS/JS, no build step, no npm install).

- **Easiest**: just double-click `index.html` to open it in a browser.
- Or serve it locally: `python3 -m http.server 8000` from this folder, then
  visit `http://localhost:8000`.

> **Important — HTTP only:** JPDB's free API (`api.login2explore.com:5577`)
> is HTTP, not HTTPS. If you host this on an HTTPS site (e.g. GitHub Pages),
> browsers will block the request as "mixed content." Run it locally
> (`file://` or `http://localhost`) for grading/demo, or proxy it through
> your own HTTPS backend if you need it hosted online.

## 3. Project structure

```
student-enrollment-jpdb/
├── index.html        # form markup
├── css/style.css      # styling
├── js/config.js       # YOUR connection token + db/relation names
├── js/jpdb.js          # thin JPDB REST API wrapper (GET_BY_KEY, PUT, UPDATE)
├── js/app.js            # form state machine (the assignment logic)
└── README.md
```

## 4. Push to GitHub

A git repo has already been initialised locally with an initial commit.
From inside this folder:

```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git branch -M main
git push -u origin main
```

(Create the empty repo on GitHub first, without a README, so there's no
merge conflict — then run the commands above.)

## Notes for the internship write-up

- JPDB command reference: https://login2explore.com/jpdb/docs.html
- `GET_BY_KEY` is used to check whether a Roll No already exists.
- `PUT` inserts a brand-new record.
- `UPDATE` modifies an existing record by its internal `rec_no` (captured
  from the `GET_BY_KEY` response).
