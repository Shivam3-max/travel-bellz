# Send every enquiry to a Google Sheet tab

Every new enquiry is added as one row to a chosen tab of your Google Sheet. That covers website forms (tour quotes, trip planner, visa, forex, contact…) and leads staff add in Admin › Leads. The other tabs in the sheet are never touched.

Leads are still saved in the admin first, so if Google is ever unreachable nothing is lost.

## 1. Add the script to your sheet (one time, ~3 minutes)

1. Open the Google Sheet. Click **Extensions › Apps Script**.
2. Delete whatever is in `Code.gs` and paste the script below.
3. Change `SECRET` to any word you like, e.g. `bellz-7731`. Keep it private.
4. Click **Save** (the disk icon).
5. Click **Deploy › New deployment**:
   - Click the gear icon and choose **Web app**.
   - **Execute as:** Me.
   - **Who has access:** Anyone. The site needs this to post; the secret word stops anyone else writing to the sheet.
   - Click **Deploy**, then **Authorize access**. Pick your Google account and allow it. If Google says "app isn't verified", click **Advanced › Go to … (unsafe)**; it's your own script.
6. Copy the **Web app URL**. It ends in `/exec`.

```javascript
// Travel Bellz — website enquiries → this spreadsheet
const SECRET = 'change-me';                 // must match "Secret word" in Admin › Site settings
const DEFAULT_TAB = 'Website Enquiries';    // used if the site doesn't send a tab name

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const body = JSON.parse(e.postData.contents);
    if (SECRET && body.secret !== SECRET) return reply({ ok: false, error: 'Wrong secret word' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const tabName = String(body.tab || DEFAULT_TAB);
    const sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    const row = body.row || {};

    // Header row: create it on an empty tab, and add any new columns at the end.
    let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
    const missing = Object.keys(row).filter((k) => headers.indexOf(k) === -1);
    if (missing.length) {
      sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
      headers = headers.concat(missing);
      sheet.setFrozenRows(1);
    }
    // Text format stops Sheets turning phone numbers into numbers (losing + and leading 0).
    const values = headers.map((h) => (row[h] === undefined ? '' : String(row[h])));
    const r = sheet.getLastRow() + 1;
    sheet.getRange(r, 1, 1, values.length).setNumberFormat('@').setValues([values]);
    return reply({ ok: true, row: r });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
```

## 2. Connect it in the admin

Go to **Admin › Site settings › Google Sheet (enquiry log)**:

- **Apps Script web app URL:** paste the `/exec` link.
- **Tab name:** the tab for enquiries, spelt exactly as it is in the sheet, e.g. `Website Enquiries`. If no tab has that name yet, the script creates one.
- **Secret word:** the same word as `SECRET` in the script.

Click **Save settings**, then **Send a test row to the Google Sheet**. A "Test enquiry" row should appear in that tab; you can delete it.

## Columns

Received (IST) · Lead # · Type · Name · Phone · Email · Tour / interest · Message · Trip details · Page · Source

You can add your own columns to the right, such as "Called back?" or "Assigned to". New enquiries leave them empty. Don't rename the columns above: the script matches them by name. If you do rename one, the script adds a fresh column with the original name.

## Notes

- **WhatsApp chats aren't logged.** They go straight to WhatsApp and never pass through the website.
- **If you edit the script later,** use **Deploy › Manage deployments › Edit › Version: New version**. That keeps the same URL. A brand-new deployment gives a new URL, which you'd have to paste into the admin again.
- **To switch logging off,** clear the URL in Site settings.
