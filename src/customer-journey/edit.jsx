import { __ } from '@wordpress/i18n';
import { 
	useBlockProps, 
	useInnerBlocksProps, 
	RichText, 
	InspectorControls, 
	BlockControls, 
	HeadingLevelDropdown 
} from '@wordpress/block-editor';

import {
	SelectControl,
	PanelBody,
} from '@wordpress/components'

const TEMPLATE = [
	[ 'seon/customer-journey-stage' ],
	[ 'seon/customer-journey-stage' ],
	[ 'seon/customer-journey-stage' ],
];

export default function Edit( { attributes, setAttributes } ) {
	const { heading, headingLevel, intro, } = attributes;
	const blockProps = useBlockProps(
		{
			className: 'customer-journey'
		}
	);
	const innerBlocksProps = useInnerBlocksProps(
		{ className: 'customer-journey__stages' },
		{ template: TEMPLATE, orientation: 'vertical' }
	);

	return <>
		<InspectorControls>
			<PanelBody title="Stepper Controls">
					
			</PanelBody>
		</InspectorControls>
		<BlockControls group="block">
			<HeadingLevelDropdown
					label={__('Select Heading Level', 'seon')}
						value={ headingLevel }
						options={ [ 2, 3, 4 ] }
						onChange={ ( level ) => setAttributes( { headingLevel: level } ) }
					/>
		</BlockControls>
		<section { ...blockProps }>
			<RichText
				tagName={ `h${headingLevel}` }
				className="journey__heading"
				value={ heading }
				onChange={(value) => setAttributes({heading: value})}
				placeholder={ __( 'Section Heading', 'seon' ) }
				allowedFormats={ [ 'core/bold', 'core/italic' ] }
			/>
			<RichText
				tagName="p"
				className="journey__intro"
				value={ intro }
				onChange={ ( value ) => setAttributes( { intro: value } ) }
				placeholder={ __( 'Section Intro', 'seon' ) }
			/>
			<div { ...innerBlocksProps } />
		</section>
	</>
}