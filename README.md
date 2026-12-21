# Serac Roadmap for Windows x64

1. Copy Serac-Roadmap-Windows-x64.zip to your Windows PC.
2. Right-click the ZIP and choose **Extract All**.
3. Open the extracted folder and double-click **Serac Roadmap.exe**.

Keep the executable with the other files in its folder. To launch it from your desktop, right-click the executable and choose **Show more options → Send to → Desktop (create shortcut)**.

Projects are saved locally under your Windows user account. Use **Ctrl+Shift+S** to save a JSON copy. To transfer projects from the browser version, export them there first and use **Ctrl+Shift+O** in the desktop app. Restoring replaces the current roadmap.

Use **New project** or **Edit project → Upload logo** to choose a PNG, JPG, SVG or WebP file up to 10 MB. The app saves a thumbnail with the project and includes it in exported backups.

Priority runs from highest to lowest in each stage. Drag a project to the blue insertion line, use **Move up** or **Move down** in its menu, or focus a project and press **Alt + ↑ / ↓**. The board and list share the same order.

## Delivery analytics

Choose **Analytics** and a year. Select a month to inspect the delivered projects. Department selection applies to the entire report. Active work, open projects and completion rate use the current portfolio across all years. Examples are excluded.

The app records the first move into In progress and the most recent move into Completed. Reopened work drops out of delivery totals until finished again. Edit project dates to include historical work. Median delivery time measures elapsed calendar days from start to delivery for projects with both dates. Same-day delivery counts as zero days.

## Building from source

Run `python package_windows.py` with Python 3.10 or newer. It downloads and verifies the pinned Windows x64 Electron runtime and writes the standalone distribution to `dist/`. No Python or Node.js installation is needed to run the packaged app.

For past deliveries, select **Assign month** on a Completed card or enter a completion month when creating it. Monthly totals include month-only entries. Choose **Use exact date** in the editor to include an exact day for delivery time calculations.
