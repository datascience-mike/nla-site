# New Life Agency (NLA)

Website for New Life Agency (NLA): a landing page plus one page for each of its two services.

- `index.html`: the NLA landing page, linking to both services (no build step). Served by GitHub Pages.
- `insurance.html`: New Life Insurance, the recruiting page for agents, with the application form.
- `search.html`: New Life Search, the executive search page, with an inquiry form.
- `styles.css`: shared styles for all pages.
- `setup/Code.gs`: Google Apps Script that saves each application to the "Agent Applications" tab of a Google Sheet (and executive search inquiries to an "Executive inquiries" tab). The New Life Agency pipeline sync reads new rows from it and adds them to the Recruit Pipeline.

To connect the form, deploy `setup/Code.gs` as a web app and paste its URL into `SCRIPT_URL` in both `insurance.html` and `search.html`.
