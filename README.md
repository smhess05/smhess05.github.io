# Sawyer Hess Portfolio

My personal portfolio site, built by hand with HTML, CSS, and JavaScript as my final project for CS372 Web Development I.

Live site: https://smhess05.github.io/

## Pages

| Page | What it has |
| --- | --- |
| `index.html` | Hero with a day and night drawing of Kentucky hills, intro, services, featured projects |
| `projects.html` | Eight projects with category filters and a pop up dialog for each write up |
| `about.html` | Bio, how I work, education, and skills |
| `resume.html` | Printable resume with a Print or save as PDF button |
| `contact.html` | Validated contact form that sends through Formspree, plus a jQuery FAQ accordion |
| `404.html` | Custom error page for missing addresses |

## How it's built

- **HTML:** semantic structure (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`), one `h1` per page, labeled form fields.
- **CSS:** one stylesheet, `css/styles.css`, written mobile first with breakpoints at 600px, 1024px, and 1200px. Layout uses CSS Grid and Flexbox. Every color and spacing value is a custom property, so dark mode is a short block of variable overrides. Includes transitions, keyframe animations, reduced motion support, and a print stylesheet.
- **JavaScript:** `js/main.js` handles the mobile menu, the scrolling navigation bar, project filters, the project dialog, form validation and sending, dark mode, fade in on scroll, the FAQ accordion, and the resume print button.
- **External library:** jQuery 4.1.0 (`js/vendor/`), loaded only on the Contact page for the FAQ accordion.
- **Fonts:** Montserrat and Source Sans 3, self hosted.

The pages load the minified copies `css/styles.min.css` and `js/main.min.js`, made from the readable files. The `?v=` number on those links changes with each deploy so browsers fetch the new files.

## Credits

- Montserrat and Source Sans 3 are under the SIL Open Font License.
- jQuery is under the MIT License.
- Contact form delivery by Formspree.
