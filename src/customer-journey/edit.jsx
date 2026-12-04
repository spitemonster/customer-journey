import { __ } from '@wordpress/i18n'
import {
	useBlockProps,
	useInnerBlocksProps,
	RichText,
	InspectorControls,
	BlockControls,
	HeadingLevelDropdown,
} from '@wordpress/block-editor'

import { ToggleControl, RangeControl, PanelBody } from '@wordpress/components'

const TEMPLATE = [
	['seon/customer-journey-stage'],
	['seon/customer-journey-stage'],
	['seon/customer-journey-stage'],
]

export default function Edit({ attributes, setAttributes }) {
	const { heading, headingLevel, intro, autoplay, autoplayInterval } =
		attributes

	const blockProps = useBlockProps({
		className: 'customer-journey',
	})
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'customer-journey__stages' },
		{ template: TEMPLATE, orientation: 'vertical' }
	)

	return (
		<>
			<InspectorControls>
				<PanelBody title="Autoplay Controls">
					<ToggleControl
						label="Autoplay"
						help="Visitors can always play or pause with the button. Reduced-motion users always start paused."
						checked={autoplay}
						onChange={(ap) => setAttributes({ autoplay: ap })}
					/>
					<RangeControl
						label="Autoplay Interval"
						min={1}
						max={10}
						step={0.5}
						value={autoplayInterval}
						onChange={(interval) =>
							setAttributes({ autoplayInterval: interval })
						}
					/>
				</PanelBody>
			</InspectorControls>
			<BlockControls group="block">
				<HeadingLevelDropdown
					label={__('Select Heading Level', 'seon')}
					value={headingLevel}
					options={[2, 3, 4]}
					onChange={(level) => setAttributes({ headingLevel: level })}
				/>
			</BlockControls>
			<section {...blockProps}>
				<div className="customer-journey__header">
					<RichText
						tagName={`h${headingLevel}`}
						className="customer-journey__heading"
						value={heading}
						onChange={(value) => setAttributes({ heading: value })}
						placeholder={__('Section Heading', 'seon')}
						allowedFormats={['core/bold', 'core/italic']}
					/>
					<RichText
						tagName="p"
						className="customer-journey__intro"
						value={intro}
						onChange={(value) => setAttributes({ intro: value })}
						placeholder={__('Section Intro', 'seon')}
					/>
				</div>
				<div {...innerBlocksProps} />
			</section>
		</>
	)
}
