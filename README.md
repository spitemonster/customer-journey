# Customer Journey

## Installation

download this repo, unzip and add to your site's plugins directory. no build step is required. wordpress 6.8 minimum, built with php 8.5. relies the seon.io theme.json file for colors.

## Usage

Upon activation, adds Customer Journey and Customer Journey Stage blocks to the block library. Stage blocks may only be added as children of the Customer Journey block. The Customer Journey block contains inline Heading and Intro fields and has a Default and an Inverse block style and makes text, heading and background colors available to override style defaults.

# Development

## AI Use

I utilized Claude Code for rubber ducking (I was a little rusty with the Interactivity API), learning, reviewing and limited example code generation, specifically regarding keyboard handling and animations. No styles were generated.

## Notes

* copied theme.json from seon.io to spare myself the trouble of copying colors and spacing
* scaffolded plugin with @wordpress/create-block

## Performance

* block only loads its assets when it is added to a page
* bundled scripts are ~3kb
* bundled styles are ~8kb

## Accessibility

I modeled this on the aria accordion pattern. That made the most sense to me in terms of accessible markup, placing the video inside the content of the tab and positioning it to the side with styles when it's enhanced. Users are able to tab or arrow between stages but, following pattern, they must hit `Space` or `Enter` to activate the step.

Tested using:
* Firefox, Chrome and Safari
    * Standard desktop sizes
    * Mobile sizes
    * 200% zoom
    * No javascript
* WebAIM and WAVE extensions in Firefox and Chrome
* Firefox accessibility panel
* macOS Voice Over

On 200% zoom, by design, the section more or less folds into its mobile view.

## Decisions and Trade-offs

### Discrepancies

I noted a handful of discrepancies between the brief and the production block which I took to be intentional. In a team environment I would have reached out to the designer or manager for clarification but in this case I made some educated guesses as to what to deliver, understanding in production it would be easy to build in any missing new features or correct any inaccuracies.

* Brief calls out both block style variations as well as block supports which are, to some extent, in conflict
    * I opted to include default and inverse block styles to match what I found in production, however I ensured that adding support for editor control over heading and text colors is only a matter of updating the `block.json` and not modifying any styles
* Brief calls out keeping media with content on mobile but on production 

### Architecture

I opted to build this with a parent/child block hierarchy for ease of editing as well as ensuring that changes to markup and styles don't require an editor save to take effect.

#### Customer Journey

Main block. Inline header and subhead fields, a default set of 3 tabs and a maximum of 6 as per the brief, enforced in the editor and at render. Can only have customer-journey-stage blocks as children.

#### Customer Journey Stage

Child block that can only be inserted into the customer-journey block. Essentially is only used for its attributes as its content is rendered by its customer-journey-block. allows adding, removing and rearranging blocks from the editor view without messing with a sidebar. That said, it does have sidebar fields for the media and the optional alt text.

### CLS

Testing in Chrome and Firefox display no CLS when adding this block to a page. 

one area i think i fell short of specifics of the brief was animation of layout properties. in the brief, only animating opacity or scale is suggested. in this case, i am animating the height and width of marker elements which are absolutely positioned; they trigger a reflow but do not visually affect layout. ultimately my experiments with sizing via scale did not have the results i'd have preferred, and after comparing to the production block I decided this is within reason.

#### Interactivity API

I chose to use the Interactivity API for a handful of reasons:

1. this kind of block is a prime use case: many components depending on shared state that i would have to manually maintain. i don't *love* the boilerplate it requires with all of the data attributes but in the end it saved a lot of work i'd have spent writing my own state management.

2. timing. half mentioned above, i think writing a script to manage state and keyboard navigation would have taken a lot longer to get right, despite all the boilerplate.

## Next Steps

Heading into production, I would want to get it merged into a staging environment and into a real context and ensure it performs in a live environment and used by people who did not build it. I'd 

## What I'd have done differently

i was maybe too eager to get started and did not confirm a timeline and i did not give myself maybe as much time as i should have. were this something i was building for production i would have asked more questions at the start which i believe would have saved me some effort down the line.
