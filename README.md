# Customer Journey

## Installation

download this repo, unzip and add to your site's plugins directory. no build step is required. wordpress 6.8 minimum, built with php 8.5. relies the seon.io theme.json file for colors.

## Usage

Upon activation, adds Customer Journey and Customer Journey Stage blocks to the block library. Stage blocks may only be added as children of the Customer Journey block. The Customer Journey block contains inline Heading and Intro fields and has a Default and an Inverse block style and makes text, heading and background colors available to override style defaults.

# Development

run `npm install` and `composer install` in the plugin directory to get packages installed

## AI Use

I utilized Claude Code for rubber ducking (I was a little rusty with the Interactivity API), learning, reviewing and limited example code generation, specifically regarding keyboard handling, animations, editor tweaks and tests. No styles were generated.

## Notes

- copied theme.json from seon.io to spare myself the trouble of copying colors and spacing
- scaffolded plugin with @wordpress/create-block

## Performance

- block only loads its assets when it is added to a page
- bundled scripts are ~3kb
- bundled styles are ~8kb

## Accessibility

I modeled this on the aria accordion pattern. When I consider this kind of thing, the kind of "thing" to model, I typically try and think about it in its simplest form, without styles or scripts, and what that would look like and that guides my decision-making. To me this was a list of figures, a list of blocks that contain some media and a description, so that model is what I applied when researching the right pattern.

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
- Brief calls out keeping media with content on mobile but on production, media is not displayed on mobile
    - I stuck to the brief and include media with its content on every step rather than having it in a separate panel.

### Architecture

I opted to build this with a parent/child block hierarchy for ease of editing as well as ensuring that changes to markup and styles don't require an editor save to take effect.

#### Customer Journey

Main block. Inline header and subhead fields, a default set of 3 tabs and a maximum of 6 as per the brief, enforced in the editor and at render. Can only have customer-journey-stage blocks as children.

#### Customer Journey Stage

Child block that can only be inserted into the customer-journey block. Essentially is only used for its attributes as its content is rendered by its customer-journey-block. allows adding, removing and rearranging blocks from the editor view without messing with a sidebar. That said, it does have sidebar fields for the media and the optional alt text.

### CLS

Testing in Chrome and Firefox display no CLS on load when adding this block to a page.

One area I fell short of the specifics of the brief was animation of layout properties. In the brief, only animating opacity or scale is suggested. However, my experiments with sizing via scale did not have the results I'd have preferred. After testing I determined that visible reflows only occur when there is an abundance of content; I felt this was a reasonable compromise.

### Interactivity API

This kind of block is a prime use case for the Interactivity API: many components depending on shared state that I would have otherwise had to manually maintain. I don't _love_ the boilerplate it requires with all of the data attributes but I think writing a script to manage state and keyboard navigation would have taken a lot longer to get right, despite it all.

## Next Steps

Heading into production, I would want to get it merged into a staging environment and into a real context and ensure it performs in a live environment and used by people who did not build it.

## Handling Block Deprecations

Per the brief, I'd like to just include a note about handling block deprecations. If we ended up in a situation where we had a broken block across hundreds of pages, I'd first attempt to pull the previous block format from git and store it as a deprecation on the block which should, theoretically, resolve any actively broken blocks. After which, depending on how desperate the situation is, I'd investigate querying the database and parsing and replacing block content, but that would probably be overkill if we can keep old markup working.

## What I'd have done differently

i was maybe too eager to get started and did not confirm a timeline and i did not give myself maybe as much time as i should have. were this something i was building for production i would have asked more questions at the start which i believe would have saved me some effort down the line.
