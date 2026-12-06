# Customer Journey

## Installation

download this repo, unzip and add to your site's plugins directory. no build step is required. wordpress 6.8 minimum, built with php 8.5. relies on the seon.io theme.json file for colors.

## Usage

Upon activation, adds Customer Journey and Customer Journey Step blocks to the block library. Step blocks may only be added as children of the Customer Journey block. The Customer Journey block contains inline Heading and Intro fields and has a Default and an Inverse block style and makes text, heading and background colors available to override style defaults.

## Development

run `npm install` and `composer install` in the plugin directory to get packages installed

## Testing

find tests in the `/specs` directory. as it stands there is only a set of playwright tests.

from the plugin directory:

1. run `npm run wp-env start` or `wp-env start` if you have it installed globally
2. run `npm run test:playwright` to run tests or `npm run test:playwright:debug` to debug tests

---

# Notes

## AI Use

I utilized Claude Code for rubber ducking (I was a little rusty with the Interactivity API), learning, reviewing and limited example code generation, specifically regarding keyboard handling, animations, editor tweaks and tests. No styles were generated.

## Performance

- block only loads its assets when it is added to a page
- bundled scripts are ~3kb delivered
    - aside from Interactivity API, there are no dependencies in the front end scripts
- bundled styles are ~12kb before gzip and delivery
    - in testing bundled styles were reliably inlined in the head, which made a final compressed estimate hard

### Lighthouse

Effectively no difference to page with or without block. There is a 1 point difference in performance with and without the block, but I consider this margin of error or variance between tests.

Desktop without block:

**Performance**: 98

**Accessibility**: 91

**Best Practices**: 96

**SEO**: 92

Mobile without block:

**Performance**: 99

**Accessibility**: 96

**Best Practices**: 96

**SEO**: 92

Desktop with block:

**Performance**: 97

**Accessibility**: 93

**Best Practices**: 96

**SEO**: 92

Mobile with block:

**Performance**: 99

**Accessibility**: 97

**Best Practices**: 96

**SEO**: 92

### CLS

Testing in Chrome and Firefox show no difference to CLS on load when including this block on a page.

One area I fell short of the specifics of the brief was animation of layout properties. In the brief, only animating opacity or scale is called out. However, my experiments with sizing via scale did not have the results I'd have preferred. After testing I determined that visible reflows only occur when there is an abundance of content; I felt this was a reasonable compromise.

## Accessibility

I modeled this on the aria accordion pattern as this appears to me to be the intent, just with a split up layout. There is only ever one step visible and they are all related by their content in that they are "steps" in a "journey." There is also the question of the markup; if this were reduced to plain html on a page with default browser styles from 1992, what would the user see? That in mind it made sense to me to keep all of the content together in their list items and worry about positioning with styles.

Tested using:

- Firefox, Chrome and Safari
    - Standard desktop sizes
    - Mobile sizes
    - 200% zoom
    - No javascript
- WebAIM and WAVE extensions in Firefox and Chrome
- Firefox accessibility panel
- macOS Voice Over

On 200% zoom, by design, the section more or less folds into its mobile view.

## Decisions and Trade-offs

### Discrepancies

I noted a handful of discrepancies between the brief and the production block, which I took to be intentional but also left me without clear reference. In a team environment I would have reached out to my designer or manager for clarification but in this case I made some educated guesses as to what to deliver, understanding in production it would be easy to build in any missing new features or correct any inaccuracies.

- Brief calls out both block style variations as well as block supports which are, to some extent, in conflict
    - I ultimately chose both: default and inverse block styles copied from production that can be overridden by block color, heading and background color options
- Brief calls out keeping media with content on mobile but, on production, media is not displayed on mobile
    - I stuck to the brief and included media with its content on every step rather than having it in a separate panel.

### Architecture

I built from the start with a parent/child block hierarchy in mind. We don't really need the child block to do anything other than hold attributes. The **Customer Journey** parent block renders the **Customer Journey Step** by reading their attributes. I might have placed the step content in its own `render.php` but with the aria pattern I needed to be able to easily pass IDs around.

#### Customer Journey

Main block. Inline header and subhead fields, a default set of 3 tabs and a maximum of 6 as per the brief, enforced in the editor and at render. Can only have customer-journey-step blocks as children.

#### Customer Journey Step

Child block that can only be inserted into the customer-journey block. Essentially is only used for its attributes as its content is rendered by its customer-journey-block. allows adding, removing and rearranging blocks from the editor view without messing with a sidebar. That said, it does have sidebar fields for the media and the optional alt text.

### Interactivity API

This kind of block is a prime use case for the Interactivity API: many components depending on shared state that I would have otherwise had to manually maintain. I don't _love_ the boilerplate it requires with all of the data attributes but I think writing a script to manage state and keyboard navigation would have taken a lot longer to get right, despite it all.

## Next Steps

Heading into production, I would want to get it merged into a staging environment and into a real context and ensure it performs in a live environment and used by people who did not build it. I also have a couple of open items that could use some feedback if this were about to go into production:

- Address posters for video media. Without a poster, reduced motion visitors will not see anything unless they push the play button. I have solutions in mind but I triaged this.
- Modify the media editing experience for the steps so the image can be clicked. As it stands the user can edit media from a toolbar button and the sidebar, but it would be nice to have the media area clickable as well. Again, solutions in mind but triage.

## Handling Block Deprecations

This block being rendered server side and thus should never have a markup deprecation. The only deprecation that could come up is if attributes changes, in which case I would add a deprecated field to the block json and set up any feasible migrations.
