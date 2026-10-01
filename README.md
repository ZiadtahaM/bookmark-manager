# Bookmark Manager: Web Resource Bookmarking Utility


## Visual Preview

<div align="center">
  <img src="docs/images/preview.png" alt="Web Resource & Bookmark Manager Interface Preview" width="100%" style="border-radius: 10px; box-shadow: 0 10px 30px rgba(0,0,0,0.15);" />
</div>


Responsive client-side web application for organizing, validating, and managing frequently accessed web resources with browser local persistence.

```mermaid
graph TD
    Client[Web Browser] --> UI[Bookmark Manager UI]
    UI --> Validator[URL Pattern & Protocol Validator]
    Validator -->|Valid| Storage[(Browser LocalStorage Engine)]
    Validator -->|Invalid| Alert[Validation Error Feedback]
    Storage --> Table[Saved Resources Table]
    Table --> Launch[External Resource Launch]
    Table --> Delete[Record Deletion]
```

## Features

- **Protocol Validation**: Enforces valid URL patterns (`http://`, `https://`) before storing links.
- **Client Persistence**: Uses browser LocalStorage to maintain bookmark collections across sessions.
- **Responsive Table**: Mobile-friendly presentation of site names, URLs, and action controls.

## Technology Stack

- **Markup**: HTML5
- **Styling**: Custom CSS3 & Bootstrap
- **Scripting**: Vanilla JavaScript (ES6)

## Local Execution

Open `index.html` directly in any web browser, or serve locally:

```bash
npx serve .
```
