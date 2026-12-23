# AIryan Serac Project Matrix for Windows x64

Run **AIryan-Serac-Project-Matrix-Setup-1.4.2-x64.exe** to install the app for your Windows account. Open **AIryan Serac Project Matrix** from the desktop or the Start menu. The installer includes everything the app needs.

For a portable copy, right-click **AIryan-Serac-Project-Matrix-Windows-x64.zip**, choose **Extract All**, then open **AIryan Serac Project Matrix.exe**. Keep the executable with the other files in its folder.

The app opens maximized, keeping the Windows taskbar and standard window controls available. Use **Restore Down** to resize the window. Click or press **Escape** to skip the vault animation. When Windows animations are disabled, the app opens directly on the Board.

## Projects and backups

The installed and portable apps save projects and notes locally under your Windows account. To move your work to another computer, use **Ctrl+Shift+S** to export a JSON backup and **Ctrl+Shift+O** to restore it. To bring over projects from the browser, export them there first.

Backups include Board and Future Projects, plus Mind Map when it contains pages. Restoring replaces the lists included in the file. Older project-only backups leave Mind Map unchanged. Export a copy of your work before restoring.

## Project logos

Choosing a department sets the default icon in both the board and Future Projects. AI uses a head with a gear, Quick Win a trophy, Accounting/Finance a calculator with a dollar sign, Engineering a gear with circuits, Project Management a checklist with a gear, and IT a cloud. Only **Other** uses the 007 logo. Supply Chain and Human Resources use the standard icon. The icons and progress bars match the department highlight.

Select a built-in icon or **Upload logo** to override the default. Built-in icons keep their shape and follow the department color. Uploaded logos keep their original colors. Choose **Use default** to follow the department again.

Uploads accept PNG, JPG, SVG or WebP files up to 10 MB. The app saves a thumbnail in your project and includes it in backups. For older projects, the app preserves uploaded logos and non-default preset choices. The first preset was also the previous default, so older projects using it follow the department automatically.

Priority runs from highest to lowest in each stage. Drag a project to the blue insertion line, use **Move up** or **Move down** in its menu, or focus a project and press **Alt + ↑ / ↓**. The board and list share the same order.

## Mind Map

Choose **Mind Map** and type on the blank page. Press **Enter** in the title to start writing. Use the toolbar for headings, emphasis, lists, checkboxes and quotes. Click a checkbox to mark the item complete. The footer shows when your changes have been saved locally.

Choose **New page** or press **Ctrl+N** for another page. Pin important pages to keep them at the top. Press **Ctrl+F** to search page titles and contents. On a narrow screen, **Pages** opens the page list. Mind Map pages are separate from project notes and have no effect on analytics.

## Future Projects

Choose **Future Projects** and **New future project** to save an idea. Only the name is required. Select a row to edit it, or use its menu to delete it. Search and department filters apply only to this list.

Select **Move to board** when you decide to pursue an idea. Review the details, choose a stage, and confirm the move. The suggested stage is **Near future**. Ideas stay out of the board and analytics until you move them.

The header and sidebar stay in place while you scroll. Tabs and the board/list toggle crossfade only the workspace content. The app follows your system’s reduced motion preference.

## Delivery analytics

Choose **Analytics** and a year. Select a month to inspect the delivered projects. Department selection applies to the entire report. Active work, open projects and completion rate use the current portfolio across all years. Examples are excluded.

The app records the first move into In progress and the most recent move into Completed. Reopened work drops out of delivery totals until finished again. Edit project dates to include historical work. Median delivery time measures elapsed calendar days from start to delivery for projects with both dates. Same-day delivery counts as zero days.

For past deliveries, select **Assign month** on a Completed card or enter a completion month when creating it. Monthly totals include month-only entries. Choose **Use exact date** in the editor to include an exact day for delivery time calculations.

## Building from source

On Windows with Node.js 22.12 or newer, run `npm ci` to install the locked dependencies. Run `npm start` to open the development app or `npm run dist:win` to build the installer, ZIP and unpacked app in `dist/`. The build uses `serac-icon.png` for the Windows icons. The header uses the separate Serac wordmark in `serac.svg`.

With Python 3.10 or newer, `python package_windows.py` runs the same build with a checksum-verified Electron archive cached in `build/` and checks the resulting ZIP.

Run `npm test` to exercise the desktop app in an isolated profile. Set `SERAC_TEST_EXE` to the path of a packaged executable to test that build.

The startup illustration adapts [Vault Door](https://21st.dev/@aadilghani1/components/vault-door) from [IsoKit by Aadil Ghani](https://github.com/aadilghani1/isokit/tree/be7fb2bc2785ad2fc42ec419339073cc0f7db645). The MIT license is included in `licenses/isokit.txt`.
